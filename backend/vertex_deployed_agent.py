"""
FINAL SOLUTION: Use Deployed Vertex AI Agent
Connects to your deployed reasoning engine in GCP
Real-time multi-agent data from Vertex AI
"""
from dotenv import load_dotenv
load_dotenv()

import os
import logging
import json
import asyncio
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
app = FastAPI(title="Vertex AI Deployed Agent")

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

logger.info(f"✅ Vertex AI initialized: {PROJECT_ID}")

# Connect to deployed agent
deployed_agent = None
if RESOURCE_ID:
    try:
        deployed_agent = agent_engines.get(RESOURCE_ID)
        logger.info(f"✅ Connected to deployed agent: {RESOURCE_ID}")
    except Exception as e:
        logger.error(f"❌ Failed to connect to agent: {e}")


class TripRequest(BaseModel):
    prompt: str
    session_id: Optional[str] = None


class TripResponse(BaseModel):
    response: str
    session_id: str = "default"
    flights: Optional[List[Dict[str, Any]]] = None
    hotels: Optional[List[Dict[str, Any]]] = None
    itinerary: Optional[List[Dict[str, Any]]] = None


def extract_json_from_response(text: str) -> Dict[str, Any]:
    """Extract JSON data from agent response"""
    try:
        # Try to parse as JSON directly
        if text.strip().startswith('{') or text.strip().startswith('['):
            return json.loads(text)
        
        # Look for JSON in markdown code blocks
        if '```json' in text:
            json_str = text.split('```json')[1].split('```')[0].strip()
            return json.loads(json_str)
        
        if '```' in text:
            json_str = text.split('```')[1].split('```')[0].strip()
            return json.loads(json_str)
        
        # Try to find JSON object in text
        import re
        json_match = re.search(r'\{.*\}', text, re.DOTALL)
        if json_match:
            return json.loads(json_match.group())
        
        return {}
    except Exception as e:
        logger.error(f"Failed to extract JSON: {e}")
        return {}


async def query_deployed_agent(prompt: str, session_id: str) -> Dict[str, Any]:
    """Query the deployed Vertex AI agent"""
    if not deployed_agent:
        raise Exception("Deployed agent not connected")
    
    try:
        logger.info("📤 Querying deployed Vertex AI agent...")
        
        # Use async_stream_query for deployed agents
        all_text = []
        all_state = {}
        event_count = 0
        
        # Try async streaming
        try:
            async for event in deployed_agent.async_stream_query(
                user_id="web_user",
                session_id=session_id,
                message=prompt
            ):
                event_count += 1
                logger.info(f"📦 Event {event_count}: {type(event)}")
                
                if isinstance(event, dict):
                    # Extract text content
                    if 'content' in event:
                        if isinstance(event['content'], str):
                            all_text.append(event['content'])
                        elif isinstance(event['content'], dict) and 'parts' in event['content']:
                            for part in event['content']['parts']:
                                if 'text' in part:
                                    all_text.append(part['text'])
                    
                    # Extract state updates
                    if 'state' in event:
                        all_state.update(event['state'])
                    if 'actions' in event and 'state_delta' in event['actions']:
                        all_state.update(event['actions']['state_delta'])
                
                elif isinstance(event, str):
                    all_text.append(event)
        
        except Exception as async_error:
            logger.warning(f"Async streaming failed: {async_error}, trying sync...")
            
            # Fallback to sync streaming
            for event in deployed_agent.stream_query(
                user_id="web_user",
                session_id=session_id,
                message=prompt
            ):
                event_count += 1
                logger.info(f"📦 Event {event_count}: {type(event)}")
                
                if isinstance(event, dict):
                    if 'content' in event:
                        if isinstance(event['content'], str):
                            all_text.append(event['content'])
                        elif isinstance(event['content'], dict) and 'parts' in event['content']:
                            for part in event['content']['parts']:
                                if 'text' in part:
                                    all_text.append(part['text'])
                    
                    if 'state' in event:
                        all_state.update(event['state'])
                    if 'actions' in event and 'state_delta' in event['actions']:
                        all_state.update(event['actions']['state_delta'])
                
                elif isinstance(event, str):
                    all_text.append(event)
        
        logger.info(f"✅ Received {event_count} events from agent")
        
        # Combine all text
        response_text = "\n".join(all_text) if all_text else "Agent processed your request"
        
        logger.info(f"📄 Response text length: {len(response_text)}")
        logger.info(f"📊 State keys: {list(all_state.keys())}")
        
        # Try to extract structured data from response
        result = extract_json_from_response(response_text)
        
        # Also check state for structured data
        if 'flights' in all_state:
            result['flights'] = all_state['flights']
        if 'hotels' in all_state:
            result['hotels'] = all_state['hotels']
        if 'itinerary' in all_state:
            result['itinerary'] = all_state['itinerary']
        
        # If no structured data, try to parse the text
        if not result or (not result.get('flights') and not result.get('hotels')):
            logger.info("ℹ️  Parsing text response for structured data")
            result = parse_agent_text_response(response_text)
        
        result['response_text'] = response_text[:500]  # First 500 chars for summary
        result['event_count'] = event_count
        
        return result
    
    except Exception as e:
        logger.error(f"❌ Agent query error: {e}")
        logger.exception(e)
        raise


