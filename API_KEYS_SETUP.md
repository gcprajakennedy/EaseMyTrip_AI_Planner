# 🔑 API Keys Setup for Real-Time Data

To get live flight/hotel/weather data, you need API keys. Here's how to get them **FREE**:

---

## 1️⃣ **Amadeus API (Flights)** ✈️

**Get 2,000 free API calls/month**

### Steps:
1. Go to: https://developers.amadeus.com/register
2. Sign up (free)
3. Create a new app
4. Copy your **API Key** and **API Secret**
5. Add to `.env`:
```bash
AMADEUS_API_KEY=your_api_key_here
AMADEUS_API_SECRET=your_api_secret_here
```

**Test:** https://test.api.amadeus.com (sandbox for development)

---

## 2️⃣ **Booking.com API (Hotels)** 🏨

**Via RapidAPI - 500 free requests/month**

### Steps:
1. Go to: https://rapidapi.com/apidojo/api/booking-com
2. Sign up / Log in
3. Subscribe to FREE plan
4. Copy your **X-RapidAPI-Key**
5. Add to `.env`:
```bash
BOOKING_COM_API_KEY=your_rapidapi_key_here
```

---

## 3️⃣ **OpenWeather API (Weather)** 🌤️

**1,000 free calls/day**

### Steps:
1. Go to: https://openweathermap.org/api
2. Sign up (free)
3. Generate API key
4. Add to `.env`:
```bash
OPENWEATHER_API_KEY=your_openweather_key_here
```

---

## 4️⃣ **Google Maps API** 🗺️

**Already in your `.env`:**
```bash
GOOGLE_MAPS_API_KEY=AIzaSyCRGs-Sg6NR_6ed26kgUSCvZnxXYjMcYJ0
```

---

## ✅ **Complete `.env` File:**

```bash
# GCP Configuration
GCP_PROJECT_ID=integral-accord-472414-t0
GCP_LOCATION=us-central1

# Google AI API Keys
GEMINI_API_KEY=AIzaSyD0v8addfhISJ1uLVa0EbIcc_28kfIyqMc
GOOGLE_MAPS_API_KEY=AIzaSyCRGs-Sg6NR_6ed26kgUSCvZnxXYjMcYJ0

# Real-Time APIs (ADD THESE)
AMADEUS_API_KEY=your_amadeus_key
AMADEUS_API_SECRET=your_amadeus_secret
BOOKING_COM_API_KEY=your_rapidapi_key
OPENWEATHER_API_KEY=your_openweather_key

# Vertex AI
VERTEX_AGENT_RESOURCE_ID=projects/407390072298/locations/us-central1/reasoningEngines/647660727271686144
USE_VERTEX_AI_FOR_TRIPS=true
```

---

## 🚀 **Start Backend:**

```powershell
python vertex_realtime_apis.py
```

---

## 📊 **What Each API Provides:**

| API | Data | Free Tier |
|-----|------|-----------|
| **Amadeus** | Real flight schedules, prices, airlines | 2,000 calls/month |
| **Booking.com** | Real hotel availability, prices, ratings | 500 calls/month |
| **OpenWeather** | Current weather, forecasts | 1,000 calls/day |
| **Google Maps** | Routes, places, POIs | Already configured |
| **Vertex AI** | AI-powered itinerary planning | GCP quota |

---

## ⚡ **Quick Setup (5 minutes):**

1. **Amadeus** (2 min) - Most important for flights
2. **Booking.com** (2 min) - Via RapidAPI
3. **OpenWeather** (1 min) - Instant approval

Then restart backend and test!

---

## 🎯 **Demo Without APIs:**

If you don't have time to get API keys, the system will:
- ✅ Still work (with fallback data)
- ✅ Show API integration architecture
- ✅ Demonstrate Vertex AI capabilities

But for **maximum impact**, get at least Amadeus + Booking.com keys!

---

## 📝 **For Judges:**

> "Our system integrates multiple real-time APIs:
> - **Amadeus** for live flight data
> - **Booking.com** for hotel availability
> - **OpenWeather** for current conditions
> - **Vertex AI** for intelligent itinerary generation
> 
> This demonstrates both API integration skills AND AI/ML capabilities."
