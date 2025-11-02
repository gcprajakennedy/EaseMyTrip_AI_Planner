# 🚀 Firebase Deployment Guide

## Complete guide to deploy AI Travel Planner to Firebase

---

## 📋 **Prerequisites**

- [x] Firebase CLI installed
- [x] gcloud CLI installed
- [x] Node.js installed
- [x] Python installed
- [x] Service account key (`firebase-service-account.json`)
- [x] Project ID: `easemytrip-ai`

---

## 🔧 **Pre-Deployment Setup**

### **1. Install Firebase CLI (if not installed)**
```powershell
npm install -g firebase-tools
```

### **2. Login to Firebase**
```powershell
firebase login
```

### **3. Login to Google Cloud**
```powershell
gcloud auth login
gcloud config set project easemytrip-ai
```

### **4. Store Secrets in Google Secret Manager**

Create secrets for sensitive data:

```powershell
# Store Firebase service account
gcloud secrets create firebase-service-account --data-file=backend\firebase-service-account.json

# Store Amadeus API keys
echo "YOUR_AMADEUS_API_KEY" | gcloud secrets create AMADEUS_API_KEY --data-file=-
echo "YOUR_AMADEUS_API_SECRET" | gcloud secrets create AMADEUS_API_SECRET --data-file=-

# Store other API keys
echo "YOUR_OPENWEATHER_KEY" | gcloud secrets create OPENWEATHER_API_KEY --data-file=-
echo "YOUR_BOOKING_COM_KEY" | gcloud secrets create BOOKING_COM_API_KEY --data-file=-
```

### **5. Grant Secret Access to Cloud Run Service Account**

```powershell
$PROJECT_NUMBER = (gcloud projects describe easemytrip-ai --format="value(projectNumber)")
$SERVICE_ACCOUNT = "$PROJECT_NUMBER-compute@developer.gserviceaccount.com"

# Grant access to secrets
gcloud secrets add-iam-policy-binding firebase-service-account `
    --member="serviceAccount:$SERVICE_ACCOUNT" `
    --role="roles/secretmanager.secretAccessor"

gcloud secrets add-iam-policy-binding AMADEUS_API_KEY `
    --member="serviceAccount:$SERVICE_ACCOUNT" `
    --role="roles/secretmanager.secretAccessor"

gcloud secrets add-iam-policy-binding AMADEUS_API_SECRET `
    --member="serviceAccount:$SERVICE_ACCOUNT" `
    --role="roles/secretmanager.secretAccessor"
```

---

## 🚀 **Deployment Options**

### **Option 1: Automated Deployment (Recommended)**

Run the deployment script:

```powershell
.\deploy.ps1
```

This script will:
1. ✅ Build and deploy backend to Cloud Run
2. ✅ Build frontend with production API URL
3. ✅ Deploy frontend to Firebase Hosting
4. ✅ Configure URL rewrites

---

### **Option 2: Manual Step-by-Step Deployment**

#### **Step 1: Deploy Backend to Cloud Run**

```powershell
cd backend

# Build and deploy
gcloud run deploy ai-planner-backend `
    --source . `
    --region us-central1 `
    --platform managed `
    --allow-unauthenticated `
    --memory 2Gi `
    --cpu 1 `
    --timeout 300 `
    --max-instances 10 `
    --set-env-vars "GCP_PROJECT_ID=integral-accord-472414-t0,FIREBASE_PROJECT_ID=easemytrip-ai,BIGQUERY_PROJECT_ID=easemytrip-ai,GCP_LOCATION=us-central1" `
    --set-secrets "FIREBASE_SERVICE_ACCOUNT_KEY=firebase-service-account:latest"

# Get backend URL
$BACKEND_URL = gcloud run services describe ai-planner-backend --region us-central1 --format="value(status.url)"
echo "Backend URL: $BACKEND_URL"

cd ..
```

#### **Step 2: Update Frontend API URL**

Edit `frontend/src/lib/api.ts`:
```typescript
const api = axios.create({
  baseURL: 'YOUR_CLOUD_RUN_URL', // Replace with actual Cloud Run URL
  headers: {
    'Content-Type': 'application/json',
  },
});
```

#### **Step 3: Build Frontend**

```powershell
cd frontend
npm install
npm run build
cd ..
```

#### **Step 4: Deploy to Firebase Hosting**

```powershell
firebase deploy --only hosting
```

---

## 🎯 **Architecture After Deployment**

