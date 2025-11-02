# 📥 Download Google ADK Travel-Concierge

## 🚀 **Method 1: Automated Setup (Recommended)**

```powershell
cd c:\Users\raraja\Documents\Hackathon GCP\Final\AI-Planner\backend
python setup_travel_concierge.py
```

**This script will:**
1. Download the Google ADK samples
2. Extract just the travel-concierge code
3. Copy it to `backend/travel_concierge/`
4. Verify all required files are present

---

## 📥 **Method 2: Manual Download (If Script Fails)**

### **Step 1: Download from GitHub**

1. Go to: https://github.com/google/adk-samples/tree/main/python/agents/travel-concierge
2. Click the green **"Code"** button
3. Select **"Download ZIP"**
4. Extract the ZIP file

### **Step 2: Copy to Backend**

```powershell
# Create the directory
mkdir "c:\Users\raraja\Documents\Hackathon GCP\Final\AI-Planner\backend\travel_concierge"

# Copy the contents from extracted ZIP:
# Copy everything from: adk-samples-main\python\agents\travel-concierge\
# To: c:\Users\raraja\Documents\Hackathon GCP\Final\AI-Planner\backend\travel_concierge\
```

Or use File Explorer:
1. Navigate to extracted folder: `adk-samples-main\python\agents\travel-concierge\`
2. Select all files and folders
3. Copy to: `c:\Users\raraja\Documents\Hackathon GCP\Final\AI-Planner\backend\travel_concierge\`

---

## ✅ **Verify Installation**

After downloading, your structure should look like:

```
backend/
├── travel_concierge/           ← NEW!
│   ├── __init__.py
│   ├── agent.py                ← Root agent entry point
│   ├── README.md
│   ├── requirements.txt
│   ├── agents/
│   │   ├── __init__.py
│   │   ├── flight_agent.py     ← Searches flights
│   │   ├── hotel_agent.py      ← Searches hotels
│   │   ├── itinerary_agent.py  ← Creates itinerary
│   │   ├── decision_agent.py   ← Routes queries
│   │   ├── planning_agent.py   ← Orchestrates
│   │   └── booking_agent.py
│   ├── tools/
│   │   ├── __init__.py
│   │   ├── flight_tools.py     ← search_flights()
│   │   ├── hotel_tools.py      ← search_hotels()
│   │   └── ...
│   └── models/
│       └── ...
├── deployment/
│   └── deploy.py               ← Already references travel_concierge
└── app/
    └── services/
```

---

## 🔍 **Test the Installation**

```powershell
cd c:\Users\raraja\Documents\Hackathon GCP\Final\AI-Planner\backend

# Test import
python -c "from travel_concierge.agent import root_agent; print('✓ root_agent imported successfully!')"

# If successful, you'll see:
# ✓ root_agent imported successfully!
```

---

## 📋 **Review the Agent Structure**

```powershell
cd travel_concierge

# View the main agent file
notepad agent.py

# Check what agents are defined
dir agents\
```

**Look for these files:**
- `flight_agent.py` - Searches for flights
- `hotel_agent.py` - Searches for hotels
- `itinerary_agent.py` - Creates day-by-day plans
- `decision_agent.py` - Routes user queries
- `planning_agent.py` - Coordinates all agents
- `booking_agent.py` - Handles bookings

---

## 🔑 **Check API Requirements**

```powershell
# Read the README to see what APIs are needed
notepad travel_concierge\README.md

# Check requirements
notepad travel_concierge\requirements.txt
```

**Likely needed:**
- Google API Key (for Gemini)
- Flight API (Amadeus, Skyscanner, or similar)
- Hotel API (Booking.com, Hotels.com, or similar)

---

## 📝 **Update Your .env File**

Add any required API keys to your `.env`:

```bash
# Google ADK Travel-Concierge API Keys

# Flight Search API (choose one)
AMADEUS_API_KEY=your_key_here
AMADEUS_API_SECRET=your_secret_here

# OR
SKYSCANNER_API_KEY=your_key_here

# Hotel Search API (choose one)
BOOKING_COM_API_KEY=your_key_here

# OR
HOTELS_COM_API_KEY=your_key_here

# Already configured
GEMINI_API_KEY=your_existing_key
GOOGLE_MAPS_API_KEY=your_existing_key
GCP_PROJECT_ID=integral-accord-472414-t0
GCP_LOCATION=us-central1
```

---

## 🔧 **Install Dependencies**

```powershell
cd backend

