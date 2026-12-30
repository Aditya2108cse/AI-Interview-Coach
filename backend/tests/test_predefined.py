from pathlib import Path
import json
from dataclasses import asdict
from fastapi import HTTPException
from app.services.question_bank import BANK, SUBJECTS
from app.services import interview_engine
from app.services.resume_analysis import analyze
from tests.test_interviews import auth, fake_model

def test_bank_consistency():
    assert len(SUBJECTS)==30
    assert len({q.id for q in BANK})==len(BANK)
    assert len({q.question for q in BANK})==len(BANK)
    frontend=Path(__file__).resolve().parents[2]/"frontend/src/data/bank.json"
    assert json.loads(frontend.read_text())==json.loads(json.dumps([asdict(q) for q in BANK]))

def test_default_no_key_and_subject_limit(client):
    headers=auth(client,"local@example.com")
    response=client.post("/interview/sessions",headers=headers,json={"role":"Python Developer","subjects":["Python"],"max_questions":15})
    assert response.status_code==201,response.text
    s=response.json()
    assert s["active_engine"]=="predefined" and s["max_questions"]==sum(q.subject=="Python" for q in BANK)
    assert s["turns"][0]["subject"]=="Python"
    first=s["turns"][0]["question"]
    r=client.post(f"/interview/sessions/{s['id']}/answers",headers=headers,json={"turn_id":s["turns"][0]["id"],"answer":"I do not know."})
    assert r.status_code==200,r.text
    s=r.json()
    assert s["turns"][0]["evaluation_method"]=="predefined"
    assert s["turns"][0]["score"]==0
    assert s["turns"][1]["question"]!=first
    r=client.post(f"/interview/sessions/{s['id']}/answers",headers=headers,json={"turn_id":s["turns"][1]["id"],"skip":True})
    assert r.status_code==200,r.text
    assert r.json()["skipped"]==1 and r.json()["turns"][1]["score"] is None
    assert r.json()["answered"]==1
    assert client.post("/interview/sessions",headers=headers,json={"role":"Engineer","subjects":["Unsupported"]}).status_code==422

def test_gemini_fallback_on_start(client):
    headers=auth(client,"fallback-start@example.com")
    r=client.post("/interview/sessions",headers=headers,json={"role":"Engineer","engine":"gemini","ai_consent":True,"subjects":["SQL"]})
    assert r.status_code==201,r.text
    s=r.json()
    assert s["engine"]=="gemini" and s["active_engine"]=="predefined"
    assert s["engine_events"][0]["from"]=="gemini"
    assert s["turns"][0]["subject"]=="SQL"

def test_gemini_fallback_mid_session(client,monkeypatch):
    headers=auth(client,"fallback@example.com")
    fake_model(monkeypatch)
    s=client.post("/interview/sessions",headers=headers,json={"role":"Engineer","engine":"gemini","ai_consent":True,"max_questions":3}).json()
    original=s["turns"][0]["question"]
    def fail(*args): raise HTTPException(503,"Provider unavailable")
    monkeypatch.setattr(interview_engine,"interview_step",fail)
    r=client.post(f"/interview/sessions/{s['id']}/answers",headers=headers,json={"turn_id":s["turns"][0]["id"],"answer":"My real project."})
    assert r.status_code==200,r.text
    r=r.json()
    assert r["active_engine"]=="predefined" and r["remaining_seconds"]<=s["remaining_seconds"]
    assert r["turns"][0]["answer"]=="My real project."
    assert r["turns"][0]["score"] is None and r["turns"][0]["evaluation_method"]=="unscored"
    assert r["turns"][1]["question"]!=original
    assert r["engine_events"]
    assert client.post(f"/interview/sessions/{s['id']}/answers",headers=headers,json={"turn_id":s["turns"][0]["id"],"answer":"Duplicate"}).status_code==409

def test_manual_switch_isolation(client,monkeypatch):
    fake_model(monkeypatch)
    a=auth(client,"switch@example.com")
    b=auth(client,"other@example.com")
    s=client.post("/interview/sessions",headers=a,json={"role":"Engineer","engine":"gemini","ai_consent":True,"automatic_fallback":False}).json()
    assert client.post(f"/interview/sessions/{s['id']}/engine",headers=b).status_code==404
    r=client.post(f"/interview/sessions/{s['id']}/engine",headers=a).json()
    assert r["active_engine"]=="predefined" and r["turns"][0]["id"]==s["turns"][0]["id"]
    assert len(r["engine_events"])==1
    assert client.post("/interview/sessions",headers=a,json={"role":"Engineer","engine":"gemini"}).status_code==422

def test_local_ats_no_api_key(client):
    a=auth(client,"resume-local@example.com")
    b=auth(client,"resume-other@example.com")
    r=client.post("/resume/text",headers=a,json={"text":"Skills\nJava, Python, PostgreSQL\nProjects\nInventory app\nEducation\nB.Tech Computer Science"})
    assert r.status_code==201,r.text
    rid=r.json()["id"]
    assert client.get(f"/resume/{rid}/details",headers=b).status_code==404
    details=client.get(f"/resume/{rid}/details",headers=a).json()
    assert "Python" in details["skills"] and "Inventory app" in details["projects"]
    report=client.post(f"/resume/{rid}/analyze",headers=a,json={"job_description":"Java Python and React"}).json()
    assert report["match_score"]==66.7 and report["missing_keywords"]==["React"]
    assert report["analysis_method"]=="predefined"
    assert analyze("Python","unrecognized")["match_score"] is None

def test_simulation_and_unscored_skip(client):
    a=auth(client,"simulation-local@example.com")
    s=client.post("/interview/sessions",headers=a,json={"role":"Developer","subjects":["SQL"],"mode":"simulation","max_questions":2}).json()
    assert s["turns"][0]["hint"] is None
    result=client.post(f"/interview/sessions/{s['id']}/answers",headers=a,json={"turn_id":s["turns"][0]["id"],"answer":"INNER JOIN matches; LEFT JOIN preserves all left rows and NULL for unmatched."}).json()
    assert result["turns"][0]["evaluation"] is None and result["average_score"] is None
    done=client.post(f"/interview/sessions/{s['id']}/answers",headers=a,json={"turn_id":result["turns"][1]["id"],"skip":True}).json()
    assert done["status"]=="completed" and done["evaluated"]==1
    assert done["turns"][0]["evaluation_method"]=="predefined"

def test_method_analytics_separate_scores(client,monkeypatch):
    headers=auth(client,"method-analytics@example.com")
    fake_model(monkeypatch)
    first=client.post("/interview/sessions",headers=headers,json={"role":"Engineer","subjects":["SQL"],"max_questions":1}).json()
    client.post(f"/interview/sessions/{first['id']}/answers",headers=headers,json={"turn_id":first["turns"][0]["id"],"answer":"I do not know."})
    online=client.post("/interview/sessions",headers=headers,json={"role":"Engineer","engine":"gemini","ai_consent":True,"max_questions":1}).json()
    client.post(f"/interview/sessions/{online['id']}/answers",headers=headers,json={"turn_id":online["turns"][0]["id"],"answer":"I built a project using an API."})
    report=client.get("/interview/dashboard",headers=headers).json()
    assert report["average_score"] is None
    assert report["scores_by_method"]["predefined"]["average_score"]==0
    assert report["scores_by_method"]["gemini"]["average_score"]==7.5
    assert report["scores_by_method"]["gemini"]["sessions"]==1
    other=auth(client,"method-other@example.com")
    assert client.get("/interview/dashboard",headers=other).json()["scores_by_method"]=={}
