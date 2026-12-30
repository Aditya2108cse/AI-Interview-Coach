import re
from typing import Literal
from app.services import resume_analysis
from pathlib import PurePath
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from starlette.concurrency import run_in_threadpool
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.core.rate_limit import enforce
from app.database.db import get_db
from app.models.coach import CoachResume, CoachSession
from app.models.user import User
from app.services.resume_parser import extract, MAX_BYTES
from app.services.ai import structured
from app.utils.auth_dependency import get_current_user

router=APIRouter()

def metadata(r):
    return {"id":r.id,"filename":r.filename,"created_at":r.created_at,"text_length":len(r.text)}

def owned(db,user,id):
    resume=db.scalar(select(CoachResume).where(CoachResume.id==id,CoachResume.user_id==user.id))
    if not resume:
        raise HTTPException(404,"Resume not found.")
    return resume

@router.get("/")
def list_resumes(db:Session=Depends(get_db),user:User=Depends(get_current_user)):
    return [metadata(r) for r in db.scalars(select(CoachResume).where(CoachResume.user_id==user.id).order_by(CoachResume.id.desc()).limit(50))]

@router.post("/upload",status_code=201)
async def upload(file:UploadFile=File(...),db:Session=Depends(get_db),user:User=Depends(get_current_user)):
    enforce(f"upload:{user.id}", 10)
    name=PurePath((file.filename or "").replace("\\","/")).name[:255]
    try:
        data=await file.read(MAX_BYTES+1)
        content=await run_in_threadpool(extract,data,name)
    finally:
        await file.close()
    resume=CoachResume(user_id=user.id,filename=name,text=content)
    db.add(resume)
    db.commit()
    return metadata(resume)

@router.delete("/{resume_id}")
def remove(resume_id:int,db:Session=Depends(get_db),user:User=Depends(get_current_user)):
    resume=owned(db,user,resume_id)
    db.query(CoachSession).filter_by(user_id=user.id,resume_id=resume_id).update({"resume_id":None})
    db.delete(resume)
    db.commit()
    return {"success":True}

class ATSRequest(BaseModel):
    job_description:str=Field(default="",max_length=12000)
    engine: Literal["predefined","gemini"] = "predefined"
    ai_consent: bool = False
    automatic_fallback: bool = True

class ResumeText(BaseModel):
    text: str = Field(min_length=10,max_length=40000)
    filename: str = Field(default="Pasted resume",min_length=1,max_length=120)

@router.post("/text",status_code=201)
def save_text(data:ResumeText,db:Session=Depends(get_db),user:User=Depends(get_current_user)):
    enforce(f"upload:{user.id}",10)
    if len(data.text.strip())<10: raise HTTPException(422,"Enter resume text.")
    resume=CoachResume(user_id=user.id,filename=data.filename.strip(),text=data.text.strip())
    db.add(resume);db.commit()
    return metadata(resume)

@router.get("/{resume_id}/details")
def details(resume_id:int,db:Session=Depends(get_db),user:User=Depends(get_current_user)):
    resume=owned(db,user,resume_id)
    return {**metadata(resume),**resume_analysis.extract_profile(resume.text)}

@router.post("/job-description/extract")
async def extract_job(file:UploadFile=File(...),user:User=Depends(get_current_user)):
    enforce(f"upload:{user.id}",10)
    try:
        data=await file.read(MAX_BYTES+1)
        result=await run_in_threadpool(extract,data,file.filename or "")
        return {"text":result[:12000],"skills":resume_analysis.skills(result)}
    finally: await file.close()

@router.post("/recommend")
def recommend(data:ATSRequest,user:User=Depends(get_current_user)):
    return {"subjects":resume_analysis.recommended(data.job_description),"skills":resume_analysis.skills(data.job_description)}

class Analysis(BaseModel):
    skills:list[str]=Field(max_length=40)
    experience:list[str]=Field(max_length=15)
    projects:list[str]=Field(max_length=15)
    education:list[str]=Field(max_length=10)
    strengths:list[str]=Field(max_length=8)
    missing_keywords:list[str]=Field(max_length=30)
    suggestions:list[str]=Field(max_length=10)
    match_score:float|None=Field(default=None,ge=0,le=100)
    rationale:str=Field(max_length=1800)

@router.post("/{resume_id}/analyze")
def analyze(resume_id:int,data:ATSRequest,db:Session=Depends(get_db),user:User=Depends(get_current_user)):
    resume=owned(db,user,resume_id)
    enforce(f"resume-analysis:{user.id}",60)
    if data.engine=="predefined":
        return resume_analysis.analyze(resume.text,data.job_description)
    if not data.ai_consent:
        raise HTTPException(422,"Consent is required for Gemini analysis.")
    try:
        enforce(f"ai:{user.id}",20)
        result=structured(
        "Analyze the resume's actual skills, work experience, projects and education. Never invent missing facts. With a job description, assess role match, give an approximate 0–100 compatibility score and explain concrete evidence, missing keywords and improvements. Without a job description, return null match_score and empty missing_keywords: only analyze resume quality. Do not claim to reproduce an employer ATS. Recommend only truthful additions.",
        {"resume":resume.text[:30000],"job_description":data.job_description},Analysis)
    except HTTPException as exc:
        if not data.automatic_fallback or exc.status_code not in (429,502,503,504): raise
        return {**resume_analysis.analyze(resume.text,data.job_description),"fallback_reason":"Gemini unavailable; local keyword analysis used."}
    output={**result.model_dump(),"analysis_method":"gemini"}
    if not data.job_description.strip():
        output["match_score"]=None
        output["missing_keywords"]=[]
    return output
