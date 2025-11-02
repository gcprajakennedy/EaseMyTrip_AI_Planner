# 🎯 Google ADK Travel-Concierge Integration Guide

## 📚 **Architecture Understanding**

Your Vertex AI engine is hosting the **Google ADK travel-concierge** sample from:
https://github.com/google/adk-samples/tree/main/python/agents/travel-concierge

This multi-agent system has:
- **Coordinator Agent**: Routes requests to specialized agents
- **Flight Agent**: Searches and returns flight options
- **Hotel Agent**: Searches and returns hotel options  
- **Itinerary Agent**: Creates day-by-day travel plans
- **Booking Agent**: Handles final booking confirmations

---

## ✅ **CRITICAL FIXES IMPLEMENTED**

### **Fix 1: Dual State Extraction Strategy**

**File:** `backend/app/services/vertex_adk_service.py`

**Problem:** Travel-concierge agents may populate state in:
1. Individual `state_delta` events (per agent execution)
2. Final accumulated `agent_state` (after all agents complete)

**Solution:** Extract from BOTH locations:

```python
# During event stream - capture from state_delta
for event in self.remote_agent.stream_query(...):
    if 'state_delta' in event['actions']:
        state_delta = event['actions']['state_delta']
        agent_state.update(state_delta)
        
        # Extract flights from delta
        if 'flight' in state_delta:
            flights_data = state_delta['flight']['flights']

# After stream completes - extract from final agent_state
if not flights_data and agent_state:
    if 'flights' in agent_state:
        flights_data = agent_state['flights']
    elif 'flight' in agent_state:
        flights_data = agent_state['flight']['flights']
```

**Why:** Travel-concierge agents coordinate asynchronously. Data might appear in final state even if not captured during streaming.

---

### **Fix 2: Natural Prompt for Agent Routing**

**File:** `frontend/src/pages/TravelPlannerDashboard.tsx`

**Changed From:** Prescriptive prompt with strict requirements
**Changed To:** Natural request that lets agents route automatically

**New Prompt:**
```javascript
I need help planning a complete trip from Mumbai to Chennai.

Trip Details:
- Travelers: 2 people
- Dates: Nov 10-14, 2025 (4 days)
- Budget: Mid-Range
- Interests: Culture, Food

Please help me find:
1. Flight options from Mumbai to Chennai
2. Hotel accommodations in Chennai
3. A day-by-day itinerary for my 4-day trip

I need all three components (flights, hotels, and itinerary) to complete my travel plan.
```

**Why:** Travel-concierge coordinator automatically routes to appropriate agents based on natural language intent.

---

### **Fix 3: Flexible Price Field Handling**

**File:** `frontend/src/components/FlightCard.tsx`

**Problem:** Travel-concierge agents may use different field names for prices:
- `price`
- `price_in_usd`
- `cost`
- `price_per_person`

**Solution:**
```tsx
const getPrice = () => {
  const flightAny = flight as any;
  return flightAny.price_in_usd || 
         flightAny.price || 
         flightAny.cost || 
         flightAny.price_per_person || 0;
};
```

**Result:** UI displays prices correctly regardless of field name!

---

### **Fix 4: Removed Booking Agent Interference**

**File:** `frontend/src/pages/TravelPlannerDashboard.tsx`

**Problem:** Booking confirmation was triggering booking_agent during trip planning phase

**Solution:** Made booking frontend-only:
```tsx
const confirmBooking = () => {
  // Frontend-only confirmation
  // Doesn't call backend, so booking_agent stays out of trip planning
  toast.success('🎉 Booking confirmed!');
};
```

**Why:** Booking agent should only be invoked for actual booking API calls, not during planning.

---

## 🔍 **Travel-Concierge State Structure**

Based on Google ADK samples, the state structure is:

```python
# Final agent_state structure
{
  'flight': {
    'flights': [
      {
        'flight_number': '6E214',
        'airlines': ['IndiGo'],
        'price': 5810,  # or 'price_in_usd'
        'departure': {
          'timestamp': '2025-11-10T08:30:00',
          'airport_code': 'BOM',
          'city_name': 'Mumbai'
        },
        'arrival': {
          'timestamp': '2025-11-10T10:30:00',
          'airport_code': 'MAA',
          'city_name': 'Chennai'
        },
        'number_of_stops': 0
      }
    ]
  },
  'hotel': {
    'hotels': [
      {
        'name': 'Hotel Name',
        'location': 'Area',
        'rating': 4.5,
        'price_per_night': 8000,
        'amenities': ['WiFi', 'Breakfast']
      }
    ]
  },
  'itinerary': [
    {
      'day': 1,
      'date': '2025-11-10',
      'activities': [...]
    }
  ]
}
```

