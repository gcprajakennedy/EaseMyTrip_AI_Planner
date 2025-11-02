"""
Test different methods to query your Vertex AI Reasoning Engine
Find which method actually works with your deployment
"""
from dotenv import load_dotenv
load_dotenv()

import os
import google.auth
import vertexai
from vertexai import agent_engines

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
print("  TESTING REASONING ENGINE METHODS")
print("=" * 80)
print()

# Connect to reasoning engine
print("Connecting...")
remote_agent = agent_engines.get(RESOURCE_ID)
print(f"✓ Connected")
print()

# List all available methods
print("Available methods on remote_agent:")
methods = [m for m in dir(remote_agent) if not m.startswith('_')]
for method in methods:
    print(f"  - {method}")
print()

# Test query message
test_message = "Plan a trip from Delhi to Mumbai"

print("=" * 80)
print("TEST 1: stream_query()")
print("=" * 80)
try:
    events = list(remote_agent.stream_query(
        user_id="test_user",
        session_id="test_123",
        message=test_message
    ))
    print(f"✓ Returned {len(events)} events")
    if events:
        print(f"  First event type: {type(events[0])}")
except Exception as e:
    print(f"✗ Error: {e}")
print()

print("=" * 80)
print("TEST 2: query()")
print("=" * 80)
try:
    if hasattr(remote_agent, 'query'):
        result = remote_agent.query(
            user_id="test_user",
            session_id="test_456",
            message=test_message
        )
        print(f"✓ Result type: {type(result)}")
        print(f"  Result: {result}")
    else:
        print("✗ No 'query' method")
except Exception as e:
    print(f"✗ Error: {e}")
print()

print("=" * 80)
print("TEST 3: Direct HTTP API call")
print("=" * 80)
try:
    import requests
    
    # Get access token
    from google.auth.transport.requests import Request
    credentials.refresh(Request())
    access_token = credentials.token
    
    # Call reasoning engine via HTTP
    url = f"https://us-central1-aiplatform.googleapis.com/v1/projects/{PROJECT_ID}/locations/{LOCATION}/reasoningEngines/4021982748079030272:streamQuery"
    
    headers = {
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json"
    }
    
    data = {
        "user_id": "test_user",
        "session_id": "test_789",
        "message": test_message
    }
    
    print(f"POST {url}")
    response = requests.post(url, headers=headers, json=data, stream=True)
    
    print(f"Status: {response.status_code}")
    
    if response.status_code == 200:
        print("✓ HTTP API works!")
        print("\nResponse chunks:")
        chunk_count = 0
        for chunk in response.iter_lines():
            if chunk:
                chunk_count += 1
                print(f"  Chunk {chunk_count}: {chunk[:200]}...")
                if chunk_count >= 3:
                    break
    else:
        print(f"✗ Error: {response.text}")
        
except Exception as e:
    print(f"✗ Error: {e}")
    import traceback
    traceback.print_exc()
print()

print("=" * 80)
print("SUMMARY")
print("=" * 80)
print("Check which method worked above and we'll use that one!")
