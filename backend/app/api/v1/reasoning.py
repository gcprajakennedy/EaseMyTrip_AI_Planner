"""
Reasoning API - Frontend calls this to interact with Vertex AI
"""
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
import logging

from app.services.vertex_adk_service import get_adk_service, is_adk_available

logger = logging.getLogger(__name__)
router = APIRouter()


class ReasoningRequest(BaseModel):
    """Request from frontend"""
    prompt: str
    session_id: Optional[str] = None


class ReasoningResponse(BaseModel):
    """Response to frontend"""
    response: str
    session_id: str = "default"
    flights: Optional[List[Dict[str, Any]]] = None
    hotels: Optional[List[Dict[str, Any]]] = None
    itinerary: Optional[List[Dict[str, Any]]] = None


@router.post("/query", response_model=ReasoningResponse)
async def query_reasoning_engine(request: ReasoningRequest):
    """
    Query Vertex AI reasoning engine
    Frontend sends trip planning request, gets back flights, hotels, itinerary
    """
    try:
        logger.info(f"📝 Received prompt: {request.prompt[:100]}...")
        
        # Check if service is available
        if not is_adk_available():
            raise HTTPException(
                status_code=503,
                detail="Vertex AI Reasoning Engine service is not available"
            )
        
        # Get the service
        adk_service = get_adk_service()
        
        # Query the reasoning engine
        result = await adk_service.query(
            message=request.prompt,
            user_id="web_user",
            session_id=request.session_id
        )
        
        if result.get('success'):
            response_text = result.get('response', '')
            logger.info(f"✅ Got response: {len(response_text)} characters")
            
            flights = result.get('flights', [])
            hotels = result.get('hotels', [])
            itinerary = result.get('itinerary')
            
            logger.info(f"📊 Data - Flights: {len(flights) if flights else 0}, Hotels: {len(hotels) if hotels else 0}")
            
            return ReasoningResponse(
                response=response_text,
                session_id=result.get('session_id', 'default'),
                flights=flights,
                hotels=hotels,
                itinerary=itinerary
            )
        else:
            error_msg = result.get('error', 'Unknown error')
            logger.error(f"❌ Reasoning engine error: {error_msg}")
            raise HTTPException(status_code=500, detail=error_msg)
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"❌ Reasoning engine error: {e}")
        logger.exception(e)
        raise HTTPException(
            status_code=500,
            detail=f"Reasoning engine error: {str(e)}"
        )
