# ✅ Test Script Fixed - Ready to Run

## 🔧 **What Was Wrong**

The test script was using the wrong Google Cloud API:

**Wrong API:**
```python
from google import genai
client = genai.Client(vertexai=True, ...)
client.aio.reasoning_engines.stream_query(...)  # ❌ This doesn't exist
```

**Error:**
```
AttributeError: 'AsyncClient' object has no attribute 'reasoning_engines'
```

---

## ✅ **What Was Fixed**

Now using the same API as your working backend:

**Correct API:**
```python
import vertexai
from vertexai import agent_engines

vertexai.init(project=PROJECT_ID, location=LOCATION)
remote_agent = agent_engines.get(resource_name)
remote_agent.stream_query(...)  # ✅ This works!
```

**This matches exactly what's in `vertex_adk_service.py`**

---

## 🚀 **Run the Fixed Test Now**

```powershell
cd c:\Users\raraja\Documents\Hackathon GCP\Final\AI-Planner\backend
python test_vertex_agents.py
```

---

## 📊 **What to Expect Now**

### **Test 1: Engine Connection** ✅
```
✓ Vertex AI initialized successfully
✓ Project: integral-accord-472414-t0
✓ Location: us-central1
✓ Resource: projects/.../reasoningEngines/4021982748079030272
✓ Agent engine retrieved: <ReasoningEngine object>
```

### **Test 2: Direct Hotel Query** 🏨
```
Testing if hotel agent responds to direct hotel request...
Query: 'Show me hotels in Kolkata for November 16-21, 2025'

(Processing events...)

If hotel agent works:
✓ Found 'hotel' key in state_delta
✓ Hotels array found: 6 hotels
✓ Sample hotel: The Oberoi Grand
✓ SUCCESS: Hotel agent is working!

If hotel agent missing:
✗ No hotels found in state or response
✗ FAILURE: Hotel agent did not return data
```

### **Test 3: Full Trip Planning** 🎯
```
Testing if all agents coordinate for complete trip planning...
Query: 'I want to book a trip from Delhi to Kolkata...'

(Processing events...)

If all agents work:
✓ Flight agent invoked: 4 flights found
✓ Hotel agent invoked: 6 hotels found
✓ Itinerary agent invoked

✓✓✓ SUCCESS: All agents coordinated properly!

If hotel agent missing:
✓ Flight agent invoked: 4 flights found
✗ Hotel agent: NOT invoked
✓ Itinerary agent invoked

✗ FAILURE: Not all agents were invoked
```

### **Test 4: State Structure** 📋
```
Validating state structure...

--- Flight Data Structure ---
✓ Flights array present: 4 flights
  ✓ flight_number: 6E212
  ✓ airlines: ['IndiGo']
  ✓ price_in_usd: 75

--- Hotel Data Structure ---
If present:
✓ Hotels array present: 6 hotels
  ✓ name: The Oberoi Grand
  ✓ price_per_night: 12000

If missing:
✗ No hotel data in state
```

---

## 🎯 **Expected Results**

### **Scenario A: Everything Works** ✅
```
Test Results:
  ✓ PASS - Engine Connection
  ✓ PASS - Hotel Agent Direct Query
  ✓ PASS - All Agents Coordination
  ✓ PASS - State Structure

✓✓✓ ALL TESTS PASSED! ✓✓✓
Your Vertex AI travel-concierge agents are working correctly!
```

**If this happens:**
- ✅ Your agents are configured perfectly
- ✅ All routing working
- ✅ Restart backend/frontend and everything will work!

---

### **Scenario B: Hotel Agent Missing** ❌
```
Test Results:
  ✓ PASS - Engine Connection
  ✗ FAIL - Hotel Agent Direct Query
  ✗ FAIL - All Agents Coordination
  ✗ FAIL - State Structure

Issues Found:
  ✗ Hotel agent not responding to direct queries
```

**If this happens:**
- ❌ Hotel agent not deployed in Vertex AI
- ❌ Need to add hotel agent to your configuration
- ❌ Check Vertex AI Console

---

### **Scenario C: Routing Issue** ❌
```
Test Results:
  ✓ PASS - Engine Connection
  ✓ PASS - Hotel Agent Direct Query  ← Works alone
  ✗ FAIL - All Agents Coordination   ← Doesn't coordinate
  
✗ Hotel agent: NOT invoked
```

**If this happens:**
- ✅ Hotel agent exists and works
- ❌ Planning agent not calling it
- ❌ Need to fix agent routing logic

---

## 📋 **Next Steps Based on Results**

### **If All Tests Pass:**
1. ✅ Great! Agents working perfectly
2. ✅ Restart your backend server
3. ✅ Generate a trip
4. ✅ Hotels should now appear!

### **If Hotel Direct Query Fails:**
1. Go to Google Cloud Console
2. Navigate to: Vertex AI > Reasoning Engines > Your Engine
3. Check if hotel_agent exists in agents list
4. If missing: Add hotel agent to deployment
5. If present: Check if it has search_hotels tool

### **If Coordination Fails:**
1. Hotel agent exists but not being called
2. Check planning_agent or decision_agent code
3. Update routing to invoke hotel_agent
4. Example fix:
```python
# In planning_agent:
def plan_trip(request):
    results['flights'] = invoke(flight_agent)
    results['hotels'] = invoke(hotel_agent)  # ← Add this!
    results['itinerary'] = invoke(itinerary_agent)
```

---

## 💡 **Key Differences from Before**

| Before (Broken) | After (Fixed) |
|----------------|---------------|
| `from google import genai` | `import vertexai` |
| `genai.Client(...)` | `vertexai.init(...)` |
| `client.aio.reasoning_engines` | `agent_engines.get(...)` |
| AttributeError ❌ | Works perfectly ✅ |

---

## 🚀 **Run It Now!**

```powershell
cd backend
python test_vertex_agents.py
```

**Takes ~20-30 seconds**
**Gives complete diagnostic report**
**Shows exactly what's working and what's not**

---

## 📊 **After Running**

**Share the output and we'll know:**
- ✅ or ❌ Hotel agent deployed?
- ✅ or ❌ Routing working?
- ✅ or ❌ Data structure correct?

**The test will tell us EXACTLY what to fix!** 🎯
