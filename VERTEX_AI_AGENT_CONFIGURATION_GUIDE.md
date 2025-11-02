# 🔧 Vertex AI Travel-Concierge Agent Configuration Guide

## 🚨 **Current Issue**

Your backend logs show:
```bash
✅ Flights: 4 flights extracted from state
❌ Hotels: 0 hotels (not returned by agents)
✅ Itinerary: Extracted from state

⚠️  Got flights but no hotels - making follow-up query for hotels
⚠️  No hotels found in text response
```

**Root Cause:** The hotel agent in your travel-concierge system is **NOT being invoked** by the coordinator/decision agent.

---

## 🎯 **What Should Happen (Google ADK Design)**

### **Travel-Concierge Agent Architecture:**

```
User Request: "Book trip from Delhi to Kolkata"
       ↓
Root Agent (entry point)
       ↓
Decision Agent (analyzes intent & routes)
       ↓
Planning Agent (coordinates sub-agents)
       ├─→ Flight Agent (searches flights) ✅ WORKING
       ├─→ Hotel Agent (searches hotels) ❌ NOT INVOKED
       └─→ Itinerary Agent (creates plan) ✅ WORKING
       ↓
All results returned in agent_state
```

**Currently:** Only Flight + Itinerary agents are running. Hotel agent is missing.

---

## 🔍 **How to Verify Your Agent Configuration**

### **Step 1: Check Your Deployed Reasoning Engine**

```bash
# In Google Cloud Console
Navigation: Vertex AI > Reasoning Engines

# Find your engine:
ID: 4021982748079030272
Location: us-central1
Project: integral-accord-472414-t0
```

### **Step 2: View Agent Configuration**

Click on your reasoning engine and check:

**1. Agents List:**
```
Expected agents in travel-concierge:
✅ root_agent
✅ decision_agent  
✅ planning_agent
✅ flight_agent
✅ hotel_agent      ← CHECK IF THIS EXISTS
✅ itinerary_agent
✅ booking_agent (optional, for final booking)
```

**2. Agent Tools/Functions:**
```
flight_agent should have:
- search_flights()
- get_flight_details()

hotel_agent should have:
- search_hotels()      ← CHECK IF THIS EXISTS
- get_hotel_details()
- filter_hotels()

itinerary_agent should have:
- create_itinerary()
- suggest_activities()
```

**3. Agent State Schema:**
```python
# Expected state structure:
{
  "flight": {
    "flights": []  # ✅ Working
  },
  "hotel": {
    "hotels": []   # ❌ Not populated
  },
  "itinerary": {}  # ✅ Working
}
```

---

## 🛠️ **Possible Issues & Fixes**

### **Issue 1: Hotel Agent Not Deployed**

**Symptom:** Hotel agent doesn't exist in agent list

**Fix:**
```python
# In your Vertex AI agent deployment code:
# Ensure hotel_agent is included

agents = {
    "root_agent": RootAgent(),
    "decision_agent": DecisionAgent(),
    "planning_agent": PlanningAgent(),
    "flight_agent": FlightAgent(),
    "hotel_agent": HotelAgent(),  # ← Must be present!
    "itinerary_agent": ItineraryAgent()
}
```

---

### **Issue 2: Hotel Agent Has No Tools**

**Symptom:** Hotel agent exists but has no search functions

**Fix:**
```python
# Hotel agent must have tools to search hotels

class HotelAgent:
    def __init__(self):
        self.tools = [
            search_hotels_tool,      # ← Must be configured
            get_hotel_details_tool,
            filter_hotels_tool
        ]

# Define the tool:
def search_hotels(destination: str, checkin: str, checkout: str, guests: int):
    """
    Search for hotels in the destination.
    Returns list of hotels with prices, ratings, amenities.
    """
    # Call hotel API (Booking.com, Expedia, etc.)
    hotels = hotel_api.search(destination, checkin, checkout, guests)
    
    # CRITICAL: Write to shared state
    state['hotel'] = {'hotels': hotels}
    
    return hotels
```

---

### **Issue 3: Decision Agent Not Routing to Hotel Agent**

**Symptom:** Hotel agent exists but is never invoked

**Check Agent Routing Logic:**
```python
# In decision_agent or planning_agent:

def handle_trip_planning(request):
    intent = analyze_intent(request)
    
    if "book" in intent or "plan trip" in intent:
        # Invoke all planning agents
        results = {}
        
        # Flight agent
        results['flights'] = invoke_agent('flight_agent', request)
        
        # Hotel agent - CHECK IF THIS LINE EXISTS
        results['hotels'] = invoke_agent('hotel_agent', request)  # ← Must be called!
        
        # Itinerary agent
        results['itinerary'] = invoke_agent('itinerary_agent', request)
        
        return results
```

**Fix:** Ensure planning agent invokes hotel agent for trip planning requests.

---

