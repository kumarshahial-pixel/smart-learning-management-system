from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.schemas import (
    QuizGenerateRequest,
    ChatRequest,
    RecommendationRequest,
    PerformancePredictionRequest,
)
from app.services.pdf_extractor import extract_text_from_pdf_bytes
from app.services.quiz_generator import generate_quiz_questions
from app.services.chatbot import generate_chat_reply
from app.services.recommender import build_recommendations
from app.services.predictor import predictor

app = FastAPI(
    title="Smart LMS AI/ML Microservice",
    description="FastAPI service for PDF extraction, AI quiz generation, AI tutoring, recommendations, and ML performance prediction.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "Smart LMS Python AI/ML Service",
        "llm_mode": "live_llm" if settings.has_live_llm else "demo_fallback",
        "ml_model": "RandomForestRegressor",
    }


@app.post("/api/ai/extract-pdf")
async def extract_pdf(file: UploadFile = File(...)):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
    file_bytes = await file.read()
    if not file_bytes:
        raise HTTPException(status_code=400, detail="Uploaded PDF file is empty.")
    try:
        result = extract_text_from_pdf_bytes(file_bytes)
        return result
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"PDF extraction failed: {str(exc)}")


@app.post("/api/ai/generate-quiz")
async def generate_quiz(payload: QuizGenerateRequest):
    return await generate_quiz_questions(
        text=payload.text or "",
        topic=payload.topic or "General Study",
        difficulty=payload.difficulty,
        num_questions=payload.num_questions,
        question_types=payload.question_types,
    )


@app.post("/api/ai/chat")
async def chat(payload: ChatRequest):
    history_dicts = [{"role": m.role, "content": m.content} for m in payload.history]
    return await generate_chat_reply(
        message=payload.message,
        history=history_dicts,
        pdf_context=payload.pdf_context or "",
        student_name=payload.student_name or "Student",
    )


@app.post("/api/ai/recommendations")
async def recommendations(payload: RecommendationRequest):
    return build_recommendations(
        quiz_attempts=payload.quiz_attempts,
        enrollments=payload.enrollments,
        available_courses=payload.available_courses,
    )


@app.post("/api/ai/predict-performance")
async def predict_performance(payload: PerformancePredictionRequest):
    return predictor.predict(
        avg_quiz_score=payload.avg_quiz_score,
        course_completion_rate=payload.course_completion_rate,
        quiz_count=payload.quiz_count,
        recent_trend=payload.recent_trend,
        study_hours_proxy=payload.study_hours_proxy,
    )
