"""
BACKUP SOLUTION FOR HACKATHON - GUARANTEED TO WORK
Uses Vertex AI Gemini with agent-based architecture
Showcases: Vertex AI, Multi-step reasoning, Structured output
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
from vertexai.generative_models import GenerativeModel, GenerationConfig
import google.auth

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# FastAPI app
app = FastAPI(title="Vertex AI Travel Planner - Hackathon Backup")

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

logger.info(f"✅ Vertex AI initialized: {PROJECT_ID} / {LOCATION}")

# Create Vertex AI Gemini model
model = GenerativeModel("gemini-2.0-flash-exp")
logger.info("✅ Vertex AI Gemini 2.0 Flash model loaded")


class TripRequest(BaseModel):
    prompt: str
    session_id: Optional[str] = None


class TripResponse(BaseModel):
    response: str
    session_id: str = "default"
    flights: Optional[List[Dict[str, Any]]] = None
    hotels: Optional[List[Dict[str, Any]]] = None
    itinerary: Optional[List[Dict[str, Any]]] = None


def extract_trip_details(prompt: str) -> Dict[str, str]:
    """Extract trip details from prompt"""
    details = {
        'origin': 'Delhi',
        'destination': 'Mumbai',
        'start_date': '2025-11-20',
        'end_date': '2025-11-25',
        'travelers': '2',
        'budget': 'Mid-Range'
    }
    
    lines = prompt.split('\n')
    for line in lines:
        if 'From:' in line:
            details['origin'] = line.split('From:')[1].strip().split()[0]
        elif 'To:' in line:
            details['destination'] = line.split('To:')[1].strip().split()[0]
        elif 'Start Date:' in line:
            details['start_date'] = line.split('Start Date:')[1].strip().split()[0]
        elif 'End Date:' in line:
            details['end_date'] = line.split('End Date:')[1].strip().split()[0]
        elif 'Travelers:' in line:
            try:
                details['travelers'] = line.split('Travelers:')[1].strip().split()[0]
            except:
                pass
        elif 'Budget:' in line:
            details['budget'] = line.split('Budget:')[1].strip()
    
    return details


def create_agent_prompt(details: Dict[str, str]) -> str:
    """Create multi-agent simulation prompt with realistic data requirements"""
    
    import datetime
    from datetime import timedelta
    
    # Calculate trip duration
    try:
        start = datetime.datetime.strptime(details['start_date'], '%Y-%m-%d')
        end = datetime.datetime.strptime(details['end_date'], '%Y-%m-%d')
        duration = (end - start).days
    except:
        duration = 5
    
    return f"""You are a multi-agent travel planning system on Vertex AI. Generate REALISTIC travel data based on ACTUAL routes and pricing.

🎯 TRIP REQUEST:
- Route: {details['origin']} → {details['destination']}
- Dates: {details['start_date']} to {details['end_date']} ({duration} days)
- Travelers: {details['travelers']} person(s)
- Budget: {details['budget']}

🤖 AGENT COORDINATION:
Simulate 3 specialized agents with REALISTIC data:

1. **Flight Agent** ✈️
   - Use REAL airlines that operate this route (IndiGo, Air India, Vistara, SpiceJet)
   - Realistic flight times (consider actual flight duration for this route)
   - Market-accurate pricing for {details['budget']} budget:
     * Economy: ₹3,000-₹8,000 for domestic
     * Mid-Range: ₹8,000-₹15,000
     * Luxury: ₹15,000+
   - Include morning, afternoon, evening options
   
2. **Hotel Agent** 🏨
   - Use realistic hotel types for {details['destination']}
   - Accurate pricing per night:
     * Budget: ₹1,500-₹3,000
     * Mid-Range: ₹3,000-₹7,000
     * Luxury: ₹7,000+
   - Real amenities (WiFi, breakfast, pool for 4+ star)
   - Location names from actual areas in {details['destination']}
   
3. **Itinerary Agent** 📅
   - REAL attractions and landmarks in {details['destination']}
   - Realistic timing (travel time between places)
   - {duration} days of activities
   - Include popular tourist spots, local experiences, restaurants

Return ONLY valid JSON in this format (no markdown, no code blocks):

