from app.services import interview_engine
from app.schemas.interview import Question, InterviewStep
from app.models.coach import CoachResume
from app.database.db import SessionLocal
from tests.test_auth import register, login

def auth(client,email):
    register(client,email)
    return {"Authorization":"Bearer "+login(client,email).json()["access_token"]}

def fake_model(monkeypatch):
    monkeypatch.setattr(interview_engine,"first_question",lambda ctx:Question(question="Explain a project."))
    def step(ctx,q,a,final):
        criterion={"score":7.5,"evidence":"The answer gives a concrete example."}
        return InterviewStep.model_validate({"evaluation":{**{k:criterion for k in interview_engine.TECHNICAL_WEIGHTS},
            "strengths":["Specific example"],"corrections":["Explain tradeoffs"],"suggestions":["Practice design choices"],"improved_answer":"Describe the actual tradeoffs."},
            "next_question":None if final else {"question":"What tradeoff did you make?"}})
    monkeypatch.setattr(interview_engine,"interview_step",step)

def test_session_flow_and_isolation(client,monkeypatch):
    fake_model(monkeypatch)
    a=auth(client,"one@example.com")
    b=auth(client,"two@example.com")
    assert client.get("/interview/sessions").status_code==401
    created=client.post("/interview/sessions",headers=a,json={"role":"Software engineer","mode":"simulation","max_questions":2}).json()
    sid=created["id"]
    tid=created["turns"][0]["id"]
    assert client.get(f"/interview/sessions/{sid}",headers=b).status_code==404
    assert client.get("/interview/sessions",headers=b).json()==[]
    assert client.post(f"/interview/sessions/{sid}/pause",headers=a).json()["status"]=="paused"
    assert client.post(f"/interview/sessions/{sid}/answers",headers=a,json={"turn_id":tid,"answer":"Built an API."}).status_code==409
    assert client.post(f"/interview/sessions/{sid}/resume",headers=a).json()["status"]=="active"
    response=client.post(f"/interview/sessions/{sid}/answers",headers=a,json={"turn_id":tid,"answer":"Built an API."})
    assert response.status_code==200,response.text
    session=response.json()
    assert session["turns"][0]["evaluation"] is None
    assert session["turns"][1]["question"]=="What tradeoff did you make?"
    assert client.post(f"/interview/sessions/{sid}/answers",headers=a,json={"turn_id":tid,"answer":"Duplicate."}).status_code==409
    done=client.post(f"/interview/sessions/{sid}/answers",headers=a,json={"turn_id":session["turns"][1]["id"],"answer":"Used SQL for consistency."}).json()
    assert done["status"]=="completed"
    assert done["average_score"]==7.5
    assert done["turns"][0]["evaluation"]["clarity"]["score"]==7.5
    assert client.get("/interview/dashboard",headers=b).json()["interviews"]==0
    assert client.get("/interview/dashboard",headers=a).json()["interviews"]==1

def test_no_ai_never_invents_score(client):
    a=auth(client,"one@example.com")
    response=client.post("/interview/sessions",headers=a,json={"role":"Software engineer"})
    assert response.status_code==503
    assert client.get("/interview/sessions",headers=a).json()==[]

def test_resume_ownership(client,monkeypatch):
    a=auth(client,"one@example.com")
    b=auth(client,"two@example.com")
    from docx import Document
    from io import BytesIO
    doc=Document()
    doc.add_paragraph("Python and Java")
    buf=BytesIO();doc.save(buf)
    result=client.post("/resume/upload",headers=a,files={"file":("candidate.docx",buf.getvalue())})
    assert result.status_code==201,result.text
    rid=result.json()["id"]
    assert client.get("/resume/",headers=b).json()==[]
    assert client.post(f"/resume/{rid}/analyze",headers=b,json={}).status_code==404
    assert client.delete(f"/resume/{rid}",headers=b).status_code==404
    assert client.post("/interview/sessions",headers=b,json={"role":"Software engineer","resume_id":rid}).status_code==404
    assert client.post("/resume/upload",headers=a,files={"file":("bad.pdf",b"not a pdf")}).status_code==415
    assert client.delete("/auth/practice-data",headers=a).status_code==200
    assert client.get("/resume/",headers=a).json()==[]
