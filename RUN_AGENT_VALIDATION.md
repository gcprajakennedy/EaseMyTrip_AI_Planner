# 🧪 Vertex AI Agent Validation Test

## 🎯 **What This Does**

This test script directly queries your Vertex AI Reasoning Engine to validate:
1. ✅ Engine connection
2. ✅ Hotel agent responds to direct queries
3. ✅ All agents coordinate during trip planning
4. ✅ State structure matches expected format

---

## 🚀 **How to Run**

### **Step 1: Navigate to Backend Directory**
```powershell
cd c:\Users\raraja\Documents\Hackathon GCP\Final\AI-Planner\backend
```

### **Step 2: Activate Virtual Environment (if you have one)**
```powershell
# If you're using a virtual environment
.\venv\Scripts\activate
```

### **Step 3: Run the Test**
```powershell
python test_vertex_agents.py
```

---

## 📊 **What to Expect**

### **Test 1: Engine Connection**
```
================================================================================
  TEST 1: Engine Connection
================================================================================

✓ Client initialized successfully
✓ Project: integral-accord-472414-t0
✓ Location: us-central1
✓ Resource: projects/.../reasoningEngines/4021982748079030272
```

**Expected:** All checkmarks ✓

---

### **Test 2: Direct Hotel Query**
```
================================================================================
  TEST 2: Direct Hotel Agent Query
================================================================================

Testing if hotel agent responds to direct hotel request...
Query: 'Show me hotels in Kolkata for November 16-21, 2025'

✓ Found 'hotel' key in state_delta
✓ Hotels array found: 6 hotels
✓ Sample hotel: The Oberoi Grand
✓ Hotels mentioned in text response

✓ Hotel data in final agent_state
✓ Final hotel count: 6

--- RESULTS ---
✓ SUCCESS: Hotel agent is working!
✓ Hotels were found in the response
```

**What It Tests:**
- Does hotel agent exist?
- Does it respond to direct hotel queries?
- Does it return structured hotel data?

**If You See:**
```
✗ FAILURE: Hotel agent did not return data
✗ No hotels found in state or response
```

**Then:** Hotel agent is missing or not configured properly.

---

### **Test 3: Complete Trip Planning**
```
================================================================================
  TEST 3: Complete Trip Planning (All Agents)
================================================================================

Testing if all agents coordinate for complete trip planning...
Query: 'I want to book a trip from Delhi to Kolkata...'

✓ Flight agent invoked: 4 flights found
✓ Hotel agent invoked: 6 hotels found
✓ Itinerary agent invoked

--- FINAL STATE CHECK ---
✓ Flight data in final state: True
✓ Hotel data in final state: True
✓ Itinerary data in final state: True

--- COORDINATION TEST RESULTS ---
✓✓✓ SUCCESS: All agents coordinated properly!
✓ Flight agent: Working
✓ Hotel agent: Working
✓ Itinerary agent: Working
```

**What It Tests:**
- Are all agents invoked for trip planning?
- Do they coordinate properly?
- Is data from all agents in final state?

**If You See:**
```
✗ FAILURE: Not all agents were invoked
✓ Flight agent: Invoked
✗ Hotel agent: NOT invoked
✓ Itinerary agent: Invoked
```

**Then:** Planning agent is not routing to hotel agent.

---

### **Test 4: State Structure Validation**
```
================================================================================
  TEST 4: Agent State Structure Validation
================================================================================

Validating state structure matches travel-concierge design...

--- Flight Data Structure ---
✓ Flights array present: 4 flights
✓ Sample flight keys: ['flight_number', 'airlines', 'price_in_usd', 'departure', 'arrival', ...]
  ✓ flight_number: 6E212
  ✓ airlines: ['IndiGo']
  ✓ price_in_usd: 75
  ✓ departure: {...}
  ✓ arrival: {...}

--- Hotel Data Structure ---
✓ Hotels array present: 6 hotels
✓ Sample hotel keys: ['name', 'price_per_night', 'rating', 'location', ...]
  ✓ name: The Oberoi Grand
  ✓ price_per_night: 12000
  ✓ rating: 4.5
  ✓ location: Kolkata Central

--- Itinerary Data Structure ---
✓ Itinerary present: dict
✓ Itinerary is a dict with keys: ['day1', 'day2', 'day3', ...]

--- STRUCTURE VALIDATION RESULTS ---
✓ State structure is valid and complete
```

**What It Tests:**
- Is data structured correctly?
- Are all required fields present?
- Does it match travel-concierge design?

---

### **Final Summary**
```
================================================================================
  FINAL VALIDATION SUMMARY
================================================================================

Test Results:
  ✓ PASS - Engine Connection
  ✓ PASS - Hotel Agent Direct Query
  ✓ PASS - All Agents Coordination
  ✓ PASS - State Structure

================================================================================
✓✓✓ ALL TESTS PASSED! ✓✓✓
Your Vertex AI travel-concierge agents are working correctly!
All agents coordinate properly and return structured data.
================================================================================
```

---

## ❌ **If Tests Fail**

