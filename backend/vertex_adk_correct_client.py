"""
Correct client for deployed ADK Reasoning Engine
Uses the proper HTTP API format discovered from testing
"""
from dotenv import load_dotenv
load_dotenv()

import os
import logging
import json
import requests
from typing import Dict, Any, List, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

import google.auth
from google.auth.transport.requests import Request

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# FastAPI app
app = FastAPI(title="Vertex AI ADK Client - Fixed")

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
logger.info(f"✅ Credentials loaded")


class TripRequest(BaseModel):
    prompt: str
    session_id: Optional[str] = None


class TripResponse(BaseModel):
    response: str
    session_id: str = "default"
    flights: Optional[List[Dict[str, Any]]] = None
    hotels: Optional[List[Dict[str, Any]]] = None
    itinerary: Optional[List[Dict[str, Any]]] = None


def get_access_token():
    """Get fresh access token"""
    credentials.refresh(Request())
    return credentials.token


def call_reasoning_engine_http(prompt: str) -> Dict[str, Any]:
    """
    Call reasoning engine via HTTP with correct API format
    Based on official ADK deployment documentation
    """
    # Get access token
    access_token = get_access_token()
    
    # Reasoning engine endpoint - using correct format
    # For deployed ADK apps, we call the agent's query operation
    url = f"https://{LOCATION}-aiplatform.googleapis.com/v1/projects/{PROJECT_ID}/locations/{LOCATION}/reasoningEngines/{ENGINE_ID}:query"
    
    headers = {
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json"
    }
    
    # Correct payload format for ADK deployed apps
    # The agent expects 'input' with the prompt
    data = {
        "input": {
            "prompt": prompt
        }
    }
    
    logger.info(f"📤 POST {url}")
    logger.info(f"📦 Payload: {json.dumps(data, indent=2)}")
    
    response = requests.post(url, headers=headers, json=data, timeout=60)
    
    logger.info(f"📨 Status: {response.status_code}")
    
    if response.status_code == 200:
        result = response.json()
        logger.info(f"✅ Response received: {json.dumps(result, indent=2)[:500]}...")
        return result
    else:
        logger.error(f"❌ Error: {response.text}")
        raise Exception(f"API Error {response.status_code}: {response.text}")


@app.get("/")
async def root():
    return {
        "status": "healthy",
        "engine_id": ENGINE_ID,
        "project": PROJECT_ID,
        "method": "HTTP API :query"
    }


@app.post("/api/v1/reasoning/query", response_model=TripResponse)
async def query_reasoning_engine(request: TripRequest):
    """
    Query deployed ADK reasoning engine using correct HTTP API
    """
    try:
        logger.info(f"📝 Query: {request.prompt[:100]}...")
        
        # Call reasoning engine
        result = call_reasoning_engine_http(request.prompt)
        
        # Parse response
        # ADK apps return response in 'output' field
        output = result.get('output', {})
        
        # Check if output has structured data
        if isinstance(output, dict):
            response_text = output.get('response', str(output))
            flights = output.get('flights', [])
            hotels = output.get('hotels', [])
            itinerary = output.get('itinerary', [])
            
            logger.info(f"✈️  Flights: {len(flights)}")
            logger.info(f"🏨 Hotels: {len(hotels)}")
            logger.info(f"📅 Itinerary: {len(itinerary) if isinstance(itinerary, list) else 'N/A'}")
            
            return TripResponse(
                response=response_text,
                session_id=request.session_id or "default",
                flights=flights if flights else None,
                hotels=hotels if hotels else None,
                itinerary=itinerary if itinerary else None
            )
        else:
            # Plain text response
            return TripResponse(
                response=str(output),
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
    print("  VERTEX AI ADK CLIENT - CORRECT API")
    print("=" * 80)
    print(f"  Project: {PROJECT_ID}")
    print(f"  Engine: {ENGINE_ID}")
    print(f"  Method: HTTP :query endpoint")
    print(f"  Server: http://127.0.0.1:8000")
    print("=" * 80)
    uvicorn.run(app, host="127.0.0.1", port=8000)