---

## 🧪 **Testing with Travel-Concierge**

### **Step 1: Restart Backend**
```powershell
cd backend
python -m uvicorn main:app --reload --port 8000
```

### **Step 2: Restart Frontend**
```powershell
cd frontend
npm run dev
```

### **Step 3: Generate Trip**

Test Case:
```
Source: Mumbai
Destination: Chennai
Dates: Nov 10-14, 2025
Travelers: 2
Budget: Mid-Range
Interests: Culture, Food
```

### **Step 4: Check Logs**

**Backend Terminal - Look For:**

```bash
# Event streaming:
📦 Full state delta: {'flight': {'flights': [4 flights]}}
📦 Full state delta: {'hotel': {'hotels': [6 hotels]}}

# Final state extraction:
📊 Final agent_state keys: ['flight', 'hotel', 'itinerary']
📦 Final agent_state: {
  'flight': {'flights': [...]},
  'hotel': {'hotels': [...]},
  'itinerary': [...]
}

# Extraction success:
✈️  Extracted 4 flights from final agent_state['flight']
🏨 Extracted 6 hotels from final agent_state['hotel']
📅 Extracted itinerary from final agent_state

# Data returned:
📤 Returning 4 flights
📤 Returning 6 hotels
📤 Returning itinerary data
```

**Browser Console (F12) - Look For:**

```javascript
🔍 Backend Response: {
  flights: 4,  // Should be > 0
  hotels: 6,   // Should be > 0
  itinerary: 4,
  currency: "INR"
}

✈️  Flight price field check: {
  price_in_usd: undefined,
  price: 5810,  // ← Actual field
  cost: undefined,
  available_fields: ['flight_number', 'price', 'airlines', ...]
}
```

---

## 🎯 **Expected Agent Flow**

### **How Travel-Concierge Works:**

```
User Request: "Plan trip from Mumbai to Chennai"
       ↓
Coordinator Agent (analyzes intent)
       ↓
    ┌──┴──────────────┐
    ↓                 ↓
Flight Agent    Hotel Agent
 (searches)      (searches)
    ↓                 ↓
state['flight'] state['hotel']
    └──┬──────────────┘
       ↓
Itinerary Agent
 (creates plan)
       ↓
state['itinerary']
       ↓
Final Response to User
```

**Key Points:**
1. **Coordinator** decides which agents to call
2. **Specialized agents** execute in parallel or sequence
3. **Each agent** updates shared state
4. **Final state** contains all data
5. **Text response** provides user-facing summary

---

## 🔧 **How Our Integration Works**

### **Backend Flow:**

```python
1. Receive user prompt from frontend
2. Send to travel-concierge reasoning engine
3. Stream events from agents:
   - Capture state_delta from each agent execution
   - Accumulate into agent_state
   - Collect text responses
4. After stream completes:
   - Check agent_state for flights/hotels/itinerary
   - Extract from final state if not captured during streaming
   - Parse text if state is empty (fallback)
5. Return structured data to frontend
```

### **Frontend Flow:**

```typescript
1. User fills trip details
2. Send natural language prompt to backend
3. Receive response with structured data:
   - flights[]
   - hotels[]
   - itinerary[]
4. Display in beautiful UI:
   - FlightCard components
   - HotelCard components
   - Itinerary timeline
5. User selects options
6. Frontend-only booking confirmation
```

---

## 📊 **Diagnosis Guide**

### **Scenario A: State Populated Successfully**

**Backend Logs:**
```bash
📊 Final agent_state keys: ['flight', 'hotel', 'itinerary']
✈️  Extracted 4 flights from final agent_state['flight']
🏨 Extracted 6 hotels from final agent_state['hotel']
📤 Returning 4 flights
📤 Returning 6 hotels
```

**Result:** ✅ Everything working! UI should show all data.

---

### **Scenario B: State Empty, But Text Has Data**

**Backend Logs:**
```bash
📊 Final agent_state keys: []
📦 Final agent_state: {}
🔍 Attempting to extract flights from text...
✈️  Parsed 4 flights from text
🏨 Parsed 6 hotels from text
```

**Means:** Agents returning data in text format, not structured state.

**Fix Required:** Your travel-concierge deployment needs to enable state updates:
```python
# In agent code
state['flight'] = {'flights': flight_results}
state['hotel'] = {'hotels': hotel_results}
```

---

### **Scenario C: Only Flights, No Hotels**

**Backend Logs:**
```bash
✈️  Extracted 4 flights from final agent_state
⚠️  Got flights but no hotels - making follow-up query
🏨 Captured 6 hotels from follow-up query
```

