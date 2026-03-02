# ReVonics Backend Deployment Script (PowerShell)
# This script builds and deploys the backend to AWS using SAM

$ErrorActionPreference = "Stop"

Write-Host "🚀 Starting ReVonics Backend Deployment..." -ForegroundColor Green

# Check if AWS CLI is installed
try {
    aws --version | Out-Null
} catch {
    Write-Host "❌ AWS CLI is not installed. Please install it first." -ForegroundColor Red
    exit 1
}

# Check if SAM CLI is installed
try {
    sam --version | Out-Null
} catch {
    Write-Host "❌ SAM CLI is not installed. Please install it first." -ForegroundColor Red
    Write-Host "Install with: pip install aws-sam-cli" -ForegroundColor Yellow
    exit 1
}

# Check AWS credentials
Write-Host "📋 Checking AWS credentials..." -ForegroundColor Cyan
try {
    aws sts get-caller-identity | Out-Null
} catch {
    Write-Host "❌ AWS credentials not configured. Run 'aws configure' first." -ForegroundColor Red
    exit 1
}

# Get AWS region
$AWS_REGION = aws configure get region
if ([string]::IsNullOrEmpty($AWS_REGION)) {
    $AWS_REGION = "us-east-1"
    Write-Host "⚠️  No region configured, using default: $AWS_REGION" -ForegroundColor Yellow
}

# Set stack name
$STACK_NAME = "revonics-dashboard"

Write-Host "📦 Building SAM application..." -ForegroundColor Cyan
sam build

Write-Host "🚀 Deploying to AWS..." -ForegroundColor Cyan
sam deploy `
    --stack-name $STACK_NAME `
    --region $AWS_REGION `
    --capabilities CAPABILITY_IAM `
    --no-confirm-changeset `
    --no-fail-on-empty-changeset

Write-Host "✅ Deployment complete!" -ForegroundColor Green

# Get API endpoint
$API_ENDPOINT = aws cloudformation describe-stacks `
    --stack-name $STACK_NAME `
    --region $AWS_REGION `
    --query 'Stacks[0].Outputs[?OutputKey==`ApiEndpoint`].OutputValue' `
    --output text

Write-Host ""
Write-Host "📡 API Endpoint: $API_ENDPOINT" -ForegroundColor Cyan
Write-Host ""
Write-Host "🎯 Next steps:" -ForegroundColor Yellow
Write-Host "1. Initialize data: Invoke-WebRequest -Method POST -Uri '$API_ENDPOINT/api/generate-data'"
Write-Host "2. Update frontend .env file with: VITE_API_BASE_URL=$API_ENDPOINT"
Write-Host ""
