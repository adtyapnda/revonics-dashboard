#!/bin/bash

# ReVonics Backend Deployment Script
# This script builds and deploys the backend to AWS using SAM

set -e

echo "🚀 Starting ReVonics Backend Deployment..."

# Check if AWS CLI is installed
if ! command -v aws &> /dev/null; then
    echo "❌ AWS CLI is not installed. Please install it first."
    exit 1
fi

# Check if SAM CLI is installed
if ! command -v sam &> /dev/null; then
    echo "❌ SAM CLI is not installed. Please install it first."
    echo "Install with: pip install aws-sam-cli"
    exit 1
fi

# Check AWS credentials
echo "📋 Checking AWS credentials..."
if ! aws sts get-caller-identity &> /dev/null; then
    echo "❌ AWS credentials not configured. Run 'aws configure' first."
    exit 1
fi

# Get AWS region
AWS_REGION=$(aws configure get region)
if [ -z "$AWS_REGION" ]; then
    AWS_REGION="us-east-1"
    echo "⚠️  No region configured, using default: $AWS_REGION"
fi

# Set stack name
STACK_NAME="revonics-dashboard"

echo "📦 Building SAM application..."
sam build

echo "🚀 Deploying to AWS..."
sam deploy \
    --stack-name $STACK_NAME \
    --region $AWS_REGION \
    --capabilities CAPABILITY_IAM \
    --no-confirm-changeset \
    --no-fail-on-empty-changeset

echo "✅ Deployment complete!"

# Get API endpoint
API_ENDPOINT=$(aws cloudformation describe-stacks \
    --stack-name $STACK_NAME \
    --region $AWS_REGION \
    --query 'Stacks[0].Outputs[?OutputKey==`ApiEndpoint`].OutputValue' \
    --output text)

echo ""
echo "📡 API Endpoint: $API_ENDPOINT"
echo ""
echo "🎯 Next steps:"
echo "1. Initialize data: curl -X POST $API_ENDPOINT/api/generate-data"
echo "2. Update frontend .env file with: VITE_API_BASE_URL=$API_ENDPOINT"
echo ""
