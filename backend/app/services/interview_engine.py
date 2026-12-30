from app.services.ai import structured
from app.schemas.interview import Question, InterviewStep, Evaluation

TECHNICAL_WEIGHTS = {"accuracy": .35, "relevance": .20, "clarity": .20, "problem_solving": .15, "structure": .10}
BEHAVIORAL_WEIGHTS = {"accuracy": .15, "relevance": .25, "clarity": .20, "problem_solving": .20, "structure": .20}

def weights(kind):
    return BEHAVIORAL_WEIGHTS if kind in ("hr", "behavioral") else TECHNICAL_WEIGHTS

def compute_score(evaluation: Evaluation, kind: str):
    return round(sum(getattr(evaluation, k).score * v for k,v in weights(kind).items()), 2)

def first_question(context):
    return structured(
        "You are a professional mock interviewer. Ask one open-ended question suited to the target role, level, difficulty, interview category and language. Use supplied resume/job context when relevant; do not invent candidate facts. Do not include the answer.",
        context, Question,
    )

def interview_step(context, last_question: str, answer: str, final: bool):
    result = structured(
        "Act as a fair interview practice coach. Evaluate the most recent answer on a 0–10 scale using the five criteria. Explain each score with concrete examples or missing concepts from the answer; for HR/behavioral accuracy means internal consistency and specificity, not unverifiable truth. Evaluate content, not accent, appearance, personality, confidence, protected traits or employability. Give concise actionable corrections, suggestions and an illustrative improved answer without inventing credentials. Use the selected language. If final is false ask exactly one NEW relevant follow-up question, adapting difficulty to the demonstrated understanding and targeting a gap or new topic. If final is true return null for next_question. No hiring predictions.",
        {"context": context, "question": last_question, "answer": answer, "final": final}, InterviewStep,
    )
    if not final and (not result.next_question or result.next_question.question.strip().casefold() == last_question.strip().casefold()):
        from fastapi import HTTPException
        raise HTTPException(502, "AI did not generate a valid follow-up. Please retry.")
    return result
