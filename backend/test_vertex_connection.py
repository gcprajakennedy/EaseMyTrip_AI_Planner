"""
Quick test - verify backend can connect to your Vertex AI engine
"""
import asyncio
import sys
import os

# Add backend to path
backend_dir = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, backend_dir)

from dotenv import load_dotenv
load_dotenv()

print("=" * 80)
print("  TESTING CONNECTION TO VERTEX AI ENGINE")
print("=" * 80)
print()

async def test_connection():
    """Test connection to Vertex AI engine"""
    try:
        from app.services.vertex_adk_service import get_adk_service
        
        print("Step 1: Initialize service...")
        service = get_adk_service()
        
        if not service.enabled:
            print("✗ Service failed to initialize")
            print("Check:")
            print("  1. .env has VERTEX_AGENT_RESOURCE_ID set")
            print("  2. gcloud auth application-default login completed")
            return False
        
        print("✓ Service initialized")
        print(f"✓ Connected to: {service.resource_name}")
        print()
        
        print("Step 2: Send test query...")
        message = "I want to book a trip from Delhi to Mumbai from Nov 20-25 for 2 people. Show me flight and hotel options."
        
        result = await service.query(
            message=message,
            user_id="test_user"
        )
        
        if not result.get('success'):
            print(f"✗ Query failed: {result.get('error')}")
            return False
        
        print("✓ Query succeeded")
        print(f"✓ Response: {len(result.get('response', ''))} characters")
        
        flights = result.get('flights', [])
        hotels = result.get('hotels', [])
        itinerary = result.get('itinerary')
        
        print()
        print("Results:")
        print(f"  ✈️  Flights: {len(flights) if flights else 0}")
        print(f"  🏨 Hotels: {len(hotels) if hotels else 0}")
        print(f"  📅 Itinerary: {'Yes' if itinerary else 'No'}")
        print()
        
        if flights and hotels:
            print("✓✓✓ SUCCESS! Your Vertex AI engine is working!")
            print()
            print("Next step:")
            print("  1. Start backend: python -m uvicorn main:app --reload --port 8000")
            print("  2. Start frontend: cd frontend && npm run dev")
            print("  3. Test in browser!")
            return True
        else:
            print("⚠️  Engine responded but data incomplete")
            print("The engine is working but may need time to process")
            print("Try starting the backend anyway")
            return True
    
    except Exception as e:
        print(f"✗ Error: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    success = asyncio.run(test_connection())
    sys.exit(0 if success else 1)
