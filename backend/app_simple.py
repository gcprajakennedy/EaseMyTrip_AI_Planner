"""
Simple FastAPI proxy to Vertex AI Agent Engine
Based on ADK fullstack tutorial patterns
"""
from dotenv import load_dotenv
load_dotenv()

import os
import logging
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Optional
import json

import vertexai
from vertexai import agent_engines
import google.auth

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Create FastAPI app
app = FastAPI(title="AI Travel Planner - ADK Proxy")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Vertex AI
PROJECT_ID = os.getenv("GCP_PROJECT_ID", "integral-accord-472414-t0")
LOCATION = os.getenv("GCP_LOCATION", "us-central1")
RESOURCE_ID = os.getenv("VERTEX_AGENT_RESOURCE_ID")

# Set credentials
creds_path = os.path.expanduser("~\\AppData\\Roaming\\gcloud\\application_default_credentials.json")
if os.path.exists(creds_path):
    os.environ["GOOGLE_APPLICATION_CREDENTIALS"] = creds_path

credentials, _ = google.auth.default()

vertexai.init(
    project=PROJECT_ID,
    location=LOCATION,
    credentials=credentials
)

# Connect to deployed agent
if not RESOURCE_ID:
    logger.error("❌ VERTEX_AGENT_RESOURCE_ID not set")
    remote_agent = None
else:
    try:
        remote_agent = agent_engines.get(RESOURCE_ID)
        logger.info(f"✅ Connected to agent: {RESOURCE_ID}")
    except Exception as e:
        logger.error(f"❌ Failed to connect to agent: {e}")
        remote_agent = None


class QueryRequest(BaseModel):
    prompt: str
    session_id: Optional[str] = None


class QueryResponse(BaseModel):
    response: str
    session_id: str
    flights: Optional[list] = None
    hotels: Optional[list] = None
    itinerary: Optional[list] = None


@app.get("/")
async def root():
    return {
        "status": "healthy",
        "agent_connected": remote_agent is not None,
        "resource_id": RESOURCE_ID
    }


@app.post("/api/v1/reasoning/query")
async def query_agent(request: QueryRequest):
    """
    Query the deployed Vertex AI agent
    Streams response and extracts structured data
    """
    if not remote_agent:
        raise HTTPException(status_code=503, detail="Agent not available")
    
    try:
        logger.info(f"📝 Query: {request.prompt[:100]}...")
        
        # Generate session ID if not provided
        import uuid
        session_id = request.session_id or str(uuid.uuid4())
        
        # Stream query to agent
        text_parts = []
        state_data = {}
        event_count = 0
        
        for event in remote_agent.stream_query(
            user_id="web_user",
            session_id=session_id,
            message=request.prompt
        ):
            event_count += 1
            
            # Log first few events to debug structure
            if event_count <= 2:
                logger.info(f"🔍 Event {event_count} type: {type(event)}")
                if isinstance(event, dict):
                    logger.info(f"🔍 Event {event_count} keys: {list(event.keys())}")
            
            # Log event structure
            if isinstance(event, dict):
                # Extract state
                if 'actions' in event and 'state_delta' in event['actions']:
                    state_delta = event['actions']['state_delta']
                    state_data.update(state_delta)
                    logger.info(f"📊 State delta keys: {list(state_delta.keys())}")
                
                # Extract text
                if 'content' in event and 'parts' in event['content']:
                    for part in event['content']['parts']:
                        if isinstance(part, dict) and 'text' in part:
                            text_parts.append(part['text'])
        
        logger.info(f"📊 Total events: {event_count}")
        
        response_text = "\n".join(text_parts) if text_parts else "Agent response received"
        logger.info(f"📄 Response text: '{response_text}'")
        logger.info(f"📊 State data keys: {list(state_data.keys())}")
        
        # Extract structured data from state
        flights = None
        hotels = None
        itinerary = None
        
        if 'flight' in state_data and isinstance(state_data['flight'], dict):
            flights = state_data['flight'].get('flights', [])
            logger.info(f"✈️  Flights: {len(flights)}")
        
        if 'hotel' in state_data and isinstance(state_data['hotel'], dict):
            hotels = state_data['hotel'].get('hotels', [])
            logger.info(f"🏨 Hotels: {len(hotels)}")
        
        if 'itinerary' in state_data:
            itinerary = state_data.get('itinerary')
            logger.info(f"📅 Itinerary: Yes")
        
        logger.info(f"✅ Response: {len(response_text)} chars")
        
        return QueryResponse(
            response=response_text,
            session_id=session_id,
            flights=flights,
            hotels=hotels,
            itinerary=itinerary
        )
    
    except Exception as e:
        logger.error(f"❌ Query error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/v1/reasoning/stream")
async def stream_query(prompt: str, session_id: Optional[str] = None):
    """
    Server-Sent Events streaming endpoint
    For real-time updates (optional advanced feature)
    """
    if not remote_agent:
        raise HTTPException(status_code=503, detail="Agent not available")
    
    import uuid
    session_id = session_id or str(uuid.uuid4())
    
    async def event_generator():
        try:
            for event in remote_agent.stream_query(
                user_id="web_user",
                session_id=session_id,
                message=prompt
            ):
                if isinstance(event, dict):
                    # Send event as SSE
                    yield f"data: {json.dumps(event)}\n\n"
        except Exception as e:
            logger.error(f"Stream error: {e}")
            yield f"data: {json.dumps({'error': str(e)})}\n\n"
    
    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream"
    )


if __name__ == "__main__":
    import uvicorn
    print("=" * 80)
    print("  VERTEX AI AGENT PROXY SERVER")
    print("=" * 80)
    print(f"  Project: {PROJECT_ID}")
    print(f"  Agent: {RESOURCE_ID}")
    print(f"  Server: http://127.0.0.1:8000")
    print(f"  Docs: http://127.0.0.1:8000/docs")
    print("=" * 80)
    uvicorn.run(app, host="127.0.0.1", port=8000)
