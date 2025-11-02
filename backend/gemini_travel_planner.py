"""
Travel Planner using Gemini API directly
Bypasses Vertex AI deployment issues and generates trip data directly
"""
from dotenv import load_dotenv
load_dotenv()

import os
import logging
import json
import re
from typing import Dict, Any, List, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

import google.generativeai as genai

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# FastAPI app
app = FastAPI(title="Gemini Travel Planner")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure Gemini
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
    logger.info("✅ Gemini API configured")
else:
    logger.error("❌ GEMINI_API_KEY not found in .env")


class TripRequest(BaseModel):
    """Trip request from frontend"""
    prompt: str
    session_id: Optional[str] = None


class TripResponse(BaseModel):
    """Response to frontend"""
    response: str
    session_id: str = "default"
    flights: Optional[List[Dict[str, Any]]] = None
    hotels: Optional[List[Dict[str, Any]]] = None
    itinerary: Optional[List[Dict[str, Any]]] = None


def extract_trip_details(prompt: str) -> Dict[str, str]:
    """Extract trip details from prompt"""
    details = {
        'origin': 'Unknown',
        'destination': 'Unknown',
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
            details['travelers'] = line.split('Travelers:')[1].strip().split()[0]
        elif 'Budget:' in line:
            details['budget'] = line.split('Budget:')[1].strip()
    
    return details


def create_structured_prompt(details: Dict[str, str]) -> str:
    """Create a prompt that asks Gemini to return structured JSON"""
    prompt = f"""You are a travel planning assistant. Generate a complete trip plan in JSON format.

Trip Details:
- Origin: {details['origin']}
- Destination: {details['destination']}
- Start Date: {details['start_date']}
- End Date: {details['end_date']}
- Travelers: {details['travelers']}
- Budget: {details['budget']}

Return ONLY valid JSON in this exact format (no markdown, no code blocks):

{{
  "flights": [
    {{
      "airline": "Airline Name",
      "flight_number": "XX123",
      "departure_time": "10:00 AM",
      "arrival_time": "12:30 PM",
      "duration": "2h 30m",
      "price": 5500,
      "class": "Economy"
    }}
  ],
  "hotels": [
    {{
      "name": "Hotel Name",
      "rating": 4.5,
      "price_per_night": 3500,
      "total_price": 10500,
      "amenities": ["WiFi", "Pool", "Breakfast"],
      "location": "Area Name"
    }}
  ],
  "itinerary": [
    {{
      "day": 1,
      "date": "{details['start_date']}",
      "activities": [
        {{
          "time": "Morning",
          "activity": "Check-in and breakfast",
          "description": "Arrive at hotel"
        }}
      ]
    }}
  ],
  "summary": "Brief trip summary"
}}

Generate realistic data for 3-4 flight options, 4-6 hotel options, and a day-by-day itinerary. Make prices realistic for {details['budget']} budget from {details['origin']} to {details['destination']}."""

    return prompt


def parse_gemini_response(text: str) -> Dict[str, Any]:
    """Parse Gemini's response and extract JSON"""
    try:
        # Try to find JSON in the response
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
        logger.error(f"Failed to parse JSON: {e}")
        logger.error(f"Response text: {text[:500]}...")
        
        # Fallback: return empty structure
        return {
            "flights": [],
            "hotels": [],
            "itinerary": [],
            "summary": text[:200] if text else "Error parsing response"
        }


@app.get("/")
async def root():
    return {
        "status": "healthy",
        "service": "Gemini Travel Planner",
        "api_configured": GEMINI_API_KEY is not None
    }


@app.post("/api/v1/reasoning/query", response_model=TripResponse)
async def plan_trip(request: TripRequest):
    """
    Plan trip using Gemini API
    Returns structured flight, hotel, and itinerary data
    """
    if not GEMINI_API_KEY:
        raise HTTPException(status_code=503, detail="Gemini API not configured")
    
    try:
        logger.info(f"📝 Request: {request.prompt[:100]}...")
        
        # Extract trip details
        details = extract_trip_details(request.prompt)
        logger.info(f"📍 Trip: {details['origin']} → {details['destination']}")
        
        # Create structured prompt
        prompt = create_structured_prompt(details)
        
        # Call Gemini API
        logger.info("🤖 Calling Gemini API...")
        model = genai.GenerativeModel('gemini-2.0-flash-exp')
        response = model.generate_content(prompt)
        
        logger.info(f"✅ Received response ({len(response.text)} chars)")
        
        # Parse response
        data = parse_gemini_response(response.text)
        
        flights = data.get('flights', [])
        hotels = data.get('hotels', [])
        itinerary = data.get('itinerary', [])
        summary = data.get('summary', 'Trip plan generated')
        
        logger.info(f"✈️  Flights: {len(flights)}")
        logger.info(f"🏨 Hotels: {len(hotels)}")
        logger.info(f"📅 Itinerary days: {len(itinerary)}")
        
        return TripResponse(
            response=summary,
            session_id=request.session_id or "default",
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
    print("  🤖 GEMINI TRAVEL PLANNER")
    print("=" * 80)
    print(f"  API Key: {'✓ Configured' if GEMINI_API_KEY else '✗ Missing'}")
    print(f"  Server: http://127.0.0.1:8000")
    print(f"  Docs: http://127.0.0.1:8000/docs")
    print("=" * 80)
    uvicorn.run(app, host="127.0.0.1", port=8000)
