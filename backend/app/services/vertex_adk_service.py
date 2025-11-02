"""
Vertex AI ADK Service - Connects to your deployed reasoning engine
"""
import logging
import os
from typing import Dict, Any
from google.adk.sessions import VertexAiSessionService
from vertexai import agent_engines
import vertexai

logger = logging.getLogger(__name__)

class VertexAdkService:
    """Service to interact with Vertex AI deployed reasoning engine"""
    
    def __init__(self):
        """Initialize connection to Vertex AI reasoning engine"""
        self.enabled = False
        self.remote_agent = None
        self.session_service = None
        self.resource_name = None
        
        try:
            # Get configuration from environment
            project_id = os.getenv("GCP_PROJECT_ID", "integral-accord-472414-t0")
            location = os.getenv("GCP_LOCATION", "us-central1")
            resource_id = os.getenv("VERTEX_AGENT_RESOURCE_ID")
            
            if not resource_id:
                logger.warning("VERTEX_AGENT_RESOURCE_ID not set in .env")
                return
            
            # Set credentials path if not already set
            creds_path = os.path.expanduser("~\\AppData\\Roaming\\gcloud\\application_default_credentials.json")
            if os.path.exists(creds_path) and not os.getenv("GOOGLE_APPLICATION_CREDENTIALS"):
                os.environ["GOOGLE_APPLICATION_CREDENTIALS"] = creds_path
                logger.info(f"✓ Using credentials from: {creds_path}")
            
            # Initialize Vertex AI with credentials
            import google.auth
            credentials, _ = google.auth.default()
            
            # Store credentials for use in queries
            self.credentials = credentials
            self.project_id = project_id
            self.location = location
            
            logger.info(f"✓ Loaded credentials for project: {credentials.project_id if hasattr(credentials, 'project_id') else 'N/A'}")
            
            vertexai.init(
                project=project_id,
                location=location,
                credentials=credentials
            )
            
            # Connect to deployed agent
            self.resource_name = resource_id
            self.remote_agent = agent_engines.get(resource_id)
            
            # Session service will use the ADC credentials automatically
            self.session_service = VertexAiSessionService()
            
            self.enabled = True
            logger.info(f"✅ Connected to Vertex AI Reasoning Engine")
            logger.info(f"📍 Project: {project_id}")
            logger.info(f"📍 Location: {location}")
            logger.info(f"📍 Resource: {resource_id}")
            
        except Exception as e:
            logger.error(f"❌ Failed to initialize Vertex AI service: {e}")
            logger.exception(e)
            self.enabled = False
    
    async def query(
        self,
        message: str,
        user_id: str = "web_user",
        session_id: str = None
    ) -> Dict[str, Any]:
        """
        Query the Vertex AI reasoning engine
        
        Args:
            message: User query
            user_id: User ID
            session_id: Session ID (for continuity)
            
        Returns:
            Response with flights, hotels, itinerary
        """
        if not self.enabled:
            return {
                "success": False,
                "error": "Vertex AI service not available"
            }
        
        try:
            logger.info(f"💬 Querying Vertex AI reasoning engine...")
            logger.info(f"📝 Message: {message[:100]}...")
            
            # Use a simple session ID - remote agent handles session internally
            if not session_id:
                import uuid
                session_id = str(uuid.uuid4())
                logger.info(f"📝 Using session: {session_id}")
            
            # Query the reasoning engine
            text_responses = []
            agent_state = {}
            flights_data = None
            hotels_data = None
            itinerary_data = None
            
            logger.info("📤 Streaming query to reasoning engine...")
            
            event_count = 0
            for event in self.remote_agent.stream_query(
                user_id=user_id,
                session_id=session_id,
                message=message
            ):
                try:
                    event_count += 1
                    
                    # Log raw event structure for debugging
                    if event_count <= 3:  # Log first 3 events
                        logger.info(f"📦 Event {event_count} type: {type(event)}, keys: {list(event.keys()) if isinstance(event, dict) else 'N/A'}")
                    
                    if isinstance(event, dict):
                        # Extract state updates
                        if 'actions' in event and 'state_delta' in event['actions']:
                            state_delta = event['actions']['state_delta']
                            agent_state.update(state_delta)
                            logger.info(f"📊 State delta keys: {list(state_delta.keys())}")
                            
                            # Check for flights
                            if 'flight' in state_delta:
                                if isinstance(state_delta['flight'], dict) and 'flights' in state_delta['flight']:
                                    flights_data = state_delta['flight']['flights']
                                    logger.info(f"✈️  Captured {len(flights_data)} flights from state")
                            
                            # Check for hotels
                            if 'hotel' in state_delta:
                                if isinstance(state_delta['hotel'], dict) and 'hotels' in state_delta['hotel']:
                                    hotels_data = state_delta['hotel']['hotels']
                                    logger.info(f"🏨 Captured {len(hotels_data)} hotels from state")
                            
                            # Check for itinerary
                            if 'itinerary' in state_delta:
                                itinerary_data = state_delta['itinerary']
                                logger.info(f"📅 Captured itinerary from state")
                        
                        # Extract text content
                        if 'content' in event and 'parts' in event['content']:
                            for part in event['content']['parts']:
                                if isinstance(part, dict) and 'text' in part:
                                    text_content = part['text'].strip()
                                    if text_content:
                                        text_responses.append(text_content)
                                        logger.info(f"📝 Text length: {len(text_content)} chars")
                
                except Exception as e:
                    logger.warning(f"Error parsing event: {e}")
            
            logger.info(f"📊 Total events received: {event_count}")
            
            # Join all text responses
            full_response = "\n\n".join(text_responses) if text_responses else "Response received from Vertex AI agent."
            
            logger.info(f"✅ Received response ({len(full_response)} chars)")
            logger.info(f"📄 Response text: {full_response}")
            logger.info(f"📊 Final state keys: {list(agent_state.keys())}")
            
            # Extract from final state if not captured in deltas
            if not flights_data and agent_state:
                if 'flight' in agent_state and isinstance(agent_state['flight'], dict):
                    flights_data = agent_state['flight'].get('flights', [])
                    if flights_data:
                        logger.info(f"✈️  Extracted {len(flights_data)} flights from final state")
            
            if not hotels_data and agent_state:
                if 'hotel' in agent_state and isinstance(agent_state['hotel'], dict):
                    hotels_data = agent_state['hotel'].get('hotels', [])
                    if hotels_data:
                        logger.info(f"🏨 Extracted {len(hotels_data)} hotels from final state")
            
            if not itinerary_data and agent_state:
                if 'itinerary' in agent_state:
                    itinerary_data = agent_state['itinerary']
                    logger.info(f"📅 Extracted itinerary from final state")
            
            return {
                "success": True,
                "response": full_response,
                "session_id": session_id,
                "flights": flights_data,
                "hotels": hotels_data,
                "itinerary": itinerary_data
            }
            
        except Exception as e:
            logger.error(f"❌ Vertex AI query error: {e}")
            logger.exception(e)
            return {
                "success": False,
                "error": str(e)
            }


# Global instance
_adk_service = None

def get_adk_service() -> VertexAdkService:
    """Get or create ADK service instance"""
    global _adk_service
    if _adk_service is None:
        _adk_service = VertexAdkService()
    return _adk_service

def is_adk_available() -> bool:
    """Check if ADK service is available"""
    service = get_adk_service()
    return service.enabled