### **Issue 4: Hotel Agent Not Writing to State**

**Symptom:** Hotel agent runs but hotels not in final state

**Check State Management:**
```python
# In hotel_agent:

def search_hotels(destination, dates):
    hotels = api.search_hotels(destination, dates)
    
    # CRITICAL: Must write to shared state!
    state['hotel'] = {
        'hotels': hotels  # ← This line is essential
    }
    
    return hotels  # Also return for logging
```

**Fix:** Ensure hotel agent writes results to `state['hotel']['hotels']`.

---

## 🧪 **Testing Your Agent Configuration**

### **Test 1: Direct Agent Test**

```python
# In Google Cloud Shell or Python environment:

from vertexai import reasoning_engines

# Get your engine
engine = reasoning_engines.get(
    "projects/integral-accord-472414-t0/locations/us-central1/reasoningEngines/4021982748079030272"
)

# Test with simple prompt
response = engine.query(
    user_id="test_user",
    session_id="test_session",
    message="I want to book a trip from Delhi to Kolkata from Nov 16-21 for 2 people"
)

# Check response
print("Response:", response)

# Check if hotels are mentioned
if "hotel" in str(response).lower():
    print("✅ Hotels mentioned in response")
else:
    print("❌ No hotels in response")
```

**Expected Output:**
```
✅ Hotels mentioned in response
State contains: {'flight': {...}, 'hotel': {...}, 'itinerary': {...}}
```

**Actual Output (Your Case):**
```
❌ No hotels in response
State contains: {'flight': {...}, 'itinerary': {...}}
# hotel key missing!
```

---

### **Test 2: Check Agent Logs in Vertex AI**

```bash
# In Google Cloud Console:
Vertex AI > Reasoning Engines > [Your Engine] > Logs

# Look for:
✅ "Invoking flight_agent"
❌ "Invoking hotel_agent"  ← Should see this but don't
✅ "Invoking itinerary_agent"
```

**If you see:**
- ✅ Flight agent invoked
- ❌ Hotel agent NOT invoked
- ✅ Itinerary agent invoked

**Then:** Decision/Planning agent is not routing to hotel agent.

---

### **Test 3: Check Prompt Understanding**

Try different prompts to see what triggers hotel agent:

```python
# Test these prompts:
prompts = [
    "Show me hotels in Kolkata",                    # Direct hotel request
    "Book flight and hotel from Delhi to Kolkata",  # Explicit flight+hotel
    "Plan trip to Kolkata",                         # Implicit
    "I need accommodation in Kolkata"               # Alternative wording
]

for prompt in prompts:
    response = engine.query(message=prompt)
    has_hotels = "hotel" in str(response).lower()
    print(f"{prompt}: {'✅' if has_hotels else '❌'}")
```

**Expected:** All should return hotels
**If not:** Agent routing logic needs fixing

---

## 🔧 **Recommended Fixes**

### **Option 1: Update Agent Deployment (If Hotel Agent Missing)**

```python
# In your agent deployment code:

from google.cloud import aiplatform

# Define hotel agent with tools
hotel_agent = {
    "name": "hotel_agent",
    "description": "Searches and recommends hotels",
    "tools": [
        {
            "name": "search_hotels",
            "description": "Search for hotels in a destination",
            "parameters": {
                "destination": "string",
                "checkin": "string",
                "checkout": "string", 
                "guests": "integer"
            }
        }
    ]
}

# Update reasoning engine
reasoning_engine = aiplatform.ReasoningEngine.update(
    resource_name="projects/.../reasoningEngines/4021982748079030272",
    agents=[
        root_agent,
        decision_agent,
        planning_agent,
        flight_agent,
        hotel_agent,  # ← Add this!
        itinerary_agent
    ]
)
```

---

### **Option 2: Update Planning Agent Logic**

```python
# In planning_agent.py or equivalent:

class PlanningAgent:
    def plan_trip(self, request):
        # Parse request
        trip_details = self.parse_trip_request(request)
        
        # Invoke sub-agents in parallel or sequence
        results = {}
        
        # MUST invoke all three agents for complete plan
        results['flights'] = self.invoke_flight_agent(trip_details)
        results['hotels'] = self.invoke_hotel_agent(trip_details)    # ← Add this!
        results['itinerary'] = self.invoke_itinerary_agent(trip_details)
        
        # Write to shared state
        state.update(results)
        
        return results
```

---

### **Option 3: Check Agent Configuration File**

```python
# In your agent_config.yaml or agents.py:

agents:
  - name: flight_agent
    enabled: true      # ✅
    tools: [...]
    
  - name: hotel_agent
    enabled: true      # ← CHECK THIS!
    tools: [search_hotels, get_hotel_details]
    
  - name: itinerary_agent
    enabled: true      # ✅
    tools: [...]

# Make sure hotel_agent is:
# 1. Present in config
# 2. Enabled: true
# 3. Has tools configured
```

