# 🔥 Firebase & BigQuery Integration Guide

## Complete setup instructions for integrating Firebase and BigQuery into your AI Travel Planner

---

## 📋 **Prerequisites**

- Google Cloud Project: `easemytrip-ai`
- Firebase project: `easemytrip-ai` (already configured)
- BigQuery API enabled
- Firebase Admin SDK enabled

---

## 🚀 **Step 1: Firebase Setup**

### **1.1 Enable Firebase for your GCP Project**

```bash
# Visit Firebase Console
https://console.firebase.google.com/

# Add Firebase to existing GCP project: easemytrip-ai
# Click "Add project" → Select existing GCP project
```

### **1.2 Enable Required Firebase Services**

In Firebase Console:
1. **Authentication** → Get Started → Enable Email/Password
2. **Firestore Database** → Create Database → Start in production mode → Select region (us-central1)
3. **Storage** → Get Started → Start in production mode

### **1.3 Generate Service Account Key**

```bash
# Go to: Firebase Console → Project Settings → Service Accounts
# Click "Generate new private key"
# Save as: firebase-service-account.json in backend/ folder
```

### **1.4 Update .env file**

Add to your `.env`:
```env
FIREBASE_SERVICE_ACCOUNT_KEY=firebase-service-account.json
FIREBASE_STORAGE_BUCKET=easemytrip-ai.appspot.com
```

---

## 📊 **Step 2: BigQuery Setup**

### **2.1 Enable BigQuery API**

```bash
gcloud services enable bigquery.googleapis.com --project=easemytrip-ai
```

### **2.2 Create BigQuery Dataset**

The application will auto-create this, but you can create manually:

```bash
bq mk --dataset --location=US easemytrip-ai:travel_analytics
```

### **2.3 Grant Permissions**

```bash
# Grant BigQuery Data Editor role to service account
gcloud projects add-iam-policy-binding easemytrip-ai \
  --member="serviceAccount:firebase-adminsdk-fbsvc@easemytrip-ai.iam.gserviceaccount.com" \
  --role="roles/bigquery.dataEditor"

# Grant BigQuery Job User role
gcloud projects add-iam-policy-binding easemytrip-ai \
  --member="serviceAccount:firebase-adminsdk-fbsvc@easemytrip-ai.iam.gserviceaccount.com" \
  --role="roles/bigquery.jobUser"
```

---

## 📦 **Step 3: Install Dependencies**

```bash
cd backend
pip install -r requirements.txt
```

Required packages:
- `firebase-admin==6.3.0` - Firebase Admin SDK
- `google-cloud-firestore==2.13.1` - Firestore client
- `google-cloud-bigquery==3.14.1` - BigQuery client
- `google-cloud-storage==2.14.0` - Cloud Storage client

---

## ✅ **Step 4: Verify Setup**

### **Test Firebase Connection**

```python
python -c "from firebase_config import initialize_firebase; print('✅' if initialize_firebase() else '❌')"
```

### **Test BigQuery Connection**

```python
python -c "from bigquery_analytics import TravelAnalytics; ta = TravelAnalytics(); print('✅ BigQuery Connected')"
```

---

## 🎯 **Step 5: Features & API Endpoints**

### **Firebase Features**

#### **1. Save Booking**
```http
POST /api/v1/save-booking
Content-Type: application/json

{
  "user_id": "user123",
  "booking_data": {
    "origin": "Delhi",
    "destination": "Jaipur",
    "start_date": "2025-12-01",
    "end_date": "2025-12-05",
    "flight_price": 6500,
    "hotel_price": 12000,
    "total_price": 18500,
    "travelers": 2
  }
}
```

#### **2. Get User Trips**
```http
GET /api/v1/user-trips/user123
```

### **BigQuery Analytics**

#### **3. Popular Destinations**
```http
GET /api/v1/analytics/popular-destinations?limit=10
```

Returns:
```json
{
  "destinations": [
    {
      "destination": "Jaipur",
      "search_count": 150,
      "avg_travelers": 2.3
    }
  ]
}
```

#### **4. Price Trends**
```http
GET /api/v1/analytics/price-trends?origin=Delhi&destination=Jaipur&days=90
```

Returns historical price data for route.

#### **5. Best Time to Book**
```http
GET /api/v1/analytics/best-time-to-book/Jaipur
```

Returns cheapest month to visit destination.

#### **6. User Analytics**
```http
GET /api/v1/analytics/user/user123
```

Returns:
```json
{
  "total_bookings": 5,
  "total_spent": 125000,
  "avg_booking_value": 25000,
  "destinations_visited": 4
}
```

#### **7. Log Search (Auto-called)**
```http
POST /api/v1/log-search
```

Logs every search for analytics.

---

## 🎨 **Step 6: Frontend Integration**

### **Add Analytics Dashboard Component**

Create: `frontend/src/components/AnalyticsDashboard.tsx`

```typescript
import { useEffect, useState } from 'react';
import api from '../lib/api';
import { TrendingUp, MapPin, Calendar, DollarSign } from 'lucide-react';

const AnalyticsDashboard = () => {
  const [popularDest, setPopularDest] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await api.get('/api/v1/analytics/popular-destinations');
        setPopularDest(response.data.destinations);
      } catch (error) {
        console.error('Error fetching analytics:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <TrendingUp className="w-6 h-6 text-blue-600" />
        Trending Destinations
      </h2>
      
      <div className="space-y-4">
        {popularDest.map((dest: any, idx) => (
          <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <MapPin className="w-5 h-5 text-purple-600" />
              <span className="font-semibold">{dest.destination}</span>
            </div>
            <div className="text-sm text-gray-600">
              {dest.search_count} searches
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
```

