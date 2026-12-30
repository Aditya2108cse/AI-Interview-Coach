from datetime import timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, update, func, case
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.core.rate_limit import enforce
from app.database.db import get_db
from app.models.coach import CoachSession, CoachTurn, CoachResume, now
from app.models.user import User
from app.schemas.interview import SessionCreate, AnswerRequest
from app.services import interview_engine, predefined
from app.services.question_bank import BANK, BY_ID, SUBJECTS
from app.core.config import settings
from app.utils.auth_dependency import get_current_user

router = APIRouter()

def owned(db, user, sid):
    session = db.scalar(select(CoachSession).where(CoachSession.id == sid, CoachSession.user_id == user.id))
    if not session:
        raise HTTPException(404, "Interview not found.")
    return session

def turns(db, sid):
    return list(db.scalars(select(CoachTurn).where(CoachTurn.session_id == sid).order_by(CoachTurn.position)))

def remaining(session):
    if session.status == "active" and session.active_since:
        return max(0, session.remaining_seconds - int((now()-session.active_since.replace(tzinfo=timezone.utc)).total_seconds()))
    return session.remaining_seconds

def context(db, session, records):
    data = {key: getattr(session, key) for key in ("role","kind","level","difficulty","language","mode","job_description","subjects","company")}
    resume = db.get(CoachResume, session.resume_id) if session.resume_id else None
    data["resume"] = resume.text[:18000] if resume and resume.user_id == session.user_id else ""
    data["history"] = [{"question": t.question, "answer": t.answer[:3000], "score": t.score} for t in records if t.answer is not None and not t.skipped][-10:]
    return data

def summary(session, records, include_turns=True):
    scores = [t.score for t in records if t.score is not None]
    show = session.mode == "practice" or session.status == "completed"
    data = {key: getattr(session,key) for key in ("id","role","kind","level","difficulty","language","mode","duration","max_questions","status","created_at","ended_at","engine","active_engine","automatic_fallback","subjects","company","engine_events")}
    grouped={}
    if show:
        for turn in records:
            if turn.score is not None:
                method=turn.evaluation_method or "gemini"
                grouped.setdefault(method,[]).append(turn.score)
    method_scores=[{"method":method,"average_score":round(sum(values)/len(values),2),"evaluated":len(values)}
                   for method,values in grouped.items()]
    data.update({"method_scores":method_scores,"remaining_seconds": remaining(session), "answered": sum(t.answer is not None and not t.skipped for t in records), "skipped":sum(t.skipped for t in records), "evaluated":len(scores) if show else None,
                 "average_score": method_scores[0]["average_score"] if len(method_scores)==1 else None})
    if include_turns:
        data["turns"] = [{"id":t.id,"position":t.position,"question":t.question,"answer":t.answer,
                          "evaluation":t.evaluation if show else None,"score":t.score if show else None,
                          "engine":t.engine,"subject":t.subject,"skipped":t.skipped,
                          "evaluation_method":(t.evaluation_method or ("gemini" if t.evaluation else None)) if show else None,
                          "unscored_reason":t.unscored_reason if show else None,
                          "hint":BY_ID[t.question_key].hint if session.mode=="practice" and t.question_key in BY_ID and t.answer is None else None} for t in records]
    return data

def finish_if_expired(db, session):
    if session.status == "active" and remaining(session) <= 0:
        db.execute(update(CoachSession).where(CoachSession.id == session.id, CoachSession.status == "active", CoachSession.active_since == session.active_since).values(status="completed", ended_at=now(), remaining_seconds=0, active_since=None))
        db.commit()
        db.refresh(session)

@router.get("/capabilities")
def capabilities(user: User = Depends(get_current_user)):
    return {"default_engine":"predefined","gemini_configured":bool(settings().gemini_key),
            "predefined_languages":["English"],"subjects":[{"name":subject,"count":sum(q.subject==subject for q in BANK)} for subject in SUBJECTS],
            "bank_size":len(BANK)}

def event(session, reason):
    return [*(session.engine_events or []), {"from":session.active_engine,"to":"predefined",
            "reason":reason,"at":now().isoformat()}]

def make_turn(session_id, position, item=None, question=None):
    if item:
        return CoachTurn(session_id=session_id,position=position,question=item.question,
                         question_key=item.id,subject=item.subject,engine="predefined")
    return CoachTurn(session_id=session_id,position=position,question=question.question,engine="gemini")

def fallback_error(exc):
    return exc.status_code in (429,502,503,504)