# Install travel-concierge dependencies
pip install -r travel_concierge\requirements.txt

# Or manually install
pip install google-adk>=1.16.0
pip install google-cloud-aiplatform[agent_engines]>=1.93.1
pip install google-genai>=1.16.1
pip install pydantic>=2.10.6
pip install absl-py>=2.2.1
pip install requests>=2.32.3
```

---

## 🚀 **Deploy to Vertex AI**

Once everything is set up:

```powershell
cd deployment

# Delete the old deployment
python deploy.py --delete --resource_id=projects/integral-accord-472414-t0/locations/us-central1/reasoningEngines/4021982748079030272 --project_id=integral-accord-472414-t0

# Create new deployment with the proper agents
python deploy.py --create --project_id=integral-accord-472414-t0 --bucket=your-staging-bucket

# SAVE THE NEW RESOURCE ID!
```

---

## 🧪 **Test the New Deployment**

```powershell
cd backend

# Update the resource ID in your code
# Edit: app/services/vertex_adk_service.py
# Or: main.py (wherever the resource ID is configured)

# Then restart your backend
python -m uvicorn main:app --reload --port 8000
```

---

## 📊 **Verify Agents Work**

After deploying and updating your backend:

```powershell
# Run the comprehensive test
python test_all_agents.py
```

**Expected output:**
```
┌─────────────────────────────────┬─────────┬─────────┬────────────┐
│ Test Scenario                   │ Flight  │ Hotel   │ Itinerary  │
├─────────────────────────────────┼─────────┼─────────┼────────────┤
│ Complete Trip (Explicit)        │    ✓    │    ✓    │     ✓      │
│ Direct Hotel Query              │    ✗    │    ✓    │     ✗      │
│ Simple Trip Planning            │    ✓    │    ✓    │     ✓      │
│ Booking Intent                  │    ✓    │    ✓    │     ✓      │
│ Accommodation Request           │    ✗    │    ✓    │     ✗      │
│ Flight + Hotel Explicit         │    ✓    │    ✓    │     ✓      │
│ Flights Only                    │    ✓    │    ✗    │     ✗      │
└─────────────────────────────────┴─────────┴─────────┴────────────┘

✓✓✓ SUCCESS! All agents are working!
```

---

## ⚠️ **Common Issues**

### **Issue 1: Import Error**

```
ModuleNotFoundError: No module named 'travel_concierge'
```

**Fix:** Make sure you're in the backend directory and the folder is named exactly `travel_concierge`

### **Issue 2: API Key Errors**

```
AuthenticationError: Invalid API key
```

**Fix:** Check your `.env` file and ensure all required API keys are set

### **Issue 3: Deployment Fails**

```
Error: Package not found
```

**Fix:** Ensure `travel_concierge` folder is in the same directory as `deployment/deploy.py`

---

## 🎯 **Success Criteria**

You'll know it's working when:

1. ✅ `from travel_concierge.agent import root_agent` works
2. ✅ Deployment script runs without errors
3. ✅ New resource ID is generated
4. ✅ Test queries return flights AND hotels
5. ✅ All agents respond to appropriate queries
6. ✅ Frontend displays flight and hotel data

---

## 📝 **Summary**

**What We're Doing:**
1. Download Google ADK travel-concierge code
2. Place it in `backend/travel_concierge/`
3. Verify it has all agent files
4. Install dependencies
5. Configure API keys
6. Re-deploy to Vertex AI
7. Test the new deployment

**Why This Fixes Everything:**
- ✅ You'll have the actual agent code locally
- ✅ Can see and modify flight_agent, hotel_agent, etc.
- ✅ Can test locally before deploying
- ✅ Deployment will use the proper multi-agent structure
- ✅ All agents will be correctly orchestrated

---

## 🚀 **Next Steps**

1. **Run the setup script:**
   ```powershell
   cd backend
   python setup_travel_concierge.py
   ```

2. **Verify installation:**
   ```powershell
   python -c "from travel_concierge.agent import root_agent; print('Success!')"
   ```

3. **Review the code:**
   ```powershell
   cd travel_concierge
   dir
   ```

4. **Share what you find** so I can help configure it!

---

**Ready? Run the setup script now!** 🎯