### **Update Booking Confirmation**

In `TravelPlannerDashboard.tsx`, update `confirmBooking`:

```typescript
const confirmBooking = async () => {
  if (!selectedFlight || !selectedHotel) {
    toast.error('Please select both flight and hotel');
    return;
  }
  
  setLoading(true);
  
  try {
    // Save booking to Firebase & BigQuery
    await api.post('/api/v1/save-booking', {
      user_id: 'user123', // Replace with actual user ID from auth
      booking_data: {
        origin: inputs.source,
        destination: inputs.destination,
        start_date: inputs.startDate,
        end_date: inputs.endDate,
        flight_price: selectedFlight.price,
        hotel_price: selectedHotel.total_price,
        total_price: selectedFlight.price + selectedHotel.total_price,
        travelers: inputs.travelers,
        currency: currency
      }
    });
    
    toast.success('🎉 Booking saved successfully!');
    setStep('confirmed');
  } catch (error) {
    console.error('Error saving booking:', error);
    toast.error('Booking confirmed locally');
    setStep('confirmed');
  } finally {
    setLoading(false);
  }
};
```

### **Auto-log Searches**

In `TravelPlannerDashboard.tsx`, add to search function:

```typescript
// After successful search
api.post('/api/v1/log-search', {
  user_id: 'user123',
  origin: inputs.source,
  destination: inputs.destination,
  start_date: inputs.startDate,
  travelers: inputs.travelers,
  budget: inputs.budget
}).catch(err => console.log('Log search failed:', err));
```

---

## 📊 **Step 7: BigQuery Sample Queries**

### **Query Travel Patterns**
```sql
SELECT 
  destination,
  COUNT(*) as total_bookings,
  AVG(total_price) as avg_price,
  SUM(total_price) as total_revenue
FROM `easemytrip-ai.travel_analytics.bookings`
GROUP BY destination
ORDER BY total_bookings DESC
LIMIT 10
```

### **Monthly Revenue**
```sql
SELECT 
  EXTRACT(YEAR FROM booking_timestamp) as year,
  EXTRACT(MONTH FROM booking_timestamp) as month,
  SUM(total_price) as monthly_revenue,
  COUNT(*) as bookings
FROM `easemytrip-ai.travel_analytics.bookings`
GROUP BY year, month
ORDER BY year DESC, month DESC
```

### **User Behavior Analysis**
```sql
SELECT 
  user_id,
  COUNT(DISTINCT destination) as unique_destinations,
  SUM(travelers) as total_travelers,
  AVG(total_price) as avg_spend
FROM `easemytrip-ai.travel_analytics.bookings`
WHERE user_id != 'anonymous'
GROUP BY user_id
ORDER BY total_travelers DESC
```

---

## 🔒 **Step 8: Security Best Practices**

### **Firestore Security Rules**
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /trips/{tripId} {
      allow read: if request.auth != null && 
                     request.auth.uid == resource.data.user_id;
      allow write: if request.auth != null;
    }
    
    match /users/{userId} {
      allow read, write: if request.auth != null && 
                           request.auth.uid == userId;
    }
  }
}
```

### **Storage Security Rules**
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /itineraries/{userId}/{allPaths=**} {
      allow read: if request.auth != null && 
                     request.auth.uid == userId;
      allow write: if request.auth != null && 
                      request.auth.uid == userId;
    }
  }
}
```

---

## ✅ **Verification Checklist**

- [ ] Firebase initialized successfully
- [ ] Firestore database created
- [ ] Firebase Storage bucket created
- [ ] BigQuery dataset `travel_analytics` created
- [ ] BigQuery tables (bookings, search_logs) created
- [ ] Service account has proper permissions
- [ ] Backend starts without errors
- [ ] Test booking save endpoint
- [ ] Test analytics endpoints
- [ ] Frontend can call new endpoints

---

## 🎯 **Benefits Achieved**

### **Firebase:**
✅ User trip history persistence
✅ User preferences storage
✅ Itinerary PDF storage
✅ Real-time data sync
✅ Scalable NoSQL database

### **BigQuery:**
✅ Historical price analysis
✅ Popular destination trends
✅ User behavior insights
✅ Best time to book recommendations
✅ Revenue analytics
✅ Search pattern analysis

---

## 🚀 **Next Steps**

1. **Add Firebase Authentication** for user login
2. **Create Analytics Dashboard** UI component
3. **Add Price Trend Charts** using Chart.js
4. **Implement Trip History** page
5. **Add User Profile** with past bookings

---

## 📚 **Resources**

- [Firebase Admin SDK](https://firebase.google.com/docs/admin/setup)
- [Firestore Documentation](https://firebase.google.com/docs/firestore)
- [BigQuery Documentation](https://cloud.google.com/bigquery/docs)
- [BigQuery Python Client](https://cloud.google.com/python/docs/reference/bigquery/latest)

---

**🎉 Congratulations! Your AI Travel Planner now uses Firebase & BigQuery!**
