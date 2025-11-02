"""
Test your deployed agent directly to see what it actually returns
"""
from dotenv import load_dotenv
load_dotenv()

import os
import google.auth
import vertexai
from vertexai import agent_engines

# Setup
PROJECT_ID = "integral-accord-472414-t0"
LOCATION = "us-central1"
RESOURCE_ID = "projects/integral-accord-472414-t0/locations/us-central1/reasoningEngines/4021982748079030272"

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

print("=" * 80)
print("  TESTING DEPLOYED AGENT DIRECTLY")
print("=" * 80)
print()

# Connect to agent
print("Connecting to agent...")
remote_agent = agent_engines.get(RESOURCE_ID)
print(f"✓ Connected: {RESOURCE_ID}")
print()

# Test simple query
test_message = "Hello, can you help me plan a trip from Delhi to Mumbai?"

print(f"Query: {test_message}")
print()
print("Streaming response...")
print("-" * 80)

event_count = 0
for event in remote_agent.stream_query(
    user_id="test_user",
    session_id="test_session_123",
    message=test_message
):
    event_count += 1
    print(f"\nEvent {event_count}:")
    print(f"  Type: {type(event)}")
    
    if isinstance(event, dict):
        print(f"  Keys: {list(event.keys())}")
        
        # Show full event structure
        if event_count <= 2:  # Only first 2 to avoid spam
            import json
            print(f"  Content: {json.dumps(event, indent=2, default=str)[:500]}...")

print()
print("-" * 80)
print(f"\nTotal events received: {event_count}")
print()

if event_count == 0:
    print("❌ PROBLEM: Agent returned 0 events")
    print()
    print("This means:")
    print("  1. The deployment might be broken")
    print("  2. The travel-concierge code might not be properly packaged")
    print("  3. Sub-agents might be missing")
    print()
    print("Solutions:")
    print("  1. Redeploy with proper package structure")
    print("  2. Use Gemini API directly instead")
    print("  3. Check deployment logs for errors")
else:
    print(f"✓ Agent responded with {event_count} events")
    print("Check the event structure above to see what data format it uses")
