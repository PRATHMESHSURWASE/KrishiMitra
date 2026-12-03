# KrishiMitra — Smart Farming. Better Decisions. Higher Profits.

KrishiMitra is a full-stack, mobile-first agricultural intelligence platform built for Indian farmers.

## Architecture Overview

- **`frontend/`**: React 18, TypeScript, Tailwind CSS, React Router, Lucide React, Recharts, Leaflet + OpenStreetMap, Offline-friendly PWA Service Worker.
- **`backend/`**: Node.js, Express.js, Mongoose (MongoDB), JWT Auth, Multer uploads, Rate limiting, Caching, and external API integrations.
- **`ai-service/`**: Python FastAPI microservice running:
  - Scikit-learn `RandomForestClassifier` for top-5 crop recommendation (`train_crop_model.py`).
  - Leaf lesion/chlorosis computer-vision screening for crop disease detection (with explicit uncertainty states and safety warnings).
  - Multilingual AI Assistant across 10 Indian languages (`en`, `hi`, `mr`, `gu`, `pa`, `bn`, `ta`, `te`, `kn`, `ml`).

## External Integrations & Honest Data Transparency

Never expose private API keys in frontend code. Configure them in `backend/.env` (see `.env.example`):

1. **AGMARKNET / Data.gov.in Mandi Prices**:
   - Set `DATA_GOV_API_KEY` (register free at https://data.gov.in/).
   - When unset or unreachable, KrishiMitra explicitly switches to `DEMO_REFERENCE` mode and labels all quotes accordingly.
2. **eNAM (Electronic National Agriculture Market)**:
   - Requires institutional/partner credentials (`ENAM_API_KEY`, `ENAM_API_BASE_URL`) from https://enam.gov.in/.
3. **Weather (IMD + Open-Meteo Fallback)**:
   - Configure `IMD_API_KEY` for direct India Meteorological Department feeds.
   - Without `IMD_API_KEY`, KrishiMitra fetches real live meteorological data from Open-Meteo (`OPEN_METEO_LIVE`) and separates official threshold warnings from AI-generated agromet advisories.
4. **Maps & Routing (OpenStreetMap + OSRM)**:
   - Uses Leaflet + OpenStreetMap tiles and OSRM driving routes (`OSRM_BASE_URL`), falling back to Haversine road estimates (`HAVERSINE_ESTIMATE`) when offline.
5. **ISRO Bhuvan Geospatial Layer**:
   - Configure `BHUVAN_API_TOKEN` from https://bhuvan-app1.nrsc.gov.in/api/.
   - **Important**: Satellite groundwater prospect layers are 1:50,000 regional geological indicators, not live underground borewell sensors.
6. **LLM API (KrishiMitra AI)**:
   - Configure `GEMINI_API_KEY` or `OPENAI_API_KEY` for live conversational LLM responses in 10 Indian languages; otherwise falls back to the verified offline agronomic engine.

## Local Development Setup

### 1. Environment Variables
Copy `.env.example` to `backend/.env` and `ai-service/.env` as needed.

### 2. Backend (Node.js + Express + MongoDB)
```bash
cd backend
npm install
npm run seed   # Optional: seeds reference markets, schemes, and demo farmer (9876543210 / Farmer@123)
npm run dev    # Runs on http://localhost:5000
```
*Note: If local MongoDB (`MONGODB_URI`) is unavailable and `USE_IN_MEMORY_DB=true`, the backend automatically boots `mongodb-memory-server` for local development.*

### 3. Python AI/ML Service (FastAPI)
```bash
cd ai-service
python -m venv .venv
# Windows: .venv\Scripts\activate
pip install -r requirements.txt
python train_crop_model.py
uvicorn main:app --host 127.0.0.1 --port 8000
```

### 4. Frontend (React + Vite + TypeScript)
```bash
cd frontend
npm install
npm run dev    # Runs on http://localhost:5173
```

## Testing
```bash
cd backend
npm test
```

## Production Deployment Notes
- Set `NODE_ENV=production`, a strong 32+ char `JWT_SECRET`, and a managed MongoDB URI (`USE_IN_MEMORY_DB=false`).
- Run `npm run build` in `frontend/` and serve `frontend/dist` behind Nginx/CDN proxying `/api` and `/uploads` to the Express backend.
- Run `uvicorn main:app` behind a process supervisor on a private internal network (`AI_SERVICE_URL`).
