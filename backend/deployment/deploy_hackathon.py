"""
Proper ADK Travel-Concierge Deployment for Hackathon
Based on official Google ADK samples - fixes the missing agent methods issue
"""
import os
import sys

# Add backend to path
backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, backend_dir)

from dotenv import load_dotenv
load_dotenv(os.path.join(backend_dir, ".env"))

print("=" * 80)
print("  🏆 HACKATHON ADK DEPLOYMENT - PROPER STRUCTURE")
print("=" * 80)
print()

# Configuration
PROJECT_ID = os.getenv("GCP_PROJECT_ID", "integral-accord-472414-t0")
LOCATION = os.getenv("GCP_LOCATION", "us-central1")
STAGING_BUCKET = f"{PROJECT_ID}-vertex-ai-staging"

print(f"📍 Project: {PROJECT_ID}")
print(f"📍 Location: {LOCATION}")
print(f"📍 Staging Bucket: {STAGING_BUCKET}")
print()

try:
    print("Step 1: Import travel-concierge agent...")
    
    # Clear any cached imports
    import importlib
    import sys
    if 'travel_concierge' in sys.modules:
        del sys.modules['travel_concierge']
    if 'travel_concierge.travel_concierge' in sys.modules:
        del sys.modules['travel_concierge.travel_concierge']
    if 'travel_concierge.travel_concierge.agent' in sys.modules:
        del sys.modules['travel_concierge.travel_concierge.agent']
    
    from travel_concierge.travel_concierge.app import app as travel_app
    from travel_concierge.travel_concierge.agent import root_agent
    
    print(f"✓ App wrapper: TravelConciergeApp")
    print(f"✓ Root agent: {root_agent.name}")
    print(f"✓ Model: {root_agent.model}")
    print(f"✓ Sub-agents: {len(root_agent.sub_agents)}")
    if root_agent.sub_agents:
        for agent in root_agent.sub_agents:
            print(f"   - {agent.name}")
    else:
        print("   ⚠️  WARNING: No sub-agents found! Multi-agent coordination may not work.")
    print()
    
    print("Step 2: Initialize Vertex AI...")
    import vertexai
    from vertexai import agent_engines
    
    # Set credentials
    creds_path = os.path.expanduser("~\\AppData\\Roaming\\gcloud\\application_default_credentials.json")
    if os.path.exists(creds_path):
        os.environ["GOOGLE_APPLICATION_CREDENTIALS"] = creds_path
        print(f"✓ Using credentials: {creds_path}")
    
    import google.auth
    credentials, _ = google.auth.default()
    
    vertexai.init(
        project=PROJECT_ID,
        location=LOCATION,
        staging_bucket=f"gs://{STAGING_BUCKET}",
        credentials=credentials
    )
    print("✓ Vertex AI initialized")
    print()
    
    print("Step 3: Prepare app for deployment...")
    # Use the app wrapper that has callable methods
    print("✓ Using TravelConciergeApp with query() method")
    print()
    
    print("Step 4: Deploy to Vertex AI Agent Engine...")
    print("   This will take 5-10 minutes...")
    print()
    
    # Package the travel_concierge folder
    travel_concierge_path = os.path.join(backend_dir, "travel_concierge", "travel_concierge")
    
    print(f"📦 Packaging: {travel_concierge_path}")
    
    if not os.path.exists(travel_concierge_path):
        raise FileNotFoundError(f"Package not found: {travel_concierge_path}")
    
    print("✓ Package verified")
    print()
    print("🚀 Deploying...")
    print()
    
    # Deploy the app with callable methods
    remote_agent = agent_engines.create(
        travel_app,  # ← THE KEY: App with query() method
        requirements=[
            "google-adk>=0.1.0",
            "google-cloud-aiplatform>=1.60.0",
        ],
        extra_packages=[travel_concierge_path],
        display_name="hackathon-travel-adk-multiagent",
        description="ADK Multi-agent travel planner with callable query method"
    )
    
    print()
    print("=" * 80)
    print("  ✅✅✅ DEPLOYMENT SUCCESSFUL!")
    print("=" * 80)
    print()
    print(f"🎯 Resource ID: {remote_agent.resource_name}")
    print()
    print("📝 Next Steps:")
    print("1. Update backend/.env:")
    print(f"   VERTEX_AGENT_RESOURCE_ID={remote_agent.resource_name}")
    print()
    print("2. Start the working backend:")
    print("   python vertex_adk_hackathon_backend.py")
    print()
    print("3. Start frontend:")
    print("   cd frontend && npm run dev")
    print()
    print("4. Test at: http://localhost:5173")
    print()
    print("=" * 80)
    print("  🏆 READY FOR HACKATHON DEMO!")
    print("=" * 80)
    
    # Save deployment info
    with open(os.path.join(backend_dir, "deployment", "hackathon_deployment.txt"), "w") as f:
        f.write(f"VERTEX_AGENT_RESOURCE_ID={remote_agent.resource_name}\n")
    
    print()
    print("✓ Deployment info saved to deployment/hackathon_deployment.txt")
    
except Exception as e:
    print()
    print("=" * 80)
    print("  ✗ DEPLOYMENT FAILED")
    print("=" * 80)
    print()
    print(f"Error: {e}")
    print()
    
    import traceback
    traceback.print_exc()
    
    print()
    print("Troubleshooting:")
    print("  1. Check if travel_concierge folder exists")
    print("  2. Verify staging bucket exists:")
    print(f"     gsutil ls gs://{STAGING_BUCKET}")
    print("  3. Check credentials:")
    print("     gcloud auth application-default login")
    
    sys.exit(1)