### **Scenario 1: Hotel Agent Not Found**
```
✗ FAIL - Hotel Agent Direct Query
✗ FAILURE: Hotel agent did not return data
```

**Issue:** Hotel agent doesn't exist or has no tools

**Fix:**
1. Check Vertex AI Console → Your reasoning engine
2. Verify hotel agent is in the agents list
3. Ensure hotel agent has `search_hotels` tool
4. Re-deploy with hotel agent included

---

### **Scenario 2: Hotel Agent Not Invoked**
```
✓ PASS - Hotel Agent Direct Query  (works alone)
✗ FAIL - All Agents Coordination   (doesn't coordinate)

✗ Hotel agent: NOT invoked
```

**Issue:** Planning agent not routing to hotel agent

**Fix:**
1. Check planning_agent or decision_agent code
2. Ensure it invokes hotel_agent for trip planning
3. Update agent routing logic:
```python
def plan_trip(request):
    results['flights'] = invoke(flight_agent)
    results['hotels'] = invoke(hotel_agent)  # ← Add this!
    results['itinerary'] = invoke(itinerary_agent)
```

---

### **Scenario 3: State Structure Wrong**
```
✓ PASS - All Agents Coordination
✗ FAIL - State Structure

✗ price_per_night: MISSING
```

**Issue:** Agents not writing data in expected format

**Fix:**
1. Update agent to write correct field names
2. Ensure state schema matches:
```python
state['hotel'] = {
    'hotels': [
        {
            'name': 'Hotel Name',
            'price_per_night': 12000,  # Not 'price' or 'cost'
            'rating': 4.5,
            'location': 'Area'
        }
    ]
}
```

---

## 🔍 **Interpreting Results**

### **All Tests Pass** ✅
```
✓✓✓ ALL TESTS PASSED! ✓✓✓
```
**Your setup is perfect!** All agents working, coordination correct, data structured properly.

**Action:** Your frontend should now work perfectly. Just restart and test.

---

### **Hotel Direct Query Fails** ❌
```
✗ FAIL - Hotel Agent Direct Query
```
**Hotel agent doesn't exist or is misconfigured.**

**Action:** 
1. Check Vertex AI Console
2. Verify hotel agent deployment
3. Add/fix hotel agent configuration

---

### **Coordination Fails** ❌
```
✓ PASS - Hotel Agent Direct Query
✗ FAIL - All Agents Coordination
```
**Hotel agent works but planning agent doesn't call it.**

**Action:**
1. Update planning/decision agent routing
2. Ensure trip planning intent triggers all agents
3. Test coordination logic

---

### **Structure Wrong** ❌
```
✓ PASS - All Agents Coordination
✗ FAIL - State Structure
```
**Agents work but data format is wrong.**

**Action:**
1. Update agent output format
2. Fix field names (e.g., price_in_usd, price_per_night)
3. Ensure state schema consistency

---

## 📝 **Quick Reference**

### **Command:**
```powershell
cd backend
python test_vertex_agents.py
```

### **Duration:**
- Test 1: ~2 seconds
- Test 2: ~5-10 seconds
- Test 3: ~10-15 seconds
- Test 4: ~1 second
- **Total: ~20-30 seconds**

### **Requirements:**
- Python 3.8+
- `google-genai` package installed
- Valid GCP credentials
- Access to Vertex AI Reasoning Engine

---

## 🎯 **What This Tells Us**

| Test Result | Meaning | Your Action |
|------------|---------|-------------|
| All Pass ✅ | Everything working perfectly | Use the app! |
| Test 2 Fails ❌ | Hotel agent missing | Deploy hotel agent |
| Test 3 Fails ❌ | Routing broken | Fix agent coordination |
| Test 4 Fails ❌ | Data format wrong | Update state schema |

---

## 🚀 **After Running**

### **If All Tests Pass:**
1. ✅ Restart your backend
2. ✅ Restart your frontend
3. ✅ Generate a trip
4. ✅ Everything should work!

### **If Tests Fail:**
1. Read the specific failure message
2. Follow the fix instructions
3. Update Vertex AI configuration
4. Run test again
5. Repeat until all pass

---

## 💡 **Pro Tips**

**Save Test Output:**
```powershell
python test_vertex_agents.py > test_results.txt
```

**Run Specific Test:**
```python
# Edit test_vertex_agents.py
# Comment out tests you don't need:

# test_direct_hotel_query(client, resource_name)  # Skip this
test_full_trip_planning(client, resource_name)  # Run only this
```

**Verbose Output:**
The test automatically prints detailed information. No need for verbose flags!

---

## 📞 **Need Help?**

**Test output shows exactly what's wrong:**
- ✗ Lines tell you what failed
- ✓ Lines tell you what works
- → Lines tell you what to do

**Common Issues:**
1. Hotel agent not deployed → Deploy it
2. Routing not working → Fix planning agent
3. Data format wrong → Update state schema
4. Connection failed → Check GCP credentials

---

**Run this test now to validate your Vertex AI setup!** 🎯