def parse_agent_text_response(text: str) -> Dict[str, Any]:
    """Parse text response to extract travel data"""
    # This is a fallback parser if agent returns text instead of structured JSON
    result = {
        'flights': [],
        'hotels': [],
        'itinerary': []
    }
    
    # Try to find flight information
    if 'flight' in text.lower() or 'airline' in text.lower():
        # Agent mentioned flights but didn't structure them
        # For now, return empty - agent should be returning structured data
        pass
    
    return result


@app.get("/")
async def root():
    return {
        "status": "healthy",
        "solution": "Deployed Vertex AI Agent",
        "agent": RESOURCE_ID,
        "connected": deployed_agent is not None,
        "type": "Multi-agent reasoning engine"
    }


@app.post("/api/v1/reasoning/query", response_model=TripResponse)
async def plan_trip_deployed(request: TripRequest):
    """
    Query deployed Vertex AI multi-agent system
    Returns real-time data from deployed reasoning engine
    """
    if not deployed_agent:
        raise HTTPException(
            status_code=503,
            detail="Deployed agent not available. Check VERTEX_AGENT_RESOURCE_ID in .env"
        )
    
    try:
        logger.info(f"📝 Request: {request.prompt[:100]}...")
        
        # Generate session ID
        import uuid
        session_id = request.session_id or str(uuid.uuid4())
        
        # Query deployed agent
        result = await query_deployed_agent(request.prompt, session_id)
        
        # Extract data
        flights = result.get('flights', [])
        hotels = result.get('hotels', [])
        itinerary = result.get('itinerary', [])
        response_text = result.get('response_text', 'Agent processed your request')
        event_count = result.get('event_count', 0)
        
        logger.info(f"✈️  Flights: {len(flights)}")
        logger.info(f"🏨 Hotels: {len(hotels)}")
        logger.info(f"📅 Itinerary: {len(itinerary)} days")
        
        # Build response message
        if flights or hotels or itinerary:
            response_msg = f"Vertex AI agent generated {len(flights)} flights, {len(hotels)} hotels, and {len(itinerary)}-day itinerary. ({event_count} agent events)"
        else:
            response_msg = f"Vertex AI agent processed request. ({event_count} events received)"
            if event_count == 0:
                response_msg += " Note: Agent may need reconfiguration to return structured data."
        
        return TripResponse(
            response=response_msg,
            session_id=session_id,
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
    print("  🚀 VERTEX AI DEPLOYED AGENT CLIENT")
    print("=" * 80)
    print(f"  Project: {PROJECT_ID}")
    print(f"  Location: {LOCATION}")
    print(f"  Agent: {RESOURCE_ID}")
    print(f"  Status: {'✓ Connected' if deployed_agent else '✗ Not connected'}")
    print()
    print("  🤖 Using deployed multi-agent reasoning engine in GCP")
    print("  📡 Real-time data from Vertex AI")
    print()
    print(f"  Server: http://127.0.0.1:8000")
    print(f"  Docs: http://127.0.0.1:8000/docs")
    print("=" * 80)
    uvicorn.run(app, host="127.0.0.1", port=8000)
