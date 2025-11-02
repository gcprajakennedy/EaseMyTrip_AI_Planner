# Complete Firebase Deployment Script for AI Travel Planner
# Deploys both backend (Cloud Run) and frontend (Firebase Hosting)

Write-Host "[*] AI Travel Planner - Complete Deployment" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

$PROJECT_ID = "easemytrip-ai"
$REGION = "us-central1"
$SERVICE_NAME = "ai-planner-backend"

# Check if logged in to gcloud
Write-Host "[*] Checking gcloud authentication..." -ForegroundColor Cyan
$account = gcloud auth list --filter=status:ACTIVE --format="value(account)"
if (-not $account) {
    Write-Host "[ERROR] Not logged in to gcloud. Running login..." -ForegroundColor Red
    gcloud auth login
}

# Set project
Write-Host "[*] Setting project to $PROJECT_ID..." -ForegroundColor Cyan
gcloud config set project $PROJECT_ID

# Enable required APIs
Write-Host "[*] Enabling required APIs..." -ForegroundColor Cyan
gcloud services enable run.googleapis.com
gcloud services enable cloudbuild.googleapis.com
gcloud services enable containerregistry.googleapis.com

Write-Host ""
Write-Host "========================================" -ForegroundColor Yellow
Write-Host "  STEP 1: Build & Deploy Backend" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Yellow
Write-Host ""

# Navigate to backend
Set-Location backend

# Build and deploy to Cloud Run
Write-Host "[*] Building Docker image and deploying to Cloud Run..." -ForegroundColor Cyan
gcloud run deploy $SERVICE_NAME `
    --source . `
    --region $REGION `
    --platform managed `
    --allow-unauthenticated `
    --memory 2Gi `
    --cpu 1 `
    --timeout 300 `
    --max-instances 10 `
    --set-env-vars "GCP_PROJECT_ID=integral-accord-472414-t0,GCP_LOCATION=$REGION,FIREBASE_PROJECT_ID=$PROJECT_ID,FIREBASE_STORAGE_BUCKET=$PROJECT_ID.appspot.com,BIGQUERY_PROJECT_ID=$PROJECT_ID,BIGQUERY_DATASET=travel_analytics" `
    --set-secrets "FIREBASE_SERVICE_ACCOUNT_KEY=firebase-service-account:latest,AMADEUS_API_KEY=AMADEUS_API_KEY:latest,AMADEUS_API_SECRET=AMADEUS_API_SECRET:latest,OPENWEATHER_API_KEY=OPENWEATHER_API_KEY:latest,BOOKING_COM_API_KEY=BOOKING_COM_API_KEY:latest"

if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Backend deployment failed!" -ForegroundColor Red
    Set-Location ..
    exit 1
}

# Get backend URL
$BACKEND_URL = gcloud run services describe $SERVICE_NAME --region $REGION --format="value(status.url)"
Write-Host "[SUCCESS] Backend deployed successfully!" -ForegroundColor Green
Write-Host "Backend URL: $BACKEND_URL" -ForegroundColor Green

# Navigate back
Set-Location ..

Write-Host ""
Write-Host "========================================" -ForegroundColor Yellow
Write-Host "  STEP 2: Build Frontend" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Yellow
Write-Host ""

# Navigate to frontend
Set-Location frontend

# Update API URL in frontend config
Write-Host "[*] Updating API URL in frontend..." -ForegroundColor Cyan
$apiConfigPath = "src\lib\api.ts"
if (Test-Path $apiConfigPath) {
    (Get-Content $apiConfigPath) -replace 'http://localhost:8000', $BACKEND_URL | Set-Content $apiConfigPath
    Write-Host "[OK] API URL updated to: $BACKEND_URL" -ForegroundColor Green
}

# Install dependencies
Write-Host "[*] Installing frontend dependencies..." -ForegroundColor Cyan
npm install

# Build frontend
Write-Host "[*] Building frontend..." -ForegroundColor Cyan
npm run build

if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Frontend build failed!" -ForegroundColor Red
    Set-Location ..
    exit 1
}

Write-Host "[SUCCESS] Frontend built successfully!" -ForegroundColor Green

# Navigate back
Set-Location ..

Write-Host ""
Write-Host "========================================" -ForegroundColor Yellow
Write-Host "  STEP 3: Deploy to Firebase Hosting" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Yellow
Write-Host ""

# Deploy to Firebase Hosting
Write-Host "[*] Deploying to Firebase Hosting..." -ForegroundColor Cyan
firebase deploy --only hosting

if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Firebase Hosting deployment failed!" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  [SUCCESS] DEPLOYMENT COMPLETE!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "[*] Your application is now live:" -ForegroundColor Cyan
Write-Host "   Frontend: https://$PROJECT_ID.web.app" -ForegroundColor White
Write-Host "   Backend:  $BACKEND_URL" -ForegroundColor White
Write-Host ""
Write-Host "[*] Next steps:" -ForegroundColor Yellow
Write-Host "   1. Test your application" -ForegroundColor White
Write-Host "   2. Set up custom domain (optional)" -ForegroundColor White
Write-Host "   3. Configure Firebase Authentication" -ForegroundColor White
Write-Host ""
