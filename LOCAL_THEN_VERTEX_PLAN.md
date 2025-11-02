# 🎯 Phase 1: Test Local → Phase 2: Deploy to Vertex AI

## Current Setup ✅

Your backend now has **TWO MODES**:

1. **LOCAL MODE** (Phase 1 - Testing) 
   - Uses `backend/travel_concierge/` code directly
   - Runs agents locally on your machine
   - Fast iteration, easy debugging
   
2. **VERTEX AI MODE** (Phase 2 - Production)
   - Deploys working code to Vertex AI
   - Cloud-based, scalable
   - Same code, just deployed

**Switch controlled by:** `.env` → `USE_LOCAL_TRAVEL_CONCIERGE=true/false`

---

## 📋 Phase 1: Test with Local Code

### Step 1: Verify Local Code Exists

```powershell
cd c:\Users\raraja\Documents\Hackathon GCP\Final\AI-Planner\backend

# Check your travel-concierge code
dir travel_concierge\travel_concierge\
```

**Expected files:**
- `agent.py` (root_agent)
- `sub_agents/planning/agent.py` (flight, hotel, itinerary agents)
- `sub_agents/inspiration/agent.py`
- `tools/`

---

### Step 2: Start Backend in LOCAL MODE

```powershell
# Backend is already configured for LOCAL mode (.env has USE_LOCAL_TRAVEL_CONCIERGE=true)
cd backend
python -m uvicorn main:app --reload --port 8000
```

**Watch for these logs:**
```
🏠 Using LOCAL travel-concierge agents
✅ Local Travel-Concierge initialized
📍 Root agent: root_agent
📍 Sub-agents: 6
   - inspiration_agent
   - planning_agent
   - booking_agent
   - pre_trip_agent
   - in_trip_agent
   - post_trip_agent
```

---

### Step 3: Start Frontend

```powershell
# New terminal
cd frontend
npm run dev
```

**Open:** http://localhost:5173

---

### Step 4: Test Complete Flow

1. **Enter Trip Details:**
   - From: Andhra
   - To: Bangalore
   - Dates: Nov 23-29
   - Travelers: 3
   - Budget: Mid-Range

2. **Click "Generate Trip"**

3. **Watch Backend Logs:**
   ```
   📝 Received prompt: I need help planning...
   🏠 Routing to LOCAL travel-concierge agents
   💬 Querying local travel-concierge...
   🎯 Invoking root agent (will coordinate sub-agents automatically)...
   ✈️  Local agent returned X flights
   🏨 Local agent returned X hotels
   📅 Local agent returned itinerary
   ✅ Local agent completed
   ```

4. **Check Frontend:**
   - ✅ Flights displayed with prices
   - ✅ Hotels displayed with prices
   - ✅ Can select and confirm booking
   - ✅ Booking confirmation shows complete itinerary

---

### Step 5: Verify Everything Works

**Test Checklist:**
- [ ] Flight data appears
- [ ] Hotel data appears
- [ ] Prices are correct (not ₹0)
- [ ] Can select options
- [ ] Booking confirmation works
- [ ] Total cost calculates correctly
- [ ] Itinerary displays properly

**If ALL checks pass** ✅ → Go to Phase 2!

**If something fails** ❌ → Check backend logs and fix local code first

---

## 📋 Phase 2: Deploy Working Code to Vertex AI

Once local code works perfectly:

### Step 1: Test Import

```powershell
cd backend
python test_import_travel_concierge.py
```

**Expected:**
```
✓ root_agent imported
✓ Sub-agents: 6
✓ planning_agent
  - flight_search_agent (output_key='flight')
  - hotel_search_agent (output_key='hotel')
  - itinerary_agent (output_key='itinerary')
```

---

### Step 2: Deploy to Vertex AI

```powershell
cd deployment

# Delete old broken deployment
python deploy.py --delete \
    --resource_id=projects/integral-accord-472414-t0/locations/us-central1/reasoningEngines/4021982748079030272 \
    --project_id=integral-accord-472414-t0

# Deploy your working local code
python deploy.py --create \
    --project_id=integral-accord-472414-t0 \
    --bucket=integral-accord-472414-t0-vertex-ai-staging
```

---

### Step 3: Get New Resource ID

Deployment will output:
```
✅ Deployment created successfully!
Resource name: projects/integral-accord-472414-t0/locations/us-central1/reasoningEngines/XXXXXXXXXX

Save this resource ID: XXXXXXXXXX
```

---

### Step 4: Switch to Vertex AI Mode

**Edit `.env`:**
```bash
# Change from local to Vertex AI
USE_LOCAL_TRAVEL_CONCIERGE=false

# Update resource ID with new deployment
VERTEX_AGENT_RESOURCE_ID=projects/integral-accord-472414-t0/locations/us-central1/reasoningEngines/XXXXXXXXXX
```

---

### Step 5: Restart & Test with Vertex AI

```powershell
# Restart backend
cd backend
python -m uvicorn main:app --reload --port 8000
```

**Watch for:**
```
☁️  Using VERTEX AI reasoning engine
📍 Reasoning Engine ID: XXXXXXXXXX
```

**Test same trip** - should get SAME results as local!

---

## 🎯 Success Criteria

### Phase 1 (Local) - MUST PASS:
- ✅ Backend starts with "Using LOCAL travel-concierge"
- ✅ Root agent loads with 6 sub-agents
- ✅ Flights returned with real prices
- ✅ Hotels returned with real prices
- ✅ Booking flow works end-to-end

### Phase 2 (Vertex AI) - AFTER Local Works:
- ✅ Deployment succeeds (no "failed to start" error)
- ✅ Backend connects to new engine
- ✅ Returns SAME data as local
- ✅ Frontend works identically

---

## 🔧 Troubleshooting

### Local Mode Issues:

**"Local travel-concierge not available"**
```powershell
# Check if code exists
python test_import_travel_concierge.py
```

**"No hotels returned"**
- Check `backend/travel_concierge/travel_concierge/sub_agents/planning/agent.py`
- Verify `hotel_search_agent` is defined

---

### Vertex AI Deployment Issues:

**"Reasoning Engine failed to start"**
- Local code has import errors
- Fix imports locally first
- Test local mode again
- Then retry deployment

---

## 📊 Summary

**Current State:**
```
┌─────────────────────────────────────────┐
│         LOCAL MODE (Testing)            │
│  ✓ Fast iteration                       │
│  ✓ Easy debugging                       │
│  ✓ No deployment needed                 │
│  → Test here FIRST                      │
└─────────────────────────────────────────┘
                  ↓ Once working
┌─────────────────────────────────────────┐
│      VERTEX AI MODE (Production)        │
│  ✓ Cloud-based                          │
│  ✓ Scalable                             │
│  ✓ Same code as local                   │
│  → Deploy here SECOND                   │
└─────────────────────────────────────────┘
```

---

## 🚀 Start Testing Now!

```powershell
# 1. Start backend (LOCAL mode)
cd backend
python -m uvicorn main:app --reload --port 8000

# 2. Start frontend (new terminal)
cd frontend
npm run dev

# 3. Test in browser
# http://localhost:5173
```

**Watch backend logs to see local agents working!**
