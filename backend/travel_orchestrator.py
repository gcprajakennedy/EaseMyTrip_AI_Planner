"""
Travel Planning Orchestrator
Intelligent middleware that talks to Vertex AI agent, collects all responses,
processes them, and returns formatted data to frontend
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
import asyncio

import vertexai
from vertexai import agent_engines
from google.adk.sessions import VertexAiSessionService
import google.auth

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# FastAPI app
app = FastAPI(title="Travel Planning Orchestrator")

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

# Set up credentials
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

# Connect to agent
remote_agent = None
session_service = None

if RESOURCE_ID:
    try:
        remote_agent = agent_engines.get(RESOURCE_ID)
        session_service = VertexAiSessionService()
        logger.info(f"✅ Connected to Vertex AI Agent: {RESOURCE_ID}")
    except Exception as e:
        logger.error(f"❌ Failed to connect: {e}")


class TripRequest(BaseModel):
    """Trip planning request from frontend"""
    origin: str
    destination: str
    start_date: str
    end_date: str
    travelers: int
    budget: str
    preferences: Optional[str] = None


class TripResponse(BaseModel):
    """Structured response to frontend"""
    success: bool
    message: str
    flights: Optional[List[Dict[str, Any]]] = None
    hotels: Optional[List[Dict[str, Any]]] = None
    itinerary: Optional[Dict[str, Any]] = None
    raw_response: Optional[str] = None


class TravelOrchestrator:
    """
    Intelligent orchestrator that:
    1. Takes structured trip request
    2. Converts to natural language prompt
    3. Calls Vertex AI agent and waits for ALL responses
    4. Processes and structures the data
    5. Returns clean data to frontend
    """
    
    def __init__(self, agent, session_service):
        self.agent = agent
        self.session_service = session_service
    
    def create_prompt(self, request: TripRequest) -> str:
        """Convert structured request to natural language prompt"""
        prompt = f"""Plan a complete trip with the following details:

Origin: {request.origin}
Destination: {request.destination}
Travel Dates: {request.start_date} to {request.end_date}
Number of Travelers: {request.travelers}
Budget Category: {request.budget}
"""
        if request.preferences:
            prompt += f"Preferences: {request.preferences}\n"
        
        prompt += """
Please provide:
1. Available flight options with prices, times, and airlines
2. Hotel recommendations with prices, ratings, and amenities
3. A suggested day-by-day itinerary

