# 🚀 Simplified AI Travel Planner Setup

## ✅ What Changed

**Old Approach (Complex):**
- Custom FastAPI with complex parsing
- Manual session management
- Custom state extraction
- Multiple service layers

**New Approach (Simple - Based on ADK Tutorial):**
- Minimal FastAPI proxy
- Direct `stream_query()` to deployed agent
- Clean event parsing
- Single file: `app_simple.py`

---

## 🎯 Architecture

```
Frontend (React)
    ↓ HTTP POST
app_simple.py (Minimal FastAPI Proxy)
    ↓ stream_query()
Your Vertex AI Agent (4021982748079030272)
    ↓ Returns events with state & text
app_simple.py parses
    ↓ Returns JSON
Frontend displays ✅
```

---

## 🔧 Setup (One-Time)

### 1. Verify `.env` File

Your `backend/.env` should have:
```bash
GCP_PROJECT_ID=integral-accord-472414-t0
GCP_LOCATION=us-central1
VERTEX_AGENT_RESOURCE_ID=projects/integral-accord-472414-t0/locations/us-central1/reasoningEngines/4021982748079030272
```

### 2. Verify Authentication

```powershell
gcloud auth application-default login
```

Credentials will be saved to:
```
C:\Users\raraja\AppData\Roaming\gcloud\application_default_credentials.json
```

---

## 🚀 Start Your Application

### Option 1: Using Batch File (Easiest)

**Terminal 1 - Backend:**
```powershell
cd backend
.\start_backend.bat
```

**Terminal 2 - Frontend:**
```powershell
cd frontend
npm run dev
```

### Option 2: Using Python Directly

**Terminal 1 - Backend:**
```powershell
cd backend
python app_simple.py
```

**Terminal 2 - Frontend:**
```powershell
cd frontend
npm run dev
```

---

## 🧪 Test Your Setup

### 1. Check Backend Health

Open browser: **http://127.0.0.1:8000**

Should show:
```json
{
  "status": "healthy",
  "agent_connected": true,
  "resource_id": "projects/.../reasoningEngines/4021982748079030272"
}
```

### 2. Check API Documentation

Open: **http://127.0.0.1:8000/docs**

You'll see:
- `POST /api/v1/reasoning/query` - Main endpoint
- `GET /api/v1/reasoning/stream` - SSE streaming (optional)

### 3. Test in Frontend

1. Go to **http://localhost:5173**
2. Fill in trip details:
   - From: Delhi
   - To: Mumbai
   - Dates: Nov 20-25
   - Travelers: 2
   - Budget: Mid-Range
3. Click "Generate Trip"

**Watch Backend Terminal:**
```
📝 Query: I need help planning a complete trip...
📊 State keys: ['flight', 'hotel']
✈️  Flights: 4
🏨 Hotels: 6
✅ Response: 450 chars
```

**Frontend Should Show:**
- ✅ Flight options with prices
- ✅ Hotel options with prices
- ✅ Can select and book

---

## 📊 What the Backend Does

**app_simple.py:**
1. Loads `.env` configuration
2. Connects to your Vertex AI agent at startup
3. Receives requests from frontend
4. Calls `remote_agent.stream_query()`
5. Parses events to extract:
   - Text responses
   - State data (flights, hotels, itinerary)
6. Returns structured JSON to frontend

**Key Code:**
```python
for event in remote_agent.stream_query(...):
    # Extract state updates
    if 'actions' in event and 'state_delta' in event['actions']:
        state_data.update(state_delta)
    
    # Extract text
    if 'content' in event and 'parts' in event['content']:
        text_parts.append(part['text'])
```

---

## 🔍 Debugging

### Backend Logs Show:

**Successful Query:**
```
📝 Query: I need help planning...
📊 State keys: ['flight']
📊 State keys: ['hotel']
✈️  Flights: 4
🏨 Hotels: 6
✅ Response: 450 chars
```

**Missing Data:**
```
📝 Query: I need help planning...
📊 State keys: []
✅ Response: 39 chars
```

**If you see short responses with no state:**
- Agent is responding but not triggering sub-agents
- Check prompt format in frontend
- May need to adjust agent deployment

---

## 🆚 Comparison

| Feature | Old (main.py + vertex_adk_service.py) | New (app_simple.py) |
|---------|---------------------------------------|---------------------|
| Lines of Code | ~400+ | ~200 |
| Files | 5+ files | 1 file |
| Complexity | High | Low |
| Session Management | Custom | Built-in |
| State Parsing | Complex | Simple |
| Debugging | Hard | Easy |
| Maintenance | Difficult | Simple |

---

## ✅ Success Criteria

### Backend Healthy:
- ✅ Shows "agent_connected": true
- ✅ Logs show state keys
- ✅ Returns flights and hotels

### Frontend Working:
- ✅ Displays flight options
- ✅ Displays hotel options
- ✅ Booking flow completes
- ✅ Total cost calculates

---

## 🚨 Troubleshooting

### "Agent not available"
```powershell
# Check if agent exists
gcloud ai reasoning-engines describe 4021982748079030272 --project=integral-accord-472414-t0 --location=us-central1
```

### "401 UNAUTHENTICATED"
```powershell
# Re-authenticate
gcloud auth application-default login
```

### "No state data returned"
- Agent is working but prompt might need adjustment
- Check backend logs for actual response text
- Agent might need redeployment with correct structure

---

## 📁 File Structure

```
backend/
├── .env                    # Configuration (your agent ID here)
├── app_simple.py          # ⭐ Main backend (NEW - use this)
├── start_backend.bat      # Quick start script
├── main.py                # Old approach (deprecated)
└── app/
    └── (old files - can be ignored)

frontend/
├── src/
│   └── pages/
│       └── TravelPlannerDashboard.tsx  # Frontend UI
└── package.json
```

---

## 🎯 Next Steps

1. ✅ Start backend: `python app_simple.py`
2. ✅ Start frontend: `npm run dev`
3. ✅ Test query in browser
4. ✅ Verify flights + hotels appear
5. 🎉 Complete booking flow!

**The system is now much simpler and easier to debug!**