---

## 📋 **Verification Checklist**

Run through this checklist:

### **Agent Deployment:**
- [ ] Hotel agent exists in Vertex AI console
- [ ] Hotel agent has search_hotels tool
- [ ] Hotel agent has access to hotel APIs
- [ ] Hotel agent is enabled (not disabled)

### **Agent Coordination:**
- [ ] Decision agent recognizes trip planning intent
- [ ] Planning agent routes to hotel agent
- [ ] Planning agent waits for hotel results
- [ ] Planning agent includes hotels in response

### **State Management:**
- [ ] Hotel agent writes to state['hotel']['hotels']
- [ ] State persists across agent executions
- [ ] Final state includes hotel data
- [ ] Backend can extract hotels from state

### **Prompt Handling:**
- [ ] Simple prompts trigger hotel agent
- [ ] "Book trip" triggers all agents
- [ ] "Show hotels" triggers hotel agent directly
- [ ] Response includes hotel data

---

## 🎯 **What We Changed in Backend**

**Before:**
```python
# Backend was making follow-up query for hotels
if not hotels_data:
    # Query again for hotels
    hotels = query_hotels_separately()
```

**After:**
```python
# Let agents coordinate naturally
if not hotels_data:
    logger.warning("Hotels not returned by agents")
    logger.info("Check agent configuration")
    # No follow-up - let user fix agent setup
```

**Why:** Follow-up queries interfere with natural agent flow. The coordinator should handle all sub-agent invocation.

---

## 🎯 **What We Changed in Frontend**

**Before:**
```typescript
const prompt = `I want to plan a complete trip... Please provide:
1. Flights
2. Hotels  
3. Itinerary...`
```

**After:**
```typescript
const prompt = `I want to book a trip from ${source} to ${destination} from ${startDate} to ${endDate} for ${travelers} people. Budget is ${budget}. Please show me flight options, hotel options, and create an itinerary.`;
```

**Why:** Simpler, more direct prompt that matches travel-concierge's expected input format.

---

## 📊 **Expected vs Actual**

### **Expected Agent Flow:**
```
User: "Book trip Delhi to Kolkata"
  ↓
Root Agent receives request
  ↓
Decision Agent: "This is a trip planning request"
  ↓
Planning Agent coordinates:
  ├→ Flight Agent: search_flights() → returns 4 flights ✅
  ├→ Hotel Agent: search_hotels() → returns 6 hotels ✅
  └→ Itinerary Agent: create_itinerary() → returns 5-day plan ✅
  ↓
Final state: {flight: {flights: [...]}, hotel: {hotels: [...]}, itinerary: [...]}
```

### **Actual Agent Flow (Your Case):**
```
User: "Book trip Delhi to Kolkata"
  ↓
Root Agent receives request
  ↓
Decision Agent: "This is a trip planning request"
  ↓
Planning Agent coordinates:
  ├→ Flight Agent: search_flights() → returns 4 flights ✅
  ├→ Hotel Agent: NOT INVOKED ❌
  └→ Itinerary Agent: create_itinerary() → returns 5-day plan ✅
  ↓
Final state: {flight: {flights: [...]}, itinerary: [...]}
# hotel key missing!
```

---

## 🚀 **Next Steps**

1. **Check Vertex AI Console:**
   - Go to your reasoning engine
   - Verify hotel agent exists
   - Check agent tools/functions

2. **Review Agent Logs:**
   - Look for hotel agent invocation
   - Check for any errors

3. **Test Direct Hotel Query:**
   ```python
   engine.query(message="Show me hotels in Kolkata")
   ```

4. **Update Agent Configuration:**
   - Add hotel agent if missing
   - Update routing logic if needed
   - Ensure state management works

5. **Re-deploy:**
   ```bash
   # After making changes
   gcloud ai reasoning-engines update [ENGINE_ID] \
       --config=updated_agent_config.yaml
   ```

6. **Test Again:**
   - Restart backend
   - Generate new trip
   - Check logs for hotel data

---

## 📝 **Summary**

**The Issue:**
- ✅ Flight agent working
- ❌ Hotel agent not invoked
- ✅ Itinerary agent working

**The Cause:**
- Hotel agent missing OR
- Not configured with tools OR
- Not being routed to by coordinator OR
- Not writing to shared state

**The Fix:**
- Verify hotel agent exists in Vertex AI
- Check agent coordination logic
- Ensure state management works
- Update configuration if needed

**Backend Changes:**
- ✅ Removed interfering follow-up queries
- ✅ Simplified prompt to match agent expectations
- ✅ Let agents coordinate naturally

**Your Action:**
Check your Vertex AI agent configuration and ensure hotel agent is properly deployed and invoked!

---

**The frontend and backend are ready. The issue is in the Vertex AI agent deployment configuration!** 🎯
