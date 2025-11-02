# Firebase & BigQuery Setup Script (PowerShell)
# Run this after downloading firebase-service-account.json

Write-Host "🔥 Firebase & BigQuery Setup Script" -ForegroundColor Cyan
Write-Host "====================================" -ForegroundColor Cyan
Write-Host ""

# Check if service account key exists
if (-Not (Test-Path "firebase-service-account.json")) {
    Write-Host "❌ Error: firebase-service-account.json not found!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please download it from:" -ForegroundColor Yellow
    Write-Host "https://console.firebase.google.com/ → Project Settings → Service Accounts" -ForegroundColor Yellow
    Write-Host ""
    exit 1
}

Write-Host "✅ Service account key found" -ForegroundColor Green
Write-Host ""

# Install dependencies
Write-Host "📦 Installing dependencies..." -ForegroundColor Cyan
python -m pip install firebase-admin google-cloud-firestore google-cloud-bigquery google-cloud-storage
Write-Host ""

# Enable BigQuery API
Write-Host "🔧 Enabling BigQuery API..." -ForegroundColor Cyan
gcloud services enable bigquery.googleapis.com --project=integral-accord-472414-t0
Write-Host ""

# Set environment variable
$env:GOOGLE_APPLICATION_CREDENTIALS = "firebase-service-account.json"
Write-Host "✅ Environment variable set" -ForegroundColor Green
Write-Host ""

# Test Firebase connection
Write-Host "🧪 Testing Firebase connection..." -ForegroundColor Cyan
python -c "from firebase_config import initialize_firebase; result = initialize_firebase(); print('✅ Firebase Connected' if result else '❌ Firebase Failed')"
Write-Host ""

# Test BigQuery connection
Write-Host "🧪 Testing BigQuery connection..." -ForegroundColor Cyan
python -c "from bigquery_analytics import TravelAnalytics; ta = TravelAnalytics(); print('✅ BigQuery Connected')"
Write-Host ""

Write-Host "🎉 Setup Complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Yellow
Write-Host "1. Start backend: python REALTIME_HYBRID_SOLUTION.py" -ForegroundColor White
Write-Host "2. Test endpoints in FIREBASE_BIGQUERY_SETUP.md" -ForegroundColor White
Write-Host "3. Build frontend analytics dashboard" -ForegroundColor White
Write-Host ""
