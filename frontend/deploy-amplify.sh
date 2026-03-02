#!/bin/bash

# Deploy ReVonics Dashboard Frontend to AWS Amplify
# This script helps set up and deploy the frontend to AWS Amplify

set -e

echo "=========================================="
echo "ReVonics Dashboard - Amplify Deployment"
echo "=========================================="
echo ""

# Check if AWS CLI is installed
if ! command -v aws &> /dev/null; then
    echo "Error: AWS CLI is not installed."
    echo "Please install it from: https://aws.amazon.com/cli/"
    exit 1
fi

# Check if user is logged in
if ! aws sts get-caller-identity &> /dev/null; then
    echo "Error: Not authenticated with AWS."
    echo "Please run: aws configure"
    exit 1
fi

echo "Step 1: Building the frontend..."
cd "$(dirname "$0")"
npm run build

echo ""
echo "Step 2: Frontend build completed successfully!"
echo ""
echo "=========================================="
echo "Manual Deployment Steps for AWS Amplify:"
echo "=========================================="
echo ""
echo "1. Go to AWS Amplify Console:"
echo "   https://console.aws.amazon.com/amplify/"
echo ""
echo "2. Click 'New app' > 'Host web app'"
echo ""
echo "3. Choose deployment method:"
echo "   Option A - Deploy from Git:"
echo "   - Connect your Git repository (GitHub, GitLab, etc.)"
echo "   - Select the repository and branch"
echo "   - Amplify will use the amplify.yml file in the root"
echo ""
echo "   Option B - Deploy without Git (Manual):"
echo "   - Choose 'Deploy without Git provider'"
echo "   - App name: revonics-dashboard"
echo "   - Environment name: production"
echo "   - Drag and drop the 'dist' folder or use AWS CLI"
echo ""
echo "4. Configure environment variables in Amplify Console:"
echo "   - VITE_API_ENDPOINT: Your API Gateway URL"
echo ""
echo "5. For manual deployment via AWS CLI:"
echo "   aws amplify create-app --name revonics-dashboard --region us-east-1"
echo ""
echo "Build output location: $(pwd)/dist"
echo ""
echo "=========================================="
echo "Next Steps:"
echo "=========================================="
echo "1. Deploy backend first: cd ../backend && ./deploy.sh"
echo "2. Get API Gateway URL from backend deployment output"
echo "3. Set VITE_API_ENDPOINT in Amplify environment variables"
echo "4. Trigger Amplify deployment"
echo ""
