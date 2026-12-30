from typing import Literal
from pydantic import BaseModel, Field, ConfigDict, field_validator

class SessionCreate(BaseModel):
    role: str = Field(min_length=2, max_length=120)
    kind: Literal["technical","hr","behavioral","coding","resume","role"] = "technical"
    level: Literal["fresher","junior","mid","senior"] = "fresher"
    difficulty: Literal["easy","medium","hard"] = "medium"
    language: Literal["English","Hindi","Odia"] = "English"
    mode: Literal["practice","simulation"] = "practice"
    duration: int = Field(default=15, ge=5, le=60)
    max_questions: int = Field(default=5, ge=1, le=15)
    resume_id: int | None = None
    job_description: str = Field(default="", max_length=12000)
    @field_validator("role")
    @classmethod
    def strip_role(cls, value):
        if len(value.strip()) < 2:
            raise ValueError("Enter a job role.")
        return value.strip()

class AnswerRequest(BaseModel):
    turn_id: int
    answer: str = Field(min_length=1, max_length=10000)
    @field_validator("answer")
    @classmethod
    def nonblank(cls, value):
        if not value.strip():
            raise ValueError("Enter an answer.")
        return value.strip()

class Question(BaseModel):
    model_config = ConfigDict(extra="forbid")
    question: str = Field(min_length=5, max_length=1200)

class Criterion(BaseModel):
    model_config = ConfigDict(extra="forbid")
    score: float = Field(ge=0, le=10)
    evidence: str = Field(min_length=1, max_length=700)

class Evaluation(BaseModel):
    model_config = ConfigDict(extra="forbid")
    accuracy: Criterion
    relevance: Criterion
    clarity: Criterion
    problem_solving: Criterion
    structure: Criterion
    strengths: list[str] = Field(max_length=5)
    corrections: list[str] = Field(max_length=5)
    suggestions: list[str] = Field(max_length=6)
    improved_answer: str = Field(min_length=1, max_length=3000)

class InterviewStep(BaseModel):
    model_config = ConfigDict(extra="forbid")
    evaluation: Evaluation
    next_question: Question | None = None
