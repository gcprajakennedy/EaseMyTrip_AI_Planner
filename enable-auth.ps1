# Enable Firebase Authentication
Write-Host "[*] Enabling Firebase Authentication..." -ForegroundColor Cyan

# Open Firebase Authentication page
Write-Host ""
Write-Host "Opening Firebase Console to enable Authentication..." -ForegroundColor Yellow
Start-Process "https://console.firebase.google.com/project/easemytrip-ai/authentication/users"

Write-Host ""
Write-Host "============================================" -ForegroundColor Green
Write-Host "  Enable Firebase Authentication" -ForegroundColor Green  
Write-Host "============================================" -ForegroundColor Green
Write-Host ""
Write-Host "Follow these steps in the browser:" -ForegroundColor Yellow
Write-Host "1. Click 'Get Started' (if first time)" -ForegroundColor White
Write-Host "2. Click on 'Sign-in method' tab" -ForegroundColor White
Write-Host "3. Click 'Email/Password'" -ForegroundColor White
Write-Host "4. Toggle 'Enable' switch" -ForegroundColor White
Write-Host "5. Click 'Save'" -ForegroundColor White
Write-Host ""
Write-Host "Press Enter when done..." -ForegroundColor Cyan
Read-Host

Write-Host ""
Write-Host "[*] Rebuilding and redeploying frontend..." -ForegroundColor Cyan
cd frontend
npm run build
cd ..

Write-Host ""
Write-Host "[*] Deploying to Firebase Hosting..." -ForegroundColor Cyan
firebase deploy --only hosting

Write-Host ""
Write-Host "============================================" -ForegroundColor Green
Write-Host "  [SUCCESS] Firebase Auth Enabled!" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Green
Write-Host ""
Write-Host "Your app now has Firebase Authentication:" -ForegroundColor Cyan
Write-Host "  https://easemytrip-ai.web.app" -ForegroundColor White
Write-Host ""
Write-Host "Try logging in now!" -ForegroundColor Yellow
Write-Host ""
