# 🚀 Quick Deployment Guide

## Deploy your AI Travel Planner to Firebase in 3 steps!

---

## ⚡ **Quick Start (3 commands)**

```powershell
# 1. Setup secrets (ONE TIME ONLY)
.\setup-secrets.ps1

# 2. Deploy everything
.\deploy.ps1

# 3. Open your app
Start-Process "https://easemytrip-ai.web.app"
```

That's it! Your app will be live in ~5-10 minutes. ✨

---

## 📋 **What Gets Deployed**

### **Backend → Cloud Run**
- FastAPI application
- Vertex AI integration
- Firebase & BigQuery connections
- All API endpoints
- URL: `https://ai-planner-backend-XXXXX-uc.a.run.app`

### **Frontend → Firebase Hosting**
- React application
- Static assets
- API routing to Cloud Run
- URL: `https://easemytrip-ai.web.app`

---

## 🔧 **Prerequisites Checklist**

Before running deployment:

- [ ] Firebase CLI installed: `npm install -g firebase-tools`
- [ ] Google Cloud CLI installed
- [ ] Logged in to Firebase: `firebase login`
- [ ] Logged in to gcloud: `gcloud auth login`
- [ ] File `backend/firebase-service-account.json` exists
- [ ] File `backend/.env` exists with API keys

---

## 📝 **Step-by-Step**

### **Step 1: Setup Secrets (ONE TIME)**

```powershell
.\setup-secrets.ps1
```

This will:
- ✅ Create Google Cloud secrets for API keys
- ✅ Store Firebase service account
- ✅ Grant Cloud Run access to secrets

**Only run this ONCE** (or when you update API keys)

---

### **Step 2: Deploy**

```powershell
.\deploy.ps1
```

This will:
1. 🐳 Build Docker image for backend
2. ☁️ Deploy backend to Cloud Run
3. 🏗️ Build frontend (React + Vite)
4. 🔥 Deploy frontend to Firebase Hosting
5. 🔗 Configure URL routing

Takes ~5-10 minutes.

---

### **Step 3: Verify**

After deployment completes, test your app:

```powershell
# Get URLs
$BACKEND_URL = gcloud run services describe ai-planner-backend --region us-central1 --format="value(status.url)"
echo "Backend: $BACKEND_URL"
echo "Frontend: https://easemytrip-ai.web.app"

# Test backend health
curl "$BACKEND_URL/api/v1/analytics/popular-destinations"

# Open frontend
Start-Process "https://easemytrip-ai.web.app"
```

---

## 🔄 **Redeployment**

### **Deploy Everything**
```powershell
.\deploy.ps1
```

### **Backend Only**
```powershell
cd backend
gcloud run deploy ai-planner-backend --source . --region us-central1
cd ..
```

### **Frontend Only**
```powershell
cd frontend
npm run build
cd ..
firebase deploy --only hosting
```

---

## 🐛 **Troubleshooting**

### **"Secret not found" error**
```powershell
# Re-run secrets setup
.\setup-secrets.ps1
```

### **Backend deployment fails**
```powershell
# Check logs
gcloud run services logs read ai-planner-backend --region us-central1 --limit 50

# Try manual deploy
cd backend
gcloud run deploy ai-planner-backend --source . --region us-central1 --allow-unauthenticated
```

### **Frontend build fails**
```powershell
cd frontend
# Clean install
Remove-Item node_modules -Recurse -Force
npm install
npm run build
```

### **API requests fail (CORS errors)**
Check that backend CORS settings include your Firebase Hosting URL:
- `https://easemytrip-ai.web.app`
- `https://easemytrip-ai.firebaseapp.com`

---

## 📊 **Monitoring**

### **View Logs**
```powershell
# Backend logs
gcloud run services logs read ai-planner-backend --region us-central1 --tail

# Hosting logs
firebase hosting:channel:list
```

### **Check Status**
```powershell
# Backend service
gcloud run services describe ai-planner-backend --region us-central1

# List all services
gcloud run services list
```

---

## 💰 **Cost**

### **Estimated Monthly Costs:**
- Small usage (< 1K users/day): **FREE** (within free tier)
- Medium usage (1K-5K users/day): **~$10-30/month**
- High usage (10K+ users/day): **~$50-100/month**

### **Free Tier Includes:**
- Cloud Run: 2M requests/month
- Firebase Hosting: 10 GB storage, 360 MB/day transfer
- Firestore: 1 GB storage
- BigQuery: 1 TB queries/month

---

## 🎯 **URLs After Deployment**

| Service | URL |
|---------|-----|
| **Frontend** | https://easemytrip-ai.web.app |
| **Backend API** | https://ai-planner-backend-XXXXX-uc.a.run.app |
| **Firebase Console** | https://console.firebase.google.com/project/easemytrip-ai |
| **Cloud Run Console** | https://console.cloud.google.com/run?project=easemytrip-ai |
| **BigQuery Console** | https://console.cloud.google.com/bigquery?project=easemytrip-ai |

---

## 📚 **Additional Resources**

- **Full Deployment Guide:** `DEPLOYMENT_GUIDE.md`
- **Firebase & BigQuery Setup:** `FIREBASE_BIGQUERY_SETUP.md`
- **Project Configuration:** `backend/PROJECT_CONFIG_SUMMARY.md`

---

## ✅ **Post-Deployment Checklist**

- [ ] Backend deployed successfully
- [ ] Frontend deployed successfully
- [ ] Can access frontend URL
- [ ] Can make API calls from frontend
- [ ] Test trip planning flow
- [ ] Test booking flow
- [ ] Test travel essentials
- [ ] Check logs for errors
- [ ] Set up monitoring alerts (optional)
- [ ] Configure custom domain (optional)

---

**🎉 Your AI Travel Planner is now LIVE on Firebase!**

**Need help?** See `DEPLOYMENT_GUIDE.md` for detailed troubleshooting.
