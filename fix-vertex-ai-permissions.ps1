# Fix Vertex AI Permissions for Cloud Run
# Grant Cloud Run service account access to Vertex AI

Write-Host "[*] Granting Vertex AI permissions to Cloud Run service account..." -ForegroundColor Cyan
Write-Host ""

$SERVICE_ACCOUNT = "605959262261-compute@developer.gserviceaccount.com"
$VERTEX_PROJECT = "integral-accord-472414-t0"

Write-Host "Service Account: $SERVICE_ACCOUNT" -ForegroundColor Yellow
Write-Host "Vertex AI Project: $VERTEX_PROJECT" -ForegroundColor Yellow
Write-Host ""

# Grant Vertex AI User role
Write-Host "Granting roles/aiplatform.user..." -NoNewline
gcloud projects add-iam-policy-binding $VERTEX_PROJECT `
    --member="serviceAccount:$SERVICE_ACCOUNT" `
    --role="roles/aiplatform.user"

if ($LASTEXITCODE -eq 0) {
    Write-Host " [OK]" -ForegroundColor Green
} else {
    Write-Host " [FAILED]" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "============================================" -ForegroundColor Green
Write-Host "  [SUCCESS] Permissions Granted!" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Green
Write-Host ""
Write-Host "Cloud Run can now use Vertex AI to generate:" -ForegroundColor Cyan
Write-Host "  - AI-powered itineraries" -ForegroundColor White
Write-Host "  - Personalized recommendations" -ForegroundColor White
Write-Host "  - Cultural insights" -ForegroundColor White
Write-Host ""
Write-Host "Try planning a trip again!" -ForegroundColor Yellow
Write-Host "  https://easemytrip-ai.web.app" -ForegroundColor White
Write-Host ""
