"""Deterministic question ranking and transparent concept-coverage estimates."""
import re
from app.services.question_bank import BANK, BY_ID, SUBJECTS, LEVEL
from app.schemas.interview import Evaluation

ALIASES = {
    "Data Structures and Algorithms": ["dsa","data structures","algorithms","leetcode"],
    "Operating Systems":["operating systems","os","process scheduling","deadlock"],
    "Database Management Systems":["dbms","database","postgresql","postgres","mysql","sqlite"],
    "Computer Networks":["networking","computer networks","tcp","udp","dns","http"],
    "Object-Oriented Programming":["oop","object oriented","object-oriented"],
    "Computer Architecture":["computer architecture","cpu","processor"],
    "Software Engineering":["software engineering","testing","pytest","agile","sdlc"],
    "Java":["java"],"Python":["python"],"C":["c"],"C++":["c++","cpp"],
    "JavaScript":["javascript","js","node.js","nodejs"],"TypeScript":["typescript","ts"],
    "HTML and CSS":["html","css","frontend","front-end"],"React":["react","reactjs","react.js"],
    "SQL":["sql","postgresql","mysql","sqlite"],"Backend Development":["backend","fastapi","django","flask","spring boot","rest api","express"],
    "Full Stack Development":["full stack","full-stack","fullstack","web development"],
    "Artificial Intelligence":["artificial intelligence","ai","llm","gemini","rag"],
    "Machine Learning":["machine learning","ml","scikit-learn","tensorflow","pytorch"],
    "Cloud Computing":["cloud","aws","azure","gcp","docker","kubernetes","vercel"],
    "Cybersecurity":["cybersecurity","security","owasp","authentication"],
    "Linux":["linux","ubuntu","bash"],"Git and GitHub":["git","github","version control"],
    "System Design":["system design","architecture","distributed systems","microservices"],
    "Quantitative Aptitude":["aptitude","quantitative"],"Logical Reasoning":["reasoning","logic"],
    "Verbal Ability":["verbal","english","communication"],"HR and Behavioral":["hr","behavioral","teamwork","leadership"],
    "Project Viva":["project viva","project","projects"]
}

def contains(text, phrase):
    return bool(re.search(r"(?<![\w+])"+re.escape(phrase.casefold())+r"(?![\w+])",text.casefold()))

def recommended(text):
    return [subject for subject,aliases in ALIASES.items() if any(contains(text,alias) for alias in aliases if alias != "c")]

def topics(context):
    explicit = context.get("subjects") or []
    if explicit:
        return explicit
    kind = context["kind"]
    if kind in ("hr","behavioral"): return ["HR and Behavioral"]
    if kind == "resume": return list(dict.fromkeys(["Project Viva"]+recommended(context.get("resume",""))))
    if kind == "coding": return ["Data Structures and Algorithms"] + [x for x in recommended(context.get("role","")+" "+context.get("job_description","")+" "+context.get("resume","")) if x in ["Java","Python","C","C++","JavaScript","TypeScript"]]
    text = " ".join(context.get(k,"") for k in ("role","job_description","resume"))
    predicted = recommended(text)
    return predicted or ["Data Structures and Algorithms","Object-Oriented Programming","Database Management Systems","Operating Systems","Computer Networks","Software Engineering","Backend Development","Project Viva"]

def candidates(context, records):
    previous = {t.question.strip().casefold() for t in records}
    selected = topics(context)
    return [q for q in BANK if q.subject in selected and q.question.casefold() not in previous]

def choose(context, records, score=None, last=None):
    eligible = candidates(context,records)
    if not eligible:
        return None
    targets = topics(context)
    counts = {s:sum(getattr(r,"subject",None)==s for r in records) for s in targets}
    diff = LEVEL[context["difficulty"]]
    if score is not None:
        diff = max(0,min(2,diff+(1 if score>=8 else -1 if score<4 else 0)))
    jd= set(recommended(context.get("job_description","")))
    resume=set(recommended(context.get("resume","")))
    roles=set(recommended(context.get("role","")))
    def rank(q):
        priority = 35/(1+counts.get(q.subject,0))
        priority += 30*(q.subject in jd)+18*(q.subject in resume)+12*(q.subject in roles)
        priority += 15 - 8*abs(LEVEL[q.difficulty]-diff)
        if last and last.topic==q.topic and score is not None and score<6: priority+=28
        return priority, -targets.index(q.subject), -int(q.id[1:])
    return max(eligible,key=rank)

def evaluate(item, answer):
    # A lexical heuristic cannot verify factual correctness, negation, plagiarism,
    # numerical derivations, or code execution. Label every score accordingly.
    words=re.findall(r"\b[\w]+\b",answer.casefold())
    matched=[]; missing=[]
    for group in item.groups:
        if any(contains(answer,alias) or (alias in ("practic","communicat","contribut","implement","priorit","alternativ","improv","reproduc","mutat") and any(w.startswith(alias) for w in words)) for alias in group.split("|")):
            matched.append(group.split("|")[0])
        else: missing.append(group.split("|")[0])
    ratio=len(matched)/len(item.groups)
    n=len(words)
    diversity=len(set(words))/max(1,n)
    # Short or repetitive keyword lists should not receive high scores, except
    # short aptitude/verbal responses still get credit for recognized concepts.
    brief=item.subject in ("Quantitative Aptitude","Logical Reasoning","Verbal Ability")
    cap=min(10, 4+min(n,30)/5) if not brief else 10
    if diversity<.25: cap=min(cap,4)
    coverage=round(min(cap,10*ratio),1)
    clarity=round(min(cap, 10*ratio, 2+min(n,35)*.20),1)
    structure=round(min(cap, 10*ratio, (6 if re.search(r"[.!?\n]",answer) else 3)+min(n,40)*.1),1)
    evidence="Recognized reference concepts: "+(", ".join(matched) if matched else "none")+". This is keyword coverage, not factual verification."
    return Evaluation.model_validate({
        "accuracy":{"score":coverage,"evidence":evidence},
        "relevance":{"score":coverage,"evidence":f"{len(matched)} of {len(item.groups)} reference concept groups recognized."},
        "clarity":{"score":clarity,"evidence":f"Response has {n} words; this estimate uses concept coverage and length, not language fluency."},
        "problem_solving":{"score":coverage,"evidence":"Recognized "+str(len(matched))+" rubric concepts; correctness of reasoning is not independently verified."},
        "structure":{"score":structure,"evidence":"Basic length, punctuation and concept coverage; review the reference for a complete explanation."},
        "strengths":["Recognized "+", ".join(matched)] if matched else [],
        "corrections":["Review the reference; lexical matching cannot identify all factual errors."],
        "suggestions":[f"Explain {concept} in context." for concept in missing][:5] or ["Explain the reasoning and verify it against the reference."],
        "improved_answer":item.reference,
    })
