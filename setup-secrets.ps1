# Setup Google Cloud Secrets for Deployment
# Run this ONCE before deploying

Write-Host "[*] Setting up Google Cloud Secrets" -ForegroundColor Cyan
Write-Host "===================================" -ForegroundColor Cyan
Write-Host ""

$PROJECT_ID = "easemytrip-ai"

# Set project
gcloud config set project $PROJECT_ID

# Enable Secret Manager API
Write-Host "[*] Enabling Secret Manager API..." -ForegroundColor Cyan
gcloud services enable secretmanager.googleapis.com

Write-Host ""
Write-Host "Creating secrets..." -ForegroundColor Cyan
Write-Host ""

# Create firebase service account secret
if (Test-Path "backend\firebase-service-account.json") {
    Write-Host "[1] Creating firebase-service-account secret..." -ForegroundColor Yellow
    gcloud secrets create firebase-service-account --data-file=backend\firebase-service-account.json 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   [OK] Created" -ForegroundColor Green
    } else {
        Write-Host "   [WARN] Already exists (updating...)" -ForegroundColor Yellow
        gcloud secrets versions add firebase-service-account --data-file=backend\firebase-service-account.json
    }
} else {
    Write-Host "   [ERROR] firebase-service-account.json not found!" -ForegroundColor Red
}

# Load .env file
if (Test-Path "backend\.env") {
    Write-Host ""
    Write-Host "[2] Loading API keys from .env file..." -ForegroundColor Yellow
    
    $envContent = Get-Content "backend\.env"
    
    # Extract values
    $amadeus_key = ($envContent | Select-String "AMADEUS_API_KEY=(.+)" | ForEach-Object { $_.Matches.Groups[1].Value })
    $amadeus_secret = ($envContent | Select-String "AMADEUS_API_SECRET=(.+)" | ForEach-Object { $_.Matches.Groups[1].Value })
    $openweather_key = ($envContent | Select-String "OPENWEATHER_API_KEY=(.+)" | ForEach-Object { $_.Matches.Groups[1].Value })
    $booking_key = ($envContent | Select-String "BOOKING_COM_API_KEY=(.+)" | ForEach-Object { $_.Matches.Groups[1].Value })
    
    # Create secrets
    if ($amadeus_key) {
        Write-Host "   • AMADEUS_API_KEY..." -NoNewline
        echo $amadeus_key | gcloud secrets create AMADEUS_API_KEY --data-file=- 2>$null
        if ($LASTEXITCODE -eq 0) {
            Write-Host " [OK]" -ForegroundColor Green
        } else {
            echo $amadeus_key | gcloud secrets versions add AMADEUS_API_KEY --data-file=-
            Write-Host " [OK] (updated)" -ForegroundColor Green
        }
    }
    
    if ($amadeus_secret) {
        Write-Host "   • AMADEUS_API_SECRET..." -NoNewline
        echo $amadeus_secret | gcloud secrets create AMADEUS_API_SECRET --data-file=- 2>$null
        if ($LASTEXITCODE -eq 0) {
            Write-Host " [OK]" -ForegroundColor Green
        } else {
            echo $amadeus_secret | gcloud secrets versions add AMADEUS_API_SECRET --data-file=-
            Write-Host " [OK] (updated)" -ForegroundColor Green
        }
    }
    
    if ($openweather_key) {
        Write-Host "   • OPENWEATHER_API_KEY..." -NoNewline
        echo $openweather_key | gcloud secrets create OPENWEATHER_API_KEY --data-file=- 2>$null
        if ($LASTEXITCODE -eq 0) {
            Write-Host " [OK]" -ForegroundColor Green
        } else {
            echo $openweather_key | gcloud secrets versions add OPENWEATHER_API_KEY --data-file=-
            Write-Host " [OK] (updated)" -ForegroundColor Green
        }
    }
    
    if ($booking_key) {
        Write-Host "   • BOOKING_COM_API_KEY..." -NoNewline
        echo $booking_key | gcloud secrets create BOOKING_COM_API_KEY --data-file=- 2>$null
        if ($LASTEXITCODE -eq 0) {
            Write-Host " [OK]" -ForegroundColor Green
        } else {
            echo $booking_key | gcloud secrets versions add BOOKING_COM_API_KEY --data-file=-
            Write-Host " [OK] (updated)" -ForegroundColor Green
        }
    }
}

Write-Host ""
Write-Host "[3] Granting secret access to Cloud Run..." -ForegroundColor Yellow

$PROJECT_NUMBER = (gcloud projects describe $PROJECT_ID --format="value(projectNumber)")
$SERVICE_ACCOUNT = "$PROJECT_NUMBER-compute@developer.gserviceaccount.com"

Write-Host "   Service Account: $SERVICE_ACCOUNT" -ForegroundColor Gray

$secrets = @("firebase-service-account", "AMADEUS_API_KEY", "AMADEUS_API_SECRET", "OPENWEATHER_API_KEY", "BOOKING_COM_API_KEY")

foreach ($secret in $secrets) {
    Write-Host "   • $secret..." -NoNewline
    gcloud secrets add-iam-policy-binding $secret `
        --member="serviceAccount:$SERVICE_ACCOUNT" `
        --role="roles/secretmanager.secretAccessor" 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host " [OK]" -ForegroundColor Green
    } else {
        Write-Host " [WARN] (may already exist)" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  [SUCCESS] Secrets Setup Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "[*] Created secrets:" -ForegroundColor Cyan
gcloud secrets list --filter="name:firebase-service-account OR name:AMADEUS* OR name:OPENWEATHER* OR name:BOOKING*"
Write-Host ""
Write-Host "[*] Ready to deploy! Run:" -ForegroundColor Yellow
Write-Host '   .\deploy.ps1' -ForegroundColor White
Write-Host ""
