# 🔧 Setup Google ADK Travel-Concierge

## 🚨 **The Problem**

Your deployment script (`deploy.py`) tries to import:
```python
from travel_concierge.agent import root_agent
```

But the `travel_concierge` package **doesn't exist** in your backend!

---

## ✅ **Solution: Get the Google ADK Code**

### **Option 1: Clone the Google ADK Samples (Recommended)**

```powershell
# Navigate to your backend directory
cd c:\Users\raraja\Documents\Hackathon GCP\Final\AI-Planner\backend

# Clone just the travel-concierge sample
git clone --depth 1 --filter=blob:none --sparse https://github.com/google/adk-samples.git temp-adk
cd temp-adk
git sparse-checkout set python/agents/travel-concierge
cd ..

# Copy the travel-concierge code to your backend
xcopy /E /I temp-adk\python\agents\travel-concierge backend\travel_concierge

# Clean up
rmdir /S /Q temp-adk
```

**This will give you:**
```
backend/
├── travel_concierge/
│   ├── __init__.py
│   ├── agent.py           ← root_agent is here
│   ├── agents/
│   │   ├── flight_agent.py    ← Flight search
│   │   ├── hotel_agent.py     ← Hotel search
│   │   ├── itinerary_agent.py ← Itinerary creation
│   │   └── ...
│   └── tools/
│       ├── flight_tools.py
│       ├── hotel_tools.py
│       └── ...
```

---

### **Option 2: Manual Download**

1. Go to: https://github.com/google/adk-samples/tree/main/python/agents/travel-concierge
2. Download the entire `travel-concierge` folder
3. Place it in `backend/travel_concierge/`

---

### **Option 3: Use Mock Data (Temporary)**

If you just want to test the UI while working on deployment, I can create a mock agent that returns sample flights/hotels.

---

## 🔍 **Verify the Structure**

After getting the code, your backend should look like:

```
backend/
├── travel_concierge/           ← New!
│   ├── __init__.py
│   ├── agent.py                ← Has root_agent
│   ├── agents/
│   │   ├── __init__.py
│   │   ├── flight_agent.py     ← Searches flights
│   │   ├── hotel_agent.py      ← Searches hotels
│   │   ├── itinerary_agent.py
│   │   ├── decision_agent.py   ← Routes to sub-agents
│   │   └── planning_agent.py   ← Coordinates
│   └── tools/
│       ├── flight_tools.py     ← search_flights function
│       ├── hotel_tools.py      ← search_hotels function
│       └── ...
├── deployment/
│   └── deploy.py               ← Already correct
└── app/
    └── services/
        └── travel_concierge_agents.py  ← Different agents (weather, cultural, safety)
```

---

## 🎯 **Check the Actual Agent Structure**

Once you have the code, check what agents are defined:

```powershell
cd backend\travel_concierge
type agent.py
```

**Look for:**
```python
# Should see something like:

from .agents.flight_agent import flight_agent
from .agents.hotel_agent import hotel_agent
from .agents.itinerary_agent import itinerary_agent
from .agents.decision_agent import decision_agent

root_agent = DecisionAgent(
    sub_agents=[
        flight_agent,
        hotel_agent,
        itinerary_agent
    ]
)
```

---

## 🔧 **Required: API Keys**

The travel-concierge code needs API keys for flight/hotel search:

**Add to `.env`:**
```bash
# Flight APIs (choose one)
AMADEUS_API_KEY=your_key
AMADEUS_API_SECRET=your_secret

# OR
SKYSCANNER_API_KEY=your_key

# Hotel APIs (choose one)
BOOKING_COM_API_KEY=your_key

# OR
HOTELS_COM_API_KEY=your_key

# Already have:
GEMINI_API_KEY=your_key
GOOGLE_MAPS_API_KEY=your_key
```

---

## 🚀 **After Setup: Re-Deploy**

Once you have the travel-concierge code:

```powershell
cd backend\deployment

# Delete old deployment
python deploy.py --delete --resource_id=projects/integral-accord-472414-t0/locations/us-central1/reasoningEngines/4021982748079030272 --project_id=integral-accord-472414-t0

# Create new deployment with correct agents
python deploy.py --create --project_id=integral-accord-472414-t0 --bucket=your-bucket

# Save the new resource ID!
```

---

## 📋 **Why This Happened**

1. **You deployed before** - The engine exists (connection works)
2. **Code not kept locally** - The `travel_concierge` package was uploaded but not saved in your repo
3. **Can't see what's deployed** - The engine is a compiled package in Vertex AI
4. **Can't modify easily** - Need to re-deploy to change agents

---

## 🎯 **Quick Test After Setup**

```powershell
# Test that the module can be imported
cd backend
python -c "from travel_concierge.agent import root_agent; print('✓ root_agent imported successfully')"

# If this works, you can re-deploy!
```

---

## ⚡ **Alternative: Use Mock Data Now**

If you want to test the UI immediately while getting the proper agents, I can:

1. **Create a mock response** in your backend
2. **Return sample flights/hotels** for any query
3. **Let you test the complete UI flow**
4. **You fix Vertex AI deployment later**

Want me to add mock data so you can demo the UI today?

---

## 📊 **Summary**

**Current State:**
- ❌ No `travel_concierge` package in backend
- ❌ Deployment script can't run
- ❌ Can't see what agents are deployed
- ❌ Can't modify deployed agents

**After Getting Code:**
- ✅ `travel_concierge` package with all agents
- ✅ Can see flight_agent, hotel_agent, itinerary_agent
- ✅ Can modify and test locally
- ✅ Can re-deploy with correct configuration

**Next Steps:**
1. Get the Google ADK travel-concierge code
2. Verify it has flight/hotel agents
3. Check API key requirements
4. Re-deploy to Vertex AI
5. Test again

---

**Which option do you want:**
A) Get the Google ADK code (proper fix)
B) Add mock data (quick demo)
C) Both (demo now, fix later)
