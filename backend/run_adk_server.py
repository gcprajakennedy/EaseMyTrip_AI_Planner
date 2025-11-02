"""
Run ADK API Server to serve your deployed Vertex AI agent
This replaces the custom FastAPI backend with the official ADK API server
"""
import os
import sys
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

print("=" * 80)
print("  STARTING ADK API SERVER")
print("=" * 80)
print()

# Verify required environment variables
resource_id = os.getenv("VERTEX_AGENT_RESOURCE_ID")
if not resource_id:
    print("❌ Error: VERTEX_AGENT_RESOURCE_ID not set in .env")
    sys.exit(1)

project_id = os.getenv("GCP_PROJECT_ID", "integral-accord-472414-t0")
location = os.getenv("GCP_LOCATION", "us-central1")

print(f"✓ Project: {project_id}")
print(f"✓ Location: {location}")
print(f"✓ Agent Resource: {resource_id}")
print()

# Set credentials
creds_path = os.path.expanduser("~\\AppData\\Roaming\\gcloud\\application_default_credentials.json")
if os.path.exists(creds_path):
    os.environ["GOOGLE_APPLICATION_CREDENTIALS"] = creds_path
    print(f"✓ Using credentials: {creds_path}")
else:
    print("⚠️  Warning: Application default credentials not found")
    print("   Run: gcloud auth application-default login")

print()
print("Starting ADK API Server...")
print("Server will be available at: http://127.0.0.1:8000")
print("API Documentation: http://127.0.0.1:8000/docs")
print()
print("Press Ctrl+C to stop")
print("=" * 80)
print()

# Start the ADK API server
# This serves the deployed agent via HTTP API
import subprocess

try:
    # Run ADK API server pointing to the deployed agent
    # The server will proxy requests to your Vertex AI deployment
    subprocess.run([
        sys.executable, "-m", "google.adk.api_server",
        "--resource_name", resource_id,
        "--project", project_id,
        "--location", location,
        "--host", "127.0.0.1",
        "--port", "8000",
        "--allow_origins", "*"
    ], check=True)
except KeyboardInterrupt:
    print("\n\n✓ Server stopped")
except subprocess.CalledProcessError as e:
    print(f"\n❌ Error starting server: {e}")
    print("\nTroubleshooting:")
    print("  1. Verify agent is deployed: gcloud ai reasoning-engines list")
    print("  2. Check credentials: gcloud auth application-default login")
    print(f"  3. Verify resource ID: {resource_id}")
    sys.exit(1)
