# ReVonics Data Initialization Script (PowerShell)
# This script populates the database with mock data

$ErrorActionPreference = "Stop"

Write-Host "🔄 Initializing ReVonics database with mock data..." -ForegroundColor Green

# Get stack name
$STACK_NAME = "revonics-dashboard"

# Get AWS region
$AWS_REGION = aws configure get region
if ([string]::IsNullOrEmpty($AWS_REGION)) {
    $AWS_REGION = "us-east-1"
}

# Get API endpoint
$API_ENDPOINT = aws cloudformation describe-stacks `
    --stack-name $STACK_NAME `
    --region $AWS_REGION `
    --query 'Stacks[0].Outputs[?OutputKey==`ApiEndpoint`].OutputValue' `
    --output text

if ([string]::IsNullOrEmpty($API_ENDPOINT)) {
    Write-Host "❌ Could not find API endpoint. Make sure the stack is deployed." -ForegroundColor Red
    exit 1
}

Write-Host "📡 API Endpoint: $API_ENDPOINT" -ForegroundColor Cyan
Write-Host "📊 Generating mock data..." -ForegroundColor Cyan

# Call the mock data generation endpoint
try {
    $response = Invoke-WebRequest -Method POST -Uri "$API_ENDPOINT/api/generate-data" `
        -ContentType "application/json" `
        -UseBasicParsing
    
    if ($response.StatusCode -eq 200) {
        Write-Host "✅ Data initialization complete!" -ForegroundColor Green
        $response.Content | ConvertFrom-Json | ConvertTo-Json -Depth 10
    } else {
        Write-Host "❌ Data initialization failed with HTTP $($response.StatusCode)" -ForegroundColor Red
        Write-Host $response.Content
        exit 1
    }
} catch {
    Write-Host "❌ Data initialization failed: $_" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "🎉 Database is ready! You can now use the dashboard." -ForegroundColor Green
Write-Host ""