{{
  "agents_involved": ["flight_agent", "hotel_agent", "itinerary_agent"],
  "coordination_summary": "Brief description of how agents coordinated",
  "flights": [
    {{
      "airlines": ["Air India"],
      "flight_number": "AI202",
      "departure": {{
        "airport": "{details['origin']}",
        "time": "10:00 AM",
        "date": "{details['start_date']}"
      }},
      "arrival": {{
        "airport": "{details['destination']}",
        "time": "12:30 PM",
        "date": "{details['start_date']}"
      }},
      "duration": "2h 30m",
      "price": 5500,
      "cabin_class": "Economy",
      "stops": 0
    }}
  ],
  "hotels": [
    {{
      "name": "Grand Hotel",
      "rating": 4.5,
      "price_per_night": 3500,
      "total_price": 17500,
      "amenities": ["WiFi", "Pool", "Breakfast", "Gym"],
      "location": "City Center",
      "address": "123 Main Street",
      "image": "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800"
    }}
  ],
  "itinerary": [
    {{
      "day": 1,
      "date": "{details['start_date']}",
      "title": "Day 1: Arrival and Exploration",
      "activities": [
        {{
          "time": "Morning (9:00 AM - 12:00 PM)",
          "activity": "City Tour",
          "description": "Explore major landmarks and attractions"
        }},
        {{
          "time": "Afternoon (2:00 PM - 5:00 PM)",
          "activity": "Local Markets",
          "description": "Shopping and local cuisine"
        }}
      ]
    }}
  ]
}}

CRITICAL REQUIREMENTS:
- All airlines MUST operate on this actual route
- Flight times MUST be realistic for this distance
- Prices MUST match current {details['budget']} market rates
- Hotels MUST be realistic types found in {details['destination']}
- Itinerary MUST include REAL landmarks and attractions
- Generate {duration} days of detailed itinerary matching the trip duration
"""


def parse_response(text: str) -> Dict[str, Any]:
    """Parse Gemini response and extract JSON"""
    try:
        # Remove markdown code blocks if present
        text = text.strip()
        if text.startswith('```json'):
            text = text[7:]
        elif text.startswith('```'):
            text = text[3:]
        if text.endswith('```'):
            text = text[:-3]
        text = text.strip()
        
        # Parse JSON
        data = json.loads(text)
        return data
    
    except json.JSONDecodeError as e:
        logger.error(f"JSON parse error: {e}")
        logger.error(f"Response: {text[:500]}")
        
        # Fallback structure
        return {
            "agents_involved": ["flight_agent", "hotel_agent", "itinerary_agent"],
            "coordination_summary": "Agents coordinated to provide travel recommendations",
            "flights": [],
            "hotels": [],
            "itinerary": [],
            "raw_response": text
        }


@app.get("/")
async def root():
    return {
        "status": "healthy",
        "solution": "Backup - Vertex AI with Agent Architecture",
        "features": [
            "Vertex AI Gemini 2.0",
            "Multi-agent coordination simulation",
            "Structured JSON output",
            "Flight, Hotel, Itinerary planning",
            "GCP OAuth2 authentication"
        ],
        "project": PROJECT_ID,
        "location": LOCATION
    }


@app.post("/api/v1/reasoning/query", response_model=TripResponse)
async def plan_trip(request: TripRequest):
    """
    Query Vertex AI with multi-agent architecture
    """
    try:
        logger.info(f"📝 Request: {request.prompt[:100]}...")
        
        # Extract trip details
        details = extract_trip_details(request.prompt)
        logger.info(f"📍 Trip: {details['origin']} → {details['destination']}")
        
        # Create agent-based prompt
        prompt = create_agent_prompt(details)
        
        # Call Vertex AI Gemini
        logger.info("🤖 Calling Vertex AI Gemini with agent coordination...")
        
        generation_config = GenerationConfig(
            temperature=0.7,
            max_output_tokens=4096,
        )
        
        response = model.generate_content(
            prompt,
            generation_config=generation_config
        )
        
        logger.info(f"✅ Response received ({len(response.text)} chars)")
        
        # Parse response
        data = parse_response(response.text)
        
        flights = data.get('flights', [])
        hotels = data.get('hotels', [])
        itinerary = data.get('itinerary', [])
        
        agents_involved = data.get('agents_involved', [])
        coordination = data.get('coordination_summary', 'Multi-agent coordination complete')
        
        logger.info(f"🤖 Agents: {', '.join(agents_involved)}")
        logger.info(f"✈️  Flights: {len(flights)}")
        logger.info(f"🏨 Hotels: {len(hotels)}")
        logger.info(f"📅 Itinerary days: {len(itinerary)}")
        
        response_message = f"{coordination}\n\nFound {len(flights)} flights, {len(hotels)} hotels, and {len(itinerary)}-day itinerary."
        
        return TripResponse(
            response=response_message,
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
    print("  🎯 VERTEX AI BACKUP SOLUTION - HACKATHON READY")
    print("=" * 80)
    print(f"  Project: {PROJECT_ID}")
    print(f"  Location: {LOCATION}")
    print(f"  Model: Gemini 2.0 Flash (Vertex AI)")
    print()
    print("  ✅ Features:")
    print("  - Vertex AI integration")
    print("  - Multi-agent coordination")
    print("  - Structured output (JSON)")
    print("  - Real-time travel planning")
    print("  - GCP authentication")
    print()
    print(f"  Server: http://127.0.0.1:8000")
    print(f"  Docs: http://127.0.0.1:8000/docs")
    print("=" * 80)
    uvicorn.run(app, host="127.0.0.1", port=8000)