```
┌─────────────────────────────────────────────────────────────┐
│                                                              │
│  USER  →  Firebase Hosting (easemytrip-ai.web.app)         │
│                     ↓                                        │
│             Static Frontend (React)                          │
│                     ↓                                        │
│          API Requests (/api/**)                             │
│                     ↓                                        │
│     Cloud Run (ai-planner-backend)                          │
│                     ↓                                        │
│     ┌──────────────────────────────────────┐               │
│     │  • Vertex AI (integral-accord)        │               │
│     │  • Firebase/Firestore (easemytrip-ai) │               │
│     │  • BigQuery (easemytrip-ai)           │               │
│     │  • External APIs (Amadeus, etc.)      │               │
│     └──────────────────────────────────────┘               │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## ✅ **Post-Deployment Verification**

### **1. Check Backend Health**
```powershell
$BACKEND_URL = gcloud run services describe ai-planner-backend --region us-central1 --format="value(status.url)"
curl "$BACKEND_URL/api/v1/analytics/popular-destinations"
```

### **2. Check Frontend**
```powershell
# Open in browser
Start-Process "https://easemytrip-ai.web.app"
```

### **3. Test API Integration**
- Open browser console
- Make a test search
- Check Network tab for API calls to Cloud Run

### **4. Check Cloud Run Logs**
```powershell
gcloud run services logs read ai-planner-backend --region us-central1 --limit 50
```

---

## 🔒 **Security Configuration**

### **1. Firestore Security Rules**

Deploy rules:
```powershell
firebase deploy --only firestore:rules
```

### **2. Storage Security Rules**

Deploy rules:
```powershell
firebase deploy --only storage
```

### **3. CORS Configuration**

Update `backend/REALTIME_HYBRID_SOLUTION.py` to allow your domain:
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://easemytrip-ai.web.app",
        "https://easemytrip-ai.firebaseapp.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

Redeploy backend after changes.

---

## 📊 **Environment Variables on Cloud Run**

The deployment sets these environment variables:

| Variable | Value | Purpose |
|----------|-------|---------|
| `GCP_PROJECT_ID` | `integral-accord-472414-t0` | Vertex AI project |
| `FIREBASE_PROJECT_ID` | `easemytrip-ai` | Firebase project |
| `BIGQUERY_PROJECT_ID` | `easemytrip-ai` | BigQuery project |
| `GCP_LOCATION` | `us-central1` | Region |
| `FIREBASE_SERVICE_ACCOUNT_KEY` | Secret | Service account JSON |

---

## 🎨 **Custom Domain (Optional)**

### **1. Add Custom Domain to Firebase Hosting**
```powershell
firebase hosting:channel:deploy production
```

### **2. Configure DNS**
- Go to Firebase Console → Hosting
- Click "Add custom domain"
- Follow DNS configuration steps

---

## 🔄 **Continuous Deployment**

### **Quick Redeploy**

```powershell
# Backend only
cd backend
gcloud run deploy ai-planner-backend --source . --region us-central1
cd ..

# Frontend only
cd frontend
npm run build
cd ..
firebase deploy --only hosting

# Both
.\deploy.ps1
```

---

## 🐛 **Troubleshooting**

### **Backend not responding**
```powershell
# Check logs
gcloud run services logs read ai-planner-backend --region us-central1 --limit 100

# Check service status
gcloud run services describe ai-planner-backend --region us-central1
```

### **Frontend shows API errors**
- Check if backend URL is correct in `api.ts`
- Verify CORS settings in backend
- Check browser console for errors

### **BigQuery errors**
```powershell
# Grant permissions
gcloud projects add-iam-policy-binding easemytrip-ai `
    --member="serviceAccount:firebase-adminsdk-fbsvc@easemytrip-ai.iam.gserviceaccount.com" `
    --role="roles/bigquery.dataEditor"
```

### **Secret not found**
```powershell
# List secrets
gcloud secrets list

# Recreate if missing
gcloud secrets create firebase-service-account --data-file=backend\firebase-service-account.json
```

---

## 💰 **Cost Estimation**

### **Free Tier Included:**
- Firebase Hosting: 10 GB storage, 360 MB/day transfer
- Cloud Run: 2 million requests/month, 360,000 GB-seconds
- Firestore: 1 GB storage, 50K reads/day
- BigQuery: 1 TB queries/month

### **Expected Costs (Medium Traffic):**
- ~1000 users/day: **$5-10/month**
- ~5000 users/day: **$20-30/month**
- ~10000 users/day: **$50-70/month**

---

## 📈 **Monitoring**

### **View Metrics**
```powershell
# Cloud Run metrics
gcloud run services describe ai-planner-backend --region us-central1

# Firebase Hosting metrics
firebase hosting:channel:list
```

### **Set Up Alerts**
- Go to Cloud Console → Monitoring
- Create alert policies for:
  - High error rates
  - High latency
  - Resource limits

---

## 🎯 **Checklist**

- [ ] Firebase CLI installed and logged in
- [ ] gcloud CLI installed and logged in
- [ ] Secrets stored in Secret Manager
- [ ] Backend deployed to Cloud Run
- [ ] Frontend built successfully
- [ ] Firebase Hosting deployed
- [ ] API integration tested
- [ ] Firestore rules deployed
- [ ] Storage rules deployed
- [ ] Custom domain configured (optional)
- [ ] Monitoring set up

---

## 📚 **Resources**

- [Firebase Hosting Docs](https://firebase.google.com/docs/hosting)
- [Cloud Run Documentation](https://cloud.google.com/run/docs)
- [Firebase CLI Reference](https://firebase.google.com/docs/cli)
- [gcloud CLI Reference](https://cloud.google.com/sdk/gcloud/reference)

---

**🎉 Your AI Travel Planner is now deployed and production-ready!**
