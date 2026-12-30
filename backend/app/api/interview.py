from datetime import timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, update, func
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from app.core.rate_limit import enforce
from app.database.db import get_db
from app.models.coach import CoachSession, CoachTurn, CoachResume, now
from app.models.user import User
from app.schemas.interview import SessionCreate, AnswerRequest
from app.services import interview_engine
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
    data = {key: getattr(session, key) for key in ("role","kind","level","difficulty","language","mode","job_description")}
    resume = db.get(CoachResume, session.resume_id) if session.resume_id else None
    data["resume"] = resume.text[:18000] if resume and resume.user_id == session.user_id else ""
    data["history"] = [{"question": t.question, "answer": t.answer[:3000], "score": t.score} for t in records if t.answer is not None][-10:]
    return data

def summary(session, records, include_turns=True):
    scores = [t.score for t in records if t.score is not None]
    show = session.mode == "practice" or session.status == "completed"
    data = {key: getattr(session,key) for key in ("id","role","kind","level","difficulty","language","mode","duration","max_questions","status","created_at","ended_at")}
    data.update({"remaining_seconds": remaining(session), "answered": sum(t.answer is not None for t in records),
                 "average_score": round(sum(scores)/len(scores),2) if scores and show else None})
    if include_turns:
        data["turns"] = [{"id":t.id,"position":t.position,"question":t.question,"answer":t.answer,
                          "evaluation":t.evaluation if show else None,"score":t.score if show else None} for t in records]
    return data

def finish_if_expired(db, session):
    if session.status == "active" and remaining(session) <= 0:
        db.execute(update(CoachSession).where(CoachSession.id == session.id, CoachSession.status == "active", CoachSession.active_since == session.active_since).values(status="completed", ended_at=now(), remaining_seconds=0, active_since=None))
        db.commit()
        db.refresh(session)

@router.post("/sessions", status_code=201)
def start(data: SessionCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    enforce(f"ai:{user.id}", 20)
    if data.resume_id and not db.scalar(select(CoachResume).where(CoachResume.id == data.resume_id, CoachResume.user_id == user.id)):
        raise HTTPException(404, "Resume not found.")
    session = CoachSession(user_id=user.id, **data.model_dump(), status="active", remaining_seconds=data.duration*60, active_since=None)
    question = interview_engine.first_question(context(db, session, []))
    session.active_since = now()
    db.add(session)
    db.flush()
    db.add(CoachTurn(session_id=session.id, position=1, question=question.question))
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
    enforce(f"ai:{user.id}", 20)
    session = owned(db,user,sid)
    finish_if_expired(db,session)
    records = turns(db,sid)
    current = records[-1] if records else None
    if session.status != "active" or not current or current.id != data.turn_id or current.answer is not None:
        raise HTTPException(409, "This question is no longer active. Refresh your session.")
    active_since = session.active_since
    final = current.position >= session.max_questions
    step = interview_engine.interview_step(context(db,session,records),current.question,data.answer,final)
    previous = {t.question.strip().casefold() for t in records}
    if not final and step.next_question.question.strip().casefold() in previous:
        raise HTTPException(502, "AI repeated a question. Please retry.")
    # Claim this session/turn atomically after the slower model call. A concurrent
    # pause/end/answer cannot silently write a second answer.
    db.expire_all()
    session = owned(db,user,sid)
    if session.status != "active" or session.active_since != active_since:
        raise HTTPException(409, "Interview status changed. Refresh the session.")
    seconds = remaining(session)
    result = db.execute(update(CoachSession).where(CoachSession.id==sid,CoachSession.status=="active",CoachSession.active_since==session.active_since).values(remaining_seconds=seconds,active_since=now()))
    if result.rowcount != 1:
        db.rollback()
        raise HTTPException(409,"Interview changed. Refresh the session.")
    score = interview_engine.compute_score(step.evaluation,session.kind)
    result = db.execute(update(CoachTurn).where(CoachTurn.id==data.turn_id,CoachTurn.session_id==sid,CoachTurn.answer.is_(None)).values(answer=data.answer,evaluation=step.evaluation.model_dump(),score=score))
    if result.rowcount != 1:
        db.rollback()
        raise HTTPException(409,"Answer already recorded.")
    if final or seconds <= 0:
        session.status="completed"
        session.ended_at=now()
        session.active_since=None
    else:
        db.add(CoachTurn(session_id=sid,position=current.position+1,question=step.next_question.question))
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409,"Answer already recorded.")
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
    session_scores=select(CoachSession.id.label("id"),func.avg(CoachTurn.score).label("score")).join(CoachTurn,CoachTurn.session_id==CoachSession.id).where(CoachSession.user_id==user.id,CoachSession.status=="completed",CoachTurn.score.is_not(None)).group_by(CoachSession.id).subquery()
    avg,best=db.execute(select(func.avg(session_scores.c.score),func.max(session_scores.c.score))).one()
    resume_count=db.scalar(select(func.count(CoachResume.id)).where(CoachResume.user_id==user.id))
    complete=[s for s in entries if s["status"]=="completed" and s["average_score"] is not None]
    return {"interviews":completed_count,"average_score":round(avg,2) if avg is not None else None,
            "highest_score":round(best,2) if best is not None else None,"resume_count":resume_count,"recent":entries[:6],
            "trend":[{"id":s["id"],"score":s["average_score"],"date":s["created_at"]} for s in reversed(complete[:12])]}
