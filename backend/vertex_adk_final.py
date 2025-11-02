"""
Final working backend using agent_engines SDK directly
This is the most reliable way to call deployed ADK agents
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
app = FastAPI(title="Vertex AI ADK - Final Working Backend")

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
vertexai.init(
    project=PROJECT_ID,
    location=LOCATION,
    credentials=credentials
)

logger.info(f"✅ Vertex AI initialized")

# Connect to deployed agent
remote_agent = None
if RESOURCE_ID:
    try:
        remote_agent = agent_engines.get(RESOURCE_ID)
        logger.info(f"✅ Connected to Agent Engine: {RESOURCE_ID}")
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
        "agent_connected": remote_agent is not None,
        "resource_id": RESOURCE_ID,
        "method": "agent_engines SDK"
    }


@app.post("/api/v1/reasoning/query", response_model=TripResponse)
async def plan_trip(request: TripRequest):
    """
    Query deployed ADK agent using SDK methods
    """
    if not remote_agent:
        raise HTTPException(
            status_code=503,
            detail="Agent not connected. Check VERTEX_AGENT_RESOURCE_ID in .env"
        )
    
    try:
        logger.info(f"📝 Query: {request.prompt[:100]}...")
        
        import uuid
        session_id = request.session_id or str(uuid.uuid4())
        
        logger.info(f"📤 Calling agent with SDK...")
        
        # Try different methods based on what's available
        all_text = []
        all_state = {}
        
        # Method 1: Use stream_query with async handling
        try:
            event_count = 0
            for event in remote_agent.stream_query(
                user_id="web_user",
                session_id=session_id,
                message=request.prompt
            ):
                event_count += 1
                
                if isinstance(event, dict):
                    # Extract text
                    if 'content' in event and 'parts' in event['content']:
                        for part in event['content']['parts']:
                            if 'text' in part:
                                all_text.append(part['text'])
                    
                    # Extract state
                    if 'actions' in event and 'state_delta' in event['actions']:
                        all_state.update(event['actions']['state_delta'])
            
            logger.info(f"✅ Received {event_count} events")
            
        except Exception as stream_error:
            logger.warning(f"stream_query failed: {stream_error}")
            
            # Method 2: Try streaming_agent_run_with_events
            if hasattr(remote_agent, 'streaming_agent_run_with_events'):
                logger.info("Trying streaming_agent_run_with_events...")
                try:
                    for event in remote_agent.streaming_agent_run_with_events(
                        input_data={"prompt": request.prompt}
                    ):
                        if isinstance(event, dict):
                            if 'content' in event:
                                all_text.append(str(event['content']))
                            all_state.update(event)
                except Exception as e2:
                    logger.error(f"streaming_agent_run_with_events failed: {e2}")
                    raise
        
        response_text = "\n".join(all_text) if all_text else "Agent response received"
        
        logger.info(f"📊 Response: {len(response_text)} chars")
        logger.info(f"📊 State keys: {list(all_state.keys())}")
        
        # Extract structured data
        flights = None
        hotels = None
        itinerary = None
        
        if 'flight' in all_state and isinstance(all_state['flight'], dict):
            flights = all_state['flight'].get('flights', [])
            logger.info(f"✈️  Flights: {len(flights)}")
        
        if 'hotel' in all_state and isinstance(all_state['hotel'], dict):
            hotels = all_state['hotel'].get('hotels', [])
            logger.info(f"🏨 Hotels: {len(hotels)}")
        
        if 'itinerary' in all_state:
            itinerary = all_state.get('itinerary')
            logger.info(f"📅 Itinerary: Yes")
        
        return TripResponse(
            response=response_text,
            session_id=session_id,
            flights=flights,
            hotels=hotels,
            itinerary=itinerary
        )
    
    except Exception as e:
        logger.error(f"❌ Error: {e}")
        logger.exception(e)
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    print("=" * 80)
    print("  🎯 VERTEX AI ADK - FINAL BACKEND")
    print("=" * 80)
    print(f"  Project: {PROJECT_ID}")
    print(f"  Resource: {RESOURCE_ID}")
    print(f"  Status: {'✓ Connected' if remote_agent else '✗ Not connected'}")
    print(f"  Method: agent_engines SDK")
    print(f"  Server: http://127.0.0.1:8000")
    print("=" * 80)
    uvicorn.run(app, host="127.0.0.1", port=8000)