@router.post("/sessions", status_code=201)
def start(data: SessionCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    enforce(f"interview-start:{user.id}",30)
    if data.resume_id and not db.scalar(select(CoachResume).where(CoachResume.id == data.resume_id, CoachResume.user_id == user.id)):
        raise HTTPException(404, "Resume not found.")
    session = CoachSession(user_id=user.id, **data.model_dump(), active_engine=data.engine, engine_events=[],
                           status="active", remaining_seconds=data.duration*60, active_since=None)
    ctx=context(db,session,[])
    item=question=None
    if data.engine=="gemini":
        try:
            enforce(f"ai:{user.id}",20)
            question=interview_engine.first_question(ctx)
        except HTTPException as exc:
            if not data.automatic_fallback or not fallback_error(exc): raise
            session.engine_events=event(session,"Gemini unavailable; continuing with the English curated bank.")
            session.active_engine="predefined"
    if session.active_engine=="predefined":
        pool=predefined.candidates(ctx,[])
        if not pool: raise HTTPException(422,"No curated questions match the selected subjects.")
        session.max_questions=min(session.max_questions,len(pool))
        item=predefined.choose(ctx,[])
    session.active_since = now()
    db.add(session)
    db.flush()
    db.add(make_turn(session.id,1,item,question))
    db.commit()
    return summary(session, turns(db, session.id))

@router.get("/sessions")
def history(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    sessions = db.scalars(select(CoachSession).where(CoachSession.user_id==user.id).order_by(CoachSession.id.desc()).limit(100)).all()
    for s in sessions:
        finish_if_expired(db,s)
    return [summary(s, turns(db,s.id), False) for s in sessions]

@router.get("/sessions/{sid}")
def get_session(sid: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    session = owned(db,user,sid)
    finish_if_expired(db,session)
    return summary(session, turns(db,sid))

@router.post("/sessions/{sid}/answers")
def answer(sid: int, data: AnswerRequest, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    enforce(f"interview-answer:{user.id}",120)
    session=owned(db,user,sid)
    finish_if_expired(db,session)
    records=turns(db,sid)
    current=records[-1] if records else None
    if session.status!="active" or not current or current.id!=data.turn_id or current.answer is not None:
        raise HTTPException(409,"This question is no longer active. Refresh your session.")
    active_since=session.active_since
    engine=session.active_engine
    ctx=context(db,session,records)
    final=current.position>=session.max_questions
    item=BY_ID.get(current.question_key)
    evaluation=question=next_item=reason=None
    method="skipped" if data.skip else None
    events = session.engine_events or []
    if not data.skip and item:
        evaluation=predefined.evaluate(item,data.answer)
        method="predefined"
    elif not data.skip and engine=="gemini":
        try:
            enforce(f"ai:{user.id}",20)
            step=interview_engine.interview_step(ctx,current.question,data.answer,final)
            previous={t.question.strip().casefold() for t in records}
            if not final and (not step.next_question or step.next_question.question.strip().casefold() in previous):
                raise HTTPException(502,"AI repeated a question. Please retry.")
            evaluation=step.evaluation
            question=step.next_question
            method="gemini"
        except HTTPException as exc:
            if not session.automatic_fallback or not fallback_error(exc): raise
            events=event(session,"Gemini unavailable; subsequent questions use the English curated bank.")
            engine="predefined"
    if data.skip and engine=="gemini" and not final:
        try:
            enforce(f"ai:{user.id}",20)
            question=interview_engine.first_question({**ctx,"skipped_questions":[current.question],"previous_questions":[t.question for t in records]})
            if question.question.casefold().strip() in {t.question.casefold().strip() for t in records}:
                raise HTTPException(502,"AI repeated a question. Please retry.")
        except HTTPException as exc:
            if not session.automatic_fallback or not fallback_error(exc): raise
            events=event(session,"Gemini unavailable; subsequent questions use the English curated bank.")
            engine="predefined"
    if not data.skip and evaluation is None:
        method="unscored"
        reason="Saved without a score: this AI-generated question has no curated reference rubric."
    score=interview_engine.compute_score(evaluation,session.kind) if evaluation else None
    if not final and engine=="predefined":
        next_item=predefined.choose(ctx,records,score,item)
        if next_item is None: final=True
    # Compare-and-swap protects against concurrent pause, answer, and engine switch.
    original_engine=session.active_engine
    position=current.position
    db.expire_all()
    session=owned(db,user,sid)
    if session.status!="active" or session.active_since!=active_since or session.active_engine!=original_engine:
        raise HTTPException(409,"Interview status changed. Refresh the session.")
    seconds=remaining(session)
    result=db.execute(update(CoachSession).where(CoachSession.id==sid,CoachSession.status=="active",
        CoachSession.active_since==session.active_since,CoachSession.active_engine==original_engine).values(
        remaining_seconds=seconds,active_since=now(),active_engine=engine,engine_events=events))
    if result.rowcount!=1:
        db.rollback()
        raise HTTPException(409,"Interview changed. Refresh the session.")
    result=db.execute(update(CoachTurn).where(CoachTurn.id==data.turn_id,CoachTurn.session_id==sid,CoachTurn.answer.is_(None)).values(
        answer=data.answer,evaluation=evaluation.model_dump() if evaluation else None,score=score,
        evaluation_method=method,skipped=data.skip,unscored_reason=reason))
    if result.rowcount!=1:
        db.rollback()
        raise HTTPException(409,"Answer already recorded.")
    if final or seconds<=0:
        session.status="completed"
        session.ended_at=now()
        session.active_since=None
    else:
        db.add(make_turn(sid,position+1,next_item,question))
    try: db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409,"Answer already recorded.")
    db.expire_all()
    return summary(owned(db,user,sid),turns(db,sid))

@router.post("/sessions/{sid}/engine")
def switch_engine(sid: int, db: Session=Depends(get_db), user: User=Depends(get_current_user)):
    session=owned(db,user,sid)
    finish_if_expired(db,session)
    if session.status not in ("active","paused"):
        raise HTTPException(409,"This interview is completed.")
    if session.active_engine=="predefined":
        return summary(session,turns(db,sid))
    result=db.execute(update(CoachSession).where(CoachSession.id==sid,CoachSession.active_engine=="gemini",
        CoachSession.status==session.status,CoachSession.active_since==session.active_since).values(
        active_engine="predefined",engine_events=event(session,"You switched to the English curated bank.")))
    if result.rowcount!=1:
        db.rollback()
        raise HTTPException(409,"Session changed. Refresh it.")
    db.commit()
    db.expire_all()
    return summary(owned(db,user,sid),turns(db,sid))

@router.post("/sessions/{sid}/{action}")
def change_state(sid: int, action: str, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    session=owned(db,user,sid)
    finish_if_expired(db,session)
    old=session.status
    changes={}
    if action=="pause" and old=="active":
        changes={"status":"paused","remaining_seconds":remaining(session),"active_since":None}
    elif action=="resume" and old=="paused":
        changes={"status":"active","active_since":now()}
    elif action=="end" and old in ("active","paused"):
        changes={"status":"completed","ended_at":now(),"remaining_seconds":remaining(session),"active_since":None}
    elif action=="end" and old=="completed":
        return summary(session,turns(db,sid))
    else:
        raise HTTPException(409,"Action not available in this session state.")
    result=db.execute(update(CoachSession).where(CoachSession.id==sid,CoachSession.status==old,CoachSession.active_since==session.active_since).values(**changes))
    if result.rowcount!=1:
        db.rollback()
        raise HTTPException(409,"Session changed. Refresh it.")
    db.commit()
    db.expire_all()
    return summary(owned(db,user,sid),turns(db,sid))

@router.get("/dashboard")
def dashboard(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    entries=history(db,user)
    completed_count=db.scalar(select(func.count(CoachSession.id)).where(CoachSession.user_id==user.id,CoachSession.status=="completed"))
    # Calculate per-method session averages across the user's entire history.
    # Combining lexical concept estimates with AI ratings would be misleading.
    method=case((CoachTurn.evaluation_method.is_not(None),CoachTurn.evaluation_method),else_="gemini")
    session_scores=select(CoachSession.id.label("id"),method.label("method"),func.avg(CoachTurn.score).label("score")).join(
        CoachTurn,CoachTurn.session_id==CoachSession.id).where(CoachSession.user_id==user.id,CoachSession.status=="completed",
        CoachTurn.score.is_not(None)).group_by(CoachSession.id,method).subquery()
    rows=db.execute(select(session_scores.c.method,func.avg(session_scores.c.score),func.max(session_scores.c.score),func.count()).group_by(session_scores.c.method)).all()
    scores_by_method={m:{"average_score":round(a,2),"highest_score":round(b,2),"sessions":count,"trend":[]} for m,a,b,count in rows}
    for entry in reversed(entries):
        if entry["status"]!="completed": continue
        for result in entry["method_scores"]:
            target=scores_by_method.get(result["method"])
            if target is not None:
                target["trend"].append({"id":entry["id"],"score":result["average_score"],"date":entry["created_at"]})
    for target in scores_by_method.values():
        target["trend"]=target["trend"][-12:]
    # Keep the former fields for single-method callers. Never average across incompatible methods.
    single=next(iter(scores_by_method.values())) if len(scores_by_method)==1 else {}
    resume_count=db.scalar(select(func.count(CoachResume.id)).where(CoachResume.user_id==user.id))
    return {"interviews":completed_count,"average_score":single.get("average_score"),
            "highest_score":single.get("highest_score"),"resume_count":resume_count,"recent":entries[:6],
            "trend":single.get("trend",[]),"scores_by_method":scores_by_method}
