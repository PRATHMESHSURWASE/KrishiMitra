import os
from contextlib import asynccontextmanager
from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from services.crop_recommender import load_crop_model, recommend_top_crops
from services.disease_detector import analyze_leaf_image
from services.assistant_service import generate_assistant_reply

load_dotenv()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    load_crop_model()
    yield


app = FastAPI(title="KrishiMitra AI/ML Service", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class CropRecommendRequest(BaseModel):
    state: str | None = None
    district: str | None = None
    soilType: str | None = "Unknown"
    soilMeasurementsProvided: bool = False
    ph: float | None = None
    nitrogen: float | None = None
    phosphorus: float | None = None
    potassium: float | None = None
    temperature: float | None = 26.0
    rainfall: float | None = 85.0
    humidity: float | None = 65.0
    waterAvailability: str | None = "Partial"
    season: str | None = "Kharif"


class ChatRequest(BaseModel):
    message: str
    language: str = "en"
    farmerContext: dict = {}
    geminiApiKey: str | None = None
    openaiApiKey: str | None = None
    llmModel: str = "gemini-2.0-flash"


@app.get("/health")
def health():
    return {"status": "ok", "service": "KrishiMitra FastAPI AI/ML Service"}


@app.post("/api/ml/recommend-crops")
def ml_recommend_crops(req: CropRecommendRequest):
    return recommend_top_crops(req.model_dump())


@app.post("/api/ml/detect-disease")
async def ml_detect_disease(
    selected_crop: str = Form("Tomato"),
    image: UploadFile = File(...),
):
    content = await image.read()
    return analyze_leaf_image(content, selected_crop)


@app.post("/api/ai/chat")
async def ai_chat(req: ChatRequest):
    payload = req.model_dump()
    if not payload.get("geminiApiKey"):
        payload["geminiApiKey"] = os.getenv("GEMINI_API_KEY") or None
    if not payload.get("openaiApiKey"):
        payload["openaiApiKey"] = os.getenv("OPENAI_API_KEY") or None
    return await generate_assistant_reply(payload)
