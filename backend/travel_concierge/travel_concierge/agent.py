"""
ADK Multi-Agent Travel Concierge for Hackathon
TRUE multi-agent architecture with specialized sub-agents
"""
from google.adk.agents import LlmAgent

# Flight Agent - Specialized in flight search
flight_agent = LlmAgent(
    model="gemini-2.0-flash-exp",
    name="flight_agent",
    description="Specialized agent for finding flight options",
    instruction="Find 3-4 realistic flight options with airline, flight number, times, duration, and prices based on budget."
)

# Hotel Agent - Specialized in hotel search
hotel_agent = LlmAgent(
    model="gemini-2.0-flash-exp",
    name="hotel_agent",
    description="Specialized agent for finding hotel accommodations",
    instruction="Find 4-6 hotel options with name, rating, price, amenities, and location based on budget and preferences."
)

# Itinerary Agent - Specialized in activity planning
itinerary_agent = LlmAgent(
    model="gemini-2.0-flash-exp",
    name="itinerary_agent",
    description="Specialized agent for creating day-by-day itineraries",
    instruction="Create a day-by-day itinerary with morning, afternoon, and evening activities including popular attractions."
)

# Root Agent - Orchestrates all sub-agents (MULTI-AGENT COORDINATOR)
root_agent = LlmAgent(
    model="gemini-2.0-flash-exp",
    name="root_agent",
    description="Main coordinator that orchestrates specialized travel agents",
    instruction="""You are the travel planning coordinator. Analyze trip requirements and delegate to specialist agents:

- Delegate flight searches to flight_agent
- Delegate hotel searches to hotel_agent
- Delegate itinerary planning to itinerary_agent

Coordinate their responses into a comprehensive travel plan. Be helpful and ensure recommendations match the budget and preferences.""",
    sub_agents=[flight_agent, hotel_agent, itinerary_agent]  # ← MULTI-AGENT!
)
