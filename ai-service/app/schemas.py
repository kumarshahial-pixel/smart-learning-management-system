from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


class QuizGenerateRequest(BaseModel):
    text: Optional[str] = ""
    topic: Optional[str] = "General Study"
    difficulty: str = "medium"
    num_questions: int = Field(default=5, ge=1, le=20)
    question_types: List[str] = Field(default_factory=lambda: ["mcq", "true_false", "short_answer"])


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    message: str
    history: List[ChatMessage] = Field(default_factory=list)
    pdf_context: Optional[str] = ""
    student_name: Optional[str] = "Student"


class RecommendationRequest(BaseModel):
    quiz_attempts: List[Dict[str, Any]] = Field(default_factory=list)
    enrollments: List[Dict[str, Any]] = Field(default_factory=list)
    available_courses: List[Dict[str, Any]] = Field(default_factory=list)


class PerformancePredictionRequest(BaseModel):
    avg_quiz_score: float = 0.0
    course_completion_rate: float = 0.0
    quiz_count: int = 0
    recent_trend: float = 0.0
    study_hours_proxy: float = 0.0
