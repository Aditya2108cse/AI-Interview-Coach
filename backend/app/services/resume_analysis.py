"""Local, dictionary-based extraction. Never invent resume entries."""
import re
from app.services.predefined import contains, recommended

SKILLS = {
 "JavaScript":["javascript","js","node.js","nodejs"],"TypeScript":["typescript"],"Python":["python"],"Java":["java"],"C++":["c++","cpp"],"C":["c"],"SQL":["sql"],"Postgres":["postgresql","postgres"],"MySQL":["mysql"],"SQLite":["sqlite"],"MongoDB":["mongodb"],
 "React":["react","react.js","reactjs"],"HTML":["html"],"CSS":["css"],"FastAPI":["fastapi"],"Django":["django"],"Flask":["flask"],"Spring Boot":["spring boot"],"Node.js":["node.js","nodejs"],"Express":["express.js","expressjs"],"REST API":["rest api","restful"],"Git":["git","github"],"Linux":["linux","ubuntu"],"Docker":["docker"],"Kubernetes":["kubernetes"],"AWS":["aws","amazon web services"],"Azure":["azure"],"Google Cloud":["google cloud","gcp"],
 "Machine Learning":["machine learning","ml"],"Artificial Intelligence":["artificial intelligence","ai"],"TensorFlow":["tensorflow"],"PyTorch":["pytorch"],"scikit-learn":["scikit-learn","sklearn"],"Pandas":["pandas"],"NumPy":["numpy"],"Data Structures":["data structures","dsa"],"Algorithms":["algorithms","dsa"],"Operating Systems":["operating systems"],"Computer Networks":["computer networks","networking"],"OOP":["oop","object oriented","object-oriented"],"Cybersecurity":["cybersecurity"],"Testing":["testing","pytest","junit"],"System Design":["system design"],"CI/CD":["ci/cd","continuous integration"],"Excel":["excel"],"Power BI":["power bi"],"Figma":["figma"],"Agile":["agile","scrum"]
}
HEADINGS={
 "skills":r"skills|technical skills|technologies|technical expertise",
 "experience":r"experience|work experience|internships?|professional experience|employment",
 "projects":r"projects?|academic projects?|personal projects?",
 "education":r"education|academic background|qualifications",
 "certifications":r"certifications?|certificates?|courses|training",
 "other":r"summary|profile|objective|achievements|awards|interests|hobbies|contact|languages"
}

def skills(text):
    return [name for name,aliases in SKILLS.items() if any(contains(text,a) for a in aliases)]

def sections(text):
    output={k:[] for k in HEADINGS}
    current=None
    for raw in text.splitlines():
        line=raw.strip().strip("•●- ").strip()
        if not line: continue
        heading=None
        for name,pattern in HEADINGS.items():
            if re.fullmatch(pattern+r"\s*[:\-]?",line,re.I):
                heading=name;break
        if heading:
            current=heading;continue
        if current and len(output[current])<15:
            output[current].append(line[:350])
    return output

def extract_profile(text):
    parts=sections(text)
    return {"skills":skills(text)[:40],"experience":parts["experience"],"projects":parts["projects"],
            "education":parts["education"][:10],"certifications":parts["certifications"],
            "recommended_subjects":recommended(text)}

def analyze(text,jd):
    profile=extract_profile(text)
    found=set(profile["skills"])
    requisites=skills(jd)
    matched=[s for s in requisites if s in found]
    missing=[s for s in requisites if s not in found]
    score=round(100*len(matched)/len(requisites),1) if requisites else None
    rationale=(f"{len(matched)} of {len(requisites)} recognized job-description skills also occur in the resume. "
               "Presence is not evidence of proficiency or minimum requirements." if requisites else
               "No supported skill keywords were found in the job description; no compatibility score was calculated." if jd.strip() else
               "Resume sections and known technical terms extracted locally. Add a job description to estimate keyword overlap.")
    return {**profile,"strengths":[f"Recognized skills: {', '.join(matched or profile['skills'][:8])}"] if (matched or found) else [],
            "missing_keywords":missing[:30],"matched_keywords":matched,"job_skills":requisites,
            "suggestions":(["Review missing terms; add only skills and examples you genuinely possess."] if missing else [])+
                ["Verify extracted sections and quantify actual results where possible.","Use clear section headings and relevant, truthful project descriptions."],
            "match_score":score,"rationale":rationale,"recommended_subjects":list(dict.fromkeys(recommended(jd)+profile["recommended_subjects"])),
            "analysis_method":"predefined"}