Return structured data for flights and hotels that can be used for booking.
"""
        return prompt
    
    async def orchestrate_trip_planning(self, request: TripRequest) -> TripResponse:
        """
        Main orchestration method:
        - Creates session
        - Sends query to agent
        - Collects ALL responses
        - Processes and structures data
        - Returns formatted response
        """
        try:
            logger.info(f"🎯 Orchestrating trip: {request.origin} → {request.destination}")
            
            # Step 1: Create prompt
            prompt = self.create_prompt(request)
            logger.info(f"📝 Prompt created ({len(prompt)} chars)")
            
            # Step 2: Generate session ID (skip session service to avoid auth issues)
            import uuid
            user_id = f"user_{uuid.uuid4().hex[:8]}"
            session_id = str(uuid.uuid4())
            logger.info(f"📝 Using user: {user_id}, session: {session_id}")
            
            # Step 3: Query agent and collect ALL events
            logger.info("📤 Querying Vertex AI agent...")
            
            all_text = []
            all_state = {}
            event_count = 0
            
            # Use stream_query to get all responses
            for event in self.agent.stream_query(
                user_id=user_id,
                session_id=session_id,
                message=prompt
            ):
                event_count += 1
                
                if event_count <= 3:
                    logger.info(f"📦 Event {event_count}: {type(event)}")
                
                if isinstance(event, dict):
                    # Collect state updates
                    if 'actions' in event and 'state_delta' in event['actions']:
                        state_delta = event['actions']['state_delta']
                        all_state.update(state_delta)
                        logger.info(f"📊 State update: {list(state_delta.keys())}")
                    
                    # Collect text
                    if 'content' in event and 'parts' in event['content']:
                        for part in event['content']['parts']:
                            if isinstance(part, dict) and 'text' in part:
                                all_text.append(part['text'])
            
            logger.info(f"✅ Received {event_count} events")
            logger.info(f"📊 Final state keys: {list(all_state.keys())}")
            
            # Step 4: Process and structure the data
            response_text = "\n".join(all_text) if all_text else "Agent processing complete"
            
            # Extract flights
            flights = self._extract_flights(all_state, response_text)
            logger.info(f"✈️  Extracted {len(flights) if flights else 0} flights")
            
            # Extract hotels
            hotels = self._extract_hotels(all_state, response_text)
            logger.info(f"🏨 Extracted {len(hotels) if hotels else 0} hotels")
            
            # Extract itinerary
            itinerary = self._extract_itinerary(all_state, response_text)
            logger.info(f"📅 Itinerary: {'Yes' if itinerary else 'No'}")
            
            # Step 5: Return structured response
            if flights or hotels:
                return TripResponse(
                    success=True,
                    message="Trip plan generated successfully",
                    flights=flights,
                    hotels=hotels,
                    itinerary=itinerary,
                    raw_response=response_text
                )
            else:
                # No structured data, but we have text response
                return TripResponse(
                    success=True,
                    message="Agent responded but no structured data available",
                    flights=None,
                    hotels=None,
                    itinerary=None,
                    raw_response=response_text
                )
        
        except Exception as e:
            logger.error(f"❌ Orchestration error: {e}")
            logger.exception(e)
            return TripResponse(
                success=False,
                message=f"Error: {str(e)}",
                flights=None,
                hotels=None,
                itinerary=None
            )
    
    def _extract_flights(self, state: dict, text: str) -> Optional[List[Dict]]:
        """Extract flight data from state or parse from text"""
        # Try state first
        if 'flight' in state and isinstance(state['flight'], dict):
            flights = state['flight'].get('flights', [])
            if flights:
                return flights
        
        # TODO: Parse from text if needed
        return None
    
    def _extract_hotels(self, state: dict, text: str) -> Optional[List[Dict]]:
        """Extract hotel data from state or parse from text"""
        # Try state first
        if 'hotel' in state and isinstance(state['hotel'], dict):
            hotels = state['hotel'].get('hotels', [])
            if hotels:
                return hotels
        
        # TODO: Parse from text if needed
        return None
    
    def _extract_itinerary(self, state: dict, text: str) -> Optional[Dict]:
        """Extract itinerary from state or parse from text"""
        # Try state first
        if 'itinerary' in state:
            return state['itinerary']
        
        # TODO: Parse from text if needed
        return None


# Global orchestrator instance
orchestrator = None
if remote_agent and session_service:
    orchestrator = TravelOrchestrator(remote_agent, session_service)


@app.get("/")
async def root():
    return {
        "status": "healthy",
        "orchestrator_ready": orchestrator is not None,
        "agent": RESOURCE_ID
    }


@app.post("/api/v1/reasoning/query")
async def plan_trip(data: dict):
    """
    Main endpoint: Receives trip request (old or new format),
    orchestrates agent calls, returns structured data
    """
    if not orchestrator:
        raise HTTPException(status_code=503, detail="Orchestrator not available")
    
    # Check if it's the old prompt format or new structured format
    if 'prompt' in data:
        # Old format - parse the prompt
        prompt = data.get('prompt', '')
        logger.info(f"📝 Legacy format: {prompt[:100]}...")
        
        try:
            # Parse the old prompt format
            lines = prompt.split('\n')
            trip_data = {
                'origin': 'Unknown',
                'destination': 'Unknown',
                'start_date': '2025-01-01',
                'end_date': '2025-01-07',
                'travelers': 2,
                'budget': 'Mid-Range'
            }
            
            for line in lines:
                if '- From:' in line or 'From:' in line:
                    trip_data['origin'] = line.split('From:')[1].strip().split()[0]
                elif '- To:' in line or 'To:' in line:
                    trip_data['destination'] = line.split('To:')[1].strip().split()[0]
                elif '- Start Date:' in line or 'Start Date:' in line:
                    trip_data['start_date'] = line.split('Start Date:')[1].strip().split()[0]
                elif '- End Date:' in line or 'End Date:' in line:
                    trip_data['end_date'] = line.split('End Date:')[1].strip().split()[0]
                elif '- Travelers:' in line or 'Travelers:' in line:
                    try:
                        trip_data['travelers'] = int(line.split('Travelers:')[1].strip().split()[0])
                    except:
                        pass
                elif '- Budget:' in line or 'Budget:' in line:
                    trip_data['budget'] = line.split('Budget:')[1].strip()
            
            request = TripRequest(**trip_data)
            logger.info(f"📍 Parsed: {request.origin} → {request.destination}")
            
        except Exception as e:
            logger.error(f"❌ Parse error: {e}")
            # Fallback - still try with defaults
            request = TripRequest(
                origin="Delhi",
                destination="Mumbai",
                start_date="2025-11-20",
                end_date="2025-11-25",
                travelers=2,
                budget="Mid-Range"
            )
    else:
        # New structured format
        request = TripRequest(**data)
        logger.info(f"📍 Structured request: {request.origin} → {request.destination}")
    
    # Run orchestration
    response = await orchestrator.orchestrate_trip_planning(request)
    
    # Return in format frontend expects
    return {
        "response": response.message if response.success else f"Error: {response.message}",
        "session_id": "default",
        "flights": response.flights,
        "hotels": response.hotels,
        "itinerary": response.itinerary
    }


@app.post("/api/v1/reasoning/query/legacy")
async def query_legacy(data: dict):
    """
    Legacy endpoint for existing frontend
    Converts old prompt format to structured request
    """
    if not orchestrator:
        raise HTTPException(status_code=503, detail="Orchestrator not available")
    
    prompt = data.get('prompt', '')
    logger.info(f"📝 Legacy query: {prompt[:100]}...")
    
    # Parse the old prompt format
    # "I need help planning a complete trip:\n\nTrip Details:\n- From: X\n- To: Y..."
    try:
        lines = prompt.split('\n')
        trip_data = {}
        
        for line in lines:
            if '- From:' in line:
                trip_data['origin'] = line.split('From:')[1].strip()
            elif '- To:' in line:
                trip_data['destination'] = line.split('To:')[1].strip()
            elif '- Start Date:' in line:
                trip_data['start_date'] = line.split('Start Date:')[1].strip()
            elif '- End Date:' in line:
                trip_data['end_date'] = line.split('End Date:')[1].strip()
            elif '- Travelers:' in line:
                trip_data['travelers'] = int(line.split('Travelers:')[1].strip())
            elif '- Budget:' in line:
                trip_data['budget'] = line.split('Budget:')[1].strip()
        
        # Create structured request
        request = TripRequest(**trip_data)
        
        # Run orchestration
        response = await orchestrator.orchestrate_trip_planning(request)
        
        # Convert to legacy format
        return {
            "response": response.message if response.success else response.message,
            "session_id": "default",
            "flights": response.flights,
            "hotels": response.hotels,
            "itinerary": response.itinerary
        }
    
    except Exception as e:
        logger.error(f"❌ Legacy conversion error: {e}")
        raise HTTPException(status_code=400, detail=f"Failed to parse request: {e}")


if __name__ == "__main__":
    import uvicorn
    print("=" * 80)
    print("  🎯 TRAVEL PLANNING ORCHESTRATOR")
    print("=" * 80)
    print(f"  Project: {PROJECT_ID}")
    print(f"  Agent: {RESOURCE_ID}")
    print(f"  Server: http://127.0.0.1:8000")
    print("=" * 80)
    uvicorn.run(app, host="127.0.0.1", port=8000)