**Means:** Hotel agent not being invoked in first request.

**Already Handled:** Backend automatically makes follow-up query for hotels.

---

### **Scenario D: Wrong Agent Routing**

**Backend Logs:**
```bash
📝 Response preview: I will transfer you to booking_agent...
```

**Means:** Coordinator routing to booking_agent instead of planning agents.

**Already Fixed:** 
1. Booking confirmation is frontend-only
2. Natural prompt clearly indicates planning phase

---

## 🐛 **Troubleshooting**

### **Issue: No Data in State or Text**

**Check:**
1. Are travel-concierge agents deployed correctly?
2. Do agents have access to search APIs?
3. Are agents configured to update state?

**Test Directly:**
```python
from vertexai import agent_engines

agent = agent_engines.get("projects/.../reasoningEngines/...")
result = agent.query(
    user_id="test",
    session_id="test_session",
    message="Find flights from Mumbai to Chennai"
)
print(result)
```

---

### **Issue: Price Field Mismatch**

**Check Browser Console:**
```javascript
✈️  Flight price field check: {
  price_in_usd: undefined,
  price: 5810,  ← HERE
  available_fields: [...]
}
```

**Already Fixed:** `getPrice()` checks all field names automatically.

---

### **Issue: Agents Not Coordinating**

**Check if all agents return:**
- ✅ Flights only = Flight agent working
- ❌ No hotels = Hotel agent not invoked or failing
- ❌ No itinerary = Itinerary agent not invoked

**Solution:** Ensure coordinator agent is routing to all required agents based on prompt.

---

## 📋 **Configuration Checklist**

For your Google ADK travel-concierge deployment:

**Agent State Management:**
- [ ] Agents write to shared state: `state['flight']`, `state['hotel']`
- [ ] State persists across agent executions in same session
- [ ] Final state accessible after all agents complete

**Agent Coordination:**
- [ ] Coordinator routes to flight + hotel + itinerary agents
- [ ] Booking agent only invoked for booking intent (not planning)
- [ ] Agents can execute in parallel or sequence

**Data Format:**
- [ ] Flights have: flight_number, airlines, price, departure, arrival
- [ ] Hotels have: name, location, rating, price_per_night, amenities
- [ ] Itinerary has: day-by-day activities with times

**API Access:**
- [ ] Flight agent has access to flight search APIs
- [ ] Hotel agent has access to hotel search APIs
- [ ] Agents return real data (not just mock responses)

---

## 🎉 **Success Criteria**

### **Backend Logs Should Show:**
```bash
✅ Session created
✅ Sending message to reasoning engine
✅ Multiple state_delta events captured
✅ Final agent_state populated with flight, hotel, itinerary
✅ Data extracted from final state
✅ Returning 4 flights, 6 hotels, itinerary
```

### **Frontend Console Should Show:**
```javascript
✅ Backend Response: {flights: 4, hotels: 6, itinerary: X}
✅ Sample flight with correct price field
✅ All data structures valid
```

### **UI Should Display:**
```
✅ Flight cards with correct ₹5,810 formatting
✅ Hotel cards with names, prices, images
✅ Itinerary timeline with daily activities
✅ Real-time sidebar updates on selection
✅ Smooth booking confirmation flow
```

---

## 🚀 **Next Steps**

1. **Restart both servers** with new code
2. **Generate a test trip** (Mumbai → Chennai)
3. **Share these specific logs:**
   ```bash
   📦 Full state delta: {...}
   📊 Final agent_state: {...}
   ✈️  Extracted X flights from...
   🏨 Extracted X hotels from...
   ```
4. **Check browser console** for price field detection
5. **Verify UI** shows all data correctly

---

## 📝 **Summary**

### **What We Fixed:**
1. ✅ **Dual state extraction** - Captures data from deltas AND final state
2. ✅ **Natural prompting** - Lets travel-concierge agents route automatically
3. ✅ **Flexible prices** - Handles any price field name
4. ✅ **No booking interference** - Booking agent stays out of planning
5. ✅ **Comprehensive logging** - Diagnoses exactly where data is

### **What Travel-Concierge Does:**
1. 🤖 Coordinator routes to specialized agents
2. ✈️ Flight agent searches and populates state
3. 🏨 Hotel agent searches and populates state
4. 📅 Itinerary agent creates day plans
5. 📦 Final state contains all structured data

### **What Frontend Does:**
1. 📝 Sends natural language request
2. 📊 Receives structured data (flights, hotels, itinerary)
3. 🎨 Displays in beautiful, world-class UI
4. ✅ Handles user selections and confirmations

---

**The integration is now aligned with Google ADK travel-concierge architecture!** Test and share logs! 🎯
