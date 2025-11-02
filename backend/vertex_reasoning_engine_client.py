"""
Correct way to call deployed Vertex AI Reasoning Engine
Based on official ADK deployment patterns
"""
from dotenv import load_dotenv
load_dotenv()

import os
import logging
import json
from typing import Dict, Any, List, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

import vertexai
from vertexai.preview import reasoning_engines
import google.auth

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# FastAPI app
app = FastAPI(title="Vertex AI Reasoning Engine Client")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configuration
PROJECT_ID = os.getenv("GCP_PROJECT_ID", "integral-accord-472414-t0")
LOCATION = os.getenv("GCP_LOCATION", "us-central1")
ENGINE_ID = "4021982748079030272"

# Set credentials
creds_path = os.path.expanduser("~\\AppData\\Roaming\\gcloud\\application_default_credentials.json")
if os.path.exists(creds_path):
    os.environ["GOOGLE_APPLICATION_CREDENTIALS"] = creds_path

credentials, _ = google.auth.default()

# Initialize Vertex AI
vertexai.init(
    project=PROJECT_ID,
    location=LOCATION,
    credentials=credentials
)

logger.info(f"✅ Vertex AI initialized: {PROJECT_ID}")

# Connect to deployed reasoning engine
try:
    reasoning_engine = reasoning_engines.ReasoningEngine(
        f"projects/{PROJECT_ID}/locations/{LOCATION}/reasoningEngines/{ENGINE_ID}"
    )
    logger.info(f"✅ Connected to Reasoning Engine: {ENGINE_ID}")
except Exception as e:
    logger.error(f"❌ Failed to connect: {e}")
    reasoning_engine = None


class TripRequest(BaseModel):
    prompt: str
    session_id: Optional[str] = None


class TripResponse(BaseModel):
    response: str
    session_id: str = "default"
    flights: Optional[List[Dict[str, Any]]] = None
    hotels: Optional[List[Dict[str, Any]]] = None
    itinerary: Optional[List[Dict[str, Any]]] = None


@app.get("/")
async def root():
    return {
        "status": "healthy",
        "engine_connected": reasoning_engine is not None,
        "engine_id": ENGINE_ID,
        "project": PROJECT_ID
    }


@app.post("/api/v1/reasoning/query", response_model=TripResponse)
async def query_reasoning_engine(request: TripRequest):
    """
    Query the deployed reasoning engine using the correct API
    """
    if not reasoning_engine:
        raise HTTPException(status_code=503, detail="Reasoning engine not available")
    
    try:
        logger.info(f"📝 Query: {request.prompt[:100]}...")
        
        # Call reasoning engine using query() method (not stream_query)
        # This is the correct way to call deployed ADK apps
        logger.info("📤 Calling reasoning engine...")
        
        response = reasoning_engine.query(
            prompt=request.prompt
        )
        
        logger.info(f"✅ Response received")
        logger.info(f"Response type: {type(response)}")
        logger.info(f"Response: {response}")
        
        # Parse response
        # Response format depends on your agent's output
        if isinstance(response, dict):
            return TripResponse(
                response=response.get('response', str(response)),
                session_id=request.session_id or "default",
                flights=response.get('flights'),
                hotels=response.get('hotels'),
                itinerary=response.get('itinerary')
            )
        else:
            return TripResponse(
                response=str(response),
                session_id=request.session_id or "default",
                flights=None,
                hotels=None,
                itinerary=None
            )
    
    except Exception as e:
        logger.error(f"❌ Query error: {e}")
        logger.exception(e)
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    print("=" * 80)
    print("  VERTEX AI REASONING ENGINE CLIENT")
    print("=" * 80)
    print(f"  Project: {PROJECT_ID}")
    print(f"  Engine: {ENGINE_ID}")
    print(f"  Status: {'✓ Connected' if reasoning_engine else '✗ Not connected'}")
    print(f"  Server: http://127.0.0.1:8000")
    print("=" * 80)
    uvicorn.run(app, host="127.0.0.1", port=8000)
