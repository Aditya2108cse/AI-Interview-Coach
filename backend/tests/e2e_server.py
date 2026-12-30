"""E2E test fixture server. Run only with a disposable test database."""
import os
assert os.getenv("COACH_E2E_TEST") == "1"
from app.main import app
from app.services import interview_engine
from app.schemas.interview import Question, InterviewStep
from app.api import resume

interview_engine.first_question = lambda context: Question(question="Describe a software project you built.")

def step(context, question, answer, final):
    c={"score":8,"evidence":"Fixture: the candidate described their own project."}
    return InterviewStep.model_validate({"evaluation":{**{k:c for k in interview_engine.TECHNICAL_WEIGHTS},"strengths":["Uses an example"],"corrections":["Discuss tradeoffs"],"suggestions":["Practice explaining database choices"],"improved_answer":"Explain the challenge, implementation and tradeoffs."},"next_question":None if final else {"question":"What tradeoff did you consider?"}})

interview_engine.interview_step = step
