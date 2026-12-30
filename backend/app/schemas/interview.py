from typing import Literal
from pydantic import BaseModel, Field, ConfigDict, field_validator, model_validator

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
    engine: Literal["predefined","gemini"] = "predefined"
    automatic_fallback: bool = True
    ai_consent: bool = False
    subjects: list[str] = Field(default_factory=list, max_length=30)
    company: str = Field(default="", max_length=120)
    @model_validator(mode="after")
    def validate_engine(self):
        from app.services.question_bank import SUBJECTS
        if any(subject not in SUBJECTS for subject in self.subjects):
            raise ValueError("Choose supported subjects from the question bank.")
        self.subjects = list(dict.fromkeys(self.subjects))
        if self.engine == "gemini" and not self.ai_consent:
            raise ValueError("Consent is required for Gemini processing.")
        if self.engine == "predefined" and self.language != "English":
            raise ValueError("The curated question bank currently supports English only.")
        return self
    @field_validator("role")
    @classmethod
    def strip_role(cls, value):
        if len(value.strip()) < 2:
            raise ValueError("Enter a job role.")
        return value.strip()

class AnswerRequest(BaseModel):
    turn_id: int
    answer: str = Field(default="", max_length=10000)
    skip: bool = False
    @model_validator(mode="after")
    def nonblank(self):
        self.answer = self.answer.strip()
        if not self.answer and not self.skip:
            raise ValueError("Enter an answer or skip this question.")
        if self.skip and self.answer:
            raise ValueError("Cannot submit an answer and skip simultaneously.")
        return self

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
