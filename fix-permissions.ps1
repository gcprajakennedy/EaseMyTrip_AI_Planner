# Fix Secret Manager Permissions for Cloud Run
# Run this to grant Cloud Run access to secrets

Write-Host "[*] Granting Secret Manager permissions..." -ForegroundColor Cyan

$SERVICE_ACCOUNT = "605959262261-compute@developer.gserviceaccount.com"

Write-Host "Service Account: $SERVICE_ACCOUNT" -ForegroundColor Yellow
Write-Host ""

# Grant permissions for each secret
$secrets = @(
    "firebase-service-account",
    "AMADEUS_API_KEY",
    "AMADEUS_API_SECRET",
    "OPENWEATHER_API_KEY",
    "BOOKING_COM_API_KEY"
)

foreach ($secret in $secrets) {
    Write-Host "Granting access to: $secret..." -NoNewline
    gcloud secrets add-iam-policy-binding $secret `
        --member="serviceAccount:$SERVICE_ACCOUNT" `
        --role="roles/secretmanager.secretAccessor"
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host " [OK]" -ForegroundColor Green
    } else {
        Write-Host " [FAILED]" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "[SUCCESS] Permissions granted!" -ForegroundColor Green
Write-Host ""
Write-Host "Now retry deployment:" -ForegroundColor Yellow
Write-Host "  .\deploy.ps1" -ForegroundColor White
Write-Host ""
