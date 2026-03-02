#!/bin/bash

# ReVonics Data Initialization Script
# This script populates the database with mock data

set -e

echo "🔄 Initializing ReVonics database with mock data..."

# Get stack name
STACK_NAME="revonics-dashboard"

# Get AWS region
AWS_REGION=$(aws configure get region)
if [ -z "$AWS_REGION" ]; then
    AWS_REGION="us-east-1"
fi

# Get API endpoint
API_ENDPOINT=$(aws cloudformation describe-stacks \
    --stack-name $STACK_NAME \
    --region $AWS_REGION \
    --query 'Stacks[0].Outputs[?OutputKey==`ApiEndpoint`].OutputValue' \
    --output text)

if [ -z "$API_ENDPOINT" ]; then
    echo "❌ Could not find API endpoint. Make sure the stack is deployed."
    exit 1
fi

echo "📡 API Endpoint: $API_ENDPOINT"
echo "📊 Generating mock data..."

# Call the mock data generation endpoint
RESPONSE=$(curl -s -X POST "$API_ENDPOINT/api/generate-data" \
    -H "Content-Type: application/json" \
    -w "\n%{http_code}")

HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | sed '$d')

if [ "$HTTP_CODE" -eq 200 ]; then
    echo "✅ Data initialization complete!"
    echo "$BODY" | python3 -m json.tool 2>/dev/null || echo "$BODY"
else
    echo "❌ Data initialization failed with HTTP $HTTP_CODE"
    echo "$BODY"
    exit 1
fi

echo ""
echo "🎉 Database is ready! You can now use the dashboard."
echo ""
