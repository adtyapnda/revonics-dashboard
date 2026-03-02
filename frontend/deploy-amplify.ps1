# Deploy ReVonics Dashboard Frontend to AWS Amplify
# This script helps set up and deploy the frontend to AWS Amplify

$ErrorActionPreference = "Stop"

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "ReVonics Dashboard - Amplify Deployment" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

# Check if AWS CLI is installed
try {
    aws --version | Out-Null
} catch {
    Write-Host "Error: AWS CLI is not installed." -ForegroundColor Red
    Write-Host "Please install it from: https://aws.amazon.com/cli/" -ForegroundColor Yellow
    exit 1
}

# Check if user is logged in
try {
    aws sts get-caller-identity | Out-Null
} catch {
    Write-Host "Error: Not authenticated with AWS." -ForegroundColor Red
    Write-Host "Please run: aws configure" -ForegroundColor Yellow
    exit 1
}

Write-Host "Step 1: Building the frontend..." -ForegroundColor Green
Set-Location $PSScriptRoot
npm run build

Write-Host ""
Write-Host "Step 2: Frontend build completed successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "Manual Deployment Steps for AWS Amplify:" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Go to AWS Amplify Console:" -ForegroundColor White
Write-Host "   https://console.aws.amazon.com/amplify/" -ForegroundColor Yellow
Write-Host ""
Write-Host "2. Click 'New app' > 'Host web app'" -ForegroundColor White
Write-Host ""
Write-Host "3. Choose deployment method:" -ForegroundColor White
Write-Host "   Option A - Deploy from Git:" -ForegroundColor Yellow
Write-Host "   - Connect your Git repository (GitHub, GitLab, etc.)"
Write-Host "   - Select the repository and branch"
Write-Host "   - Amplify will use the amplify.yml file in the root"
Write-Host ""
Write-Host "   Option B - Deploy without Git (Manual):" -ForegroundColor Yellow
Write-Host "   - Choose 'Deploy without Git provider'"
Write-Host "   - App name: revonics-dashboard"
Write-Host "   - Environment name: production"
Write-Host "   - Drag and drop the 'dist' folder or use AWS CLI"
Write-Host ""
Write-Host "4. Configure environment variables in Amplify Console:" -ForegroundColor White
Write-Host "   - VITE_API_ENDPOINT: Your API Gateway URL" -ForegroundColor Yellow
Write-Host ""
Write-Host "5. For manual deployment via AWS CLI:" -ForegroundColor White
Write-Host "   aws amplify create-app --name revonics-dashboard --region us-east-1" -ForegroundColor Yellow
Write-Host ""
Write-Host "Build output location: $(Get-Location)\dist" -ForegroundColor Cyan
Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "Next Steps:" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "1. Deploy backend first: cd ..\backend && .\deploy.ps1"
Write-Host "2. Get API Gateway URL from backend deployment output"
Write-Host "3. Set VITE_API_ENDPOINT in Amplify environment variables"
Write-Host "4. Trigger Amplify deployment"
Write-Host ""
