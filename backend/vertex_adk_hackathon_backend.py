"""
Backend for properly deployed ADK Travel-Concierge
Works with AdkApp deployment that has agent query methods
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
import requests

import google.auth
from google.auth.transport.requests import Request

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# FastAPI app
app = FastAPI(title="Vertex AI ADK Hackathon Backend")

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
RESOURCE_ID = os.getenv("VERTEX_AGENT_RESOURCE_ID")

# Extract engine ID from full resource path
if RESOURCE_ID and "/" in RESOURCE_ID:
    ENGINE_ID = RESOURCE_ID.split("/")[-1]
else:
    ENGINE_ID = RESOURCE_ID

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


def query_adk_agent(prompt: str) -> Dict[str, Any]:
    """
    Query properly deployed ADK agent
    AdkApp deployments expose the agent's run method via HTTP
    """
    access_token = get_access_token()
    
    # For AdkApp deployments, we can use the streaming endpoint
    # or the regular query endpoint with proper input format
    url = f"https://{LOCATION}-aiplatform.googleapis.com/v1/projects/{PROJECT_ID}/locations/{LOCATION}/reasoningEngines/{ENGINE_ID}:streamQuery"
    
    headers = {
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json"
    }
    
    # For AdkApp, input should be a dict with the prompt as a field
    # The AdkApp will route it to the agent's run method
    data = {
        "input": {
            "prompt": prompt
        }
    }
    
    logger.info(f"📤 Calling Vertex AI Agent Engine: {ENGINE_ID}")
    logger.info(f"🔗 URL: {url}")
    
    response = requests.post(url, headers=headers, json=data, stream=True, timeout=120)
    
    logger.info(f"📨 Status: {response.status_code}")
    
    if response.status_code == 200:
        # Collect all response chunks
        all_text = []
        all_state = {}
        
        for line in response.iter_lines():
            if line:
                try:
                    # Parse JSON from streaming response
                    chunk = json.loads(line)
                    
                    # Extract text
                    if 'content' in chunk and 'parts' in chunk['content']:
                        for part in chunk['content']['parts']:
                            if 'text' in part:
                                all_text.append(part['text'])
                    
                    # Extract state
                    if 'actions' in chunk and 'state_delta' in chunk['actions']:
                        all_state.update(chunk['actions']['state_delta'])
                    
                except json.JSONDecodeError:
                    continue
        
        response_text = "\n".join(all_text) if all_text else "Response from agent"
        
        logger.info(f"✅ Response: {len(response_text)} chars")
        logger.info(f"📊 State keys: {list(all_state.keys())}")
        
        # Extract structured data
        result = {
            "response": response_text,
            "flights": None,
            "hotels": None,
            "itinerary": None
        }
        
        if 'flight' in all_state and isinstance(all_state['flight'], dict):
            result["flights"] = all_state['flight'].get('flights', [])
        
        if 'hotel' in all_state and isinstance(all_state['hotel'], dict):
            result["hotels"] = all_state['hotel'].get('hotels', [])
        
        if 'itinerary' in all_state:
            result["itinerary"] = all_state.get('itinerary')
        
        return result
    else:
        error_text = response.text
        logger.error(f"❌ API Error: {error_text}")
        raise Exception(f"Agent Engine Error: {error_text}")


@app.get("/")
async def root():
    return {
        "status": "healthy",
        "service": "Vertex AI ADK Hackathon Backend",
        "project": PROJECT_ID,
        "engine_id": ENGINE_ID,
        "features": [
            "Multi-agent travel planning",
            "Vertex AI Agent Engine",
            "ADK Framework",
            "Flight booking agent",
            "Hotel booking agent",
            "Itinerary planning agent"
        ]
    }


@app.post("/api/v1/reasoning/query", response_model=TripResponse)
async def plan_trip(request: TripRequest):
    """
    Query the deployed ADK travel-concierge agent
    """
    if not ENGINE_ID:
        raise HTTPException(
            status_code=503,
            detail="Agent Engine not configured. Deploy first with deploy_hackathon.py"
        )
    
    try:
        logger.info(f"📝 Query: {request.prompt[:100]}...")
        
        # Query ADK agent
        result = query_adk_agent(request.prompt)
        
        flights = result.get("flights", [])
        hotels = result.get("hotels", [])
        itinerary = result.get("itinerary")
        
        logger.info(f"✈️  Flights: {len(flights) if flights else 0}")
        logger.info(f"🏨 Hotels: {len(hotels) if hotels else 0}")
        logger.info(f"📅 Itinerary: {'Yes' if itinerary else 'No'}")
        
        return TripResponse(
            response=result.get("response", "Trip plan generated"),
            session_id=request.session_id or "default",
            flights=flights if flights else None,
            hotels=hotels if hotels else None,
            itinerary=itinerary if itinerary else None
        )
    
    except Exception as e:
        logger.error(f"❌ Error: {e}")
        logger.exception(e)
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    print("=" * 80)
    print("  🏆 VERTEX AI ADK HACKATHON BACKEND")
    print("=" * 80)
    print(f"  Project: {PROJECT_ID}")
    print(f"  Engine ID: {ENGINE_ID}")
    print(f"  Status: {'✓ Configured' if ENGINE_ID else '✗ Not configured'}")
    print()
    print("  Features:")
    print("  - Multi-agent architecture with ADK")
    print("  - Vertex AI Agent Engine")
    print("  - Flight, Hotel, Itinerary agents")
    print()
    print(f"  Server: http://127.0.0.1:8000")
    print(f"  Docs: http://127.0.0.1:8000/docs")
    print("=" * 80)
    
    if not ENGINE_ID:
        print()
        print("⚠️  WARNING: VERTEX_AGENT_RESOURCE_ID not set in .env")
        print("   Deploy first: python deployment/deploy_hackathon.py")
        print()
    
    uvicorn.run(app, host="127.0.0.1", port=8000)
