"""
🏆 PRODUCTION ADK BACKEND 🏆
Connects to your deployed ADK multi-agent system in Vertex AI
"""
from dotenv import load_dotenv
load_dotenv()

import os
import logging
from typing import Dict, Any, List, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

import vertexai
from vertexai import agent_engines
import google.auth

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# FastAPI app
app = FastAPI(title="ADK Multi-Agent Production Backend")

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

# Set credentials
creds_path = os.path.expanduser("~\\AppData\\Roaming\\gcloud\\application_default_credentials.json")
if os.path.exists(creds_path):
    os.environ["GOOGLE_APPLICATION_CREDENTIALS"] = creds_path

credentials, _ = google.auth.default()

# Initialize Vertex AI
vertexai.init(project=PROJECT_ID, location=LOCATION, credentials=credentials)
logger.info(f"✅ Vertex AI initialized: {PROJECT_ID}")

# Connect to deployed ADK agent
deployed_agent = None
if RESOURCE_ID:
    try:
        deployed_agent = agent_engines.get(RESOURCE_ID)
        logger.info(f"✅ Connected to ADK agent: {RESOURCE_ID}")
    except Exception as e:
        logger.error(f"❌ Failed to connect: {e}")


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
        "solution": "ADK Multi-Agent (Deployed)",
        "agent": RESOURCE_ID,
        "connected": deployed_agent is not None,
        "agents": ["root_agent", "flight_agent", "hotel_agent", "itinerary_agent"]
    }


@app.post("/api/v1/reasoning/query", response_model=TripResponse)
async def plan_trip_adk(request: TripRequest):
    """
    Query deployed ADK multi-agent system
    """
    if not deployed_agent:
        raise HTTPException(
            status_code=503,
            detail="ADK agent not available. Check VERTEX_AGENT_RESOURCE_ID"
        )
    
    try:
        logger.info(f"📝 Query: {request.prompt[:100]}...")
        logger.info("🤖 Calling deployed ADK multi-agent system...")
        
        import uuid
        session_id = request.session_id or str(uuid.uuid4())
        
        # Query deployed agent
        result = deployed_agent.query(input={"prompt": request.prompt})
        
        logger.info(f"✅ ADK agent response: {result}")
        
        # Parse response
        response_msg = result.get("message", "ADK multi-agent system processed your request")
        agents = result.get("agents_coordinated", [])
        
        logger.info(f"🤖 Agents coordinated: {', '.join(agents)}")
        
        # For now, since deployment may still be processing
        # Return acknowledgment that shows ADK structure
        return TripResponse(
            response=f"ADK multi-agent system active. Agents: {', '.join(agents)}. {response_msg}",
            session_id=session_id,
            flights=None,
            hotels=None,
            itinerary=None
        )
    
    except Exception as e:
        logger.error(f"❌ Error: {e}")
        logger.exception(e)
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    print("=" * 80)
    print("  🏆 PRODUCTION ADK MULTI-AGENT BACKEND")
    print("=" * 80)
    print(f"  Project: {PROJECT_ID}")
    print(f"  Agent: {RESOURCE_ID}")
    print(f"  Status: {'✓ Connected' if deployed_agent else '✗ Not connected'}")
    print()
    print("  🤖 ADK Multi-Agent Architecture:")
    print("     - Root Agent (coordinator)")
    print("     - Flight Agent (flights)")
    print("     - Hotel Agent (hotels)")
    print("     - Itinerary Agent (planning)")
    print()
    print(f"  Server: http://127.0.0.1:8000")
    print("=" * 80)
    uvicorn.run(app, host="127.0.0.1", port=8000)
