# ReVonics Backend Deployment Guide

This guide walks you through deploying the ReVonics backend to AWS using AWS SAM (Serverless Application Model).

## Prerequisites

1. **AWS Account**: You need an active AWS account
2. **AWS CLI**: Install from https://aws.amazon.com/cli/
3. **SAM CLI**: Install with `pip install aws-sam-cli`
4. **Python 3.11**: Required for local testing
5. **AWS Credentials**: Configure with `aws configure`

## Quick Start

### 1. Configure AWS Credentials

```bash
aws configure
```

Enter your:
- AWS Access Key ID
- AWS Secret Access Key
- Default region (e.g., `us-east-1`)
- Default output format (e.g., `json`)

### 2. Deploy Backend

```bash
cd backend
chmod +x deploy.sh
./deploy.sh
```

This script will:
- Build the SAM application
- Deploy all Lambda functions
- Create DynamoDB tables
- Set up API Gateway
- Output the API endpoint URL

### 3. Initialize Database

```bash
chmod +x init-data.sh
./init-data.sh
```

This will populate the database with 50 vehicles and associated mock data.

### 4. Update Frontend Configuration

Create `frontend/.env` file:

```env
VITE_API_BASE_URL=https://your-api-id.execute-api.us-east-1.amazonaws.com/prod
```

Replace with the actual API endpoint from the deployment output.

## Manual Deployment Steps

If you prefer manual deployment:

### Build

```bash
cd backend
sam build
```

### Deploy (First Time)

```bash
sam deploy --guided
```

Follow the prompts:
- Stack Name: `revonics-dashboard`
- AWS Region: Your preferred region
- Confirm changes: Y
- Allow SAM CLI IAM role creation: Y
- Disable rollback: N
- Save arguments to configuration file: Y

### Deploy (Subsequent Times)

```bash
sam deploy
```

## Testing the Deployment

### Test API Endpoints

```bash
# Get API endpoint
API_ENDPOINT=$(aws cloudformation describe-stacks \
    --stack-name revonics-dashboard \
    --query 'Stacks[0].Outputs[?OutputKey==`ApiEndpoint`].OutputValue' \
    --output text)

# Generate mock data
curl -X POST "$API_ENDPOINT/api/generate-data"

# Get vehicles
curl "$API_ENDPOINT/api/vehicles"

# Get predictions
curl "$API_ENDPOINT/api/predictions"

# Get appointments
curl "$API_ENDPOINT/api/appointments"

# Get insights
curl "$API_ENDPOINT/api/insights"
```

## Architecture

The deployment creates:

### DynamoDB Tables
- `ReVonics-Vehicles`: Stores vehicle telemetry data
- `ReVonics-Predictions`: Stores failure predictions
- `ReVonics-Appointments`: Stores maintenance appointments
- `ReVonics-Insights`: Stores aggregated fault patterns

### Lambda Functions
- `VehiclesFunction`: Handles vehicle data queries
- `PredictionsFunction`: Handles prediction queries
- `AppointmentsFunction`: Handles appointment CRUD operations
- `InsightsFunction`: Handles insights and analytics
- `MockDataFunction`: Generates mock data for testing

### API Gateway
- REST API with CORS enabled
- Endpoints: `/api/vehicles`, `/api/predictions`, `/api/appointments`, `/api/insights`, `/api/generate-data`

## Cost Estimation

With AWS Free Tier:
- **Lambda**: 1M requests/month free
- **DynamoDB**: 25 GB storage + 25 WCU/RCU free
- **API Gateway**: 1M requests/month free

Expected monthly cost (beyond free tier): **$5-10** for light usage

## Monitoring

### View Logs

```bash
# List log groups
aws logs describe-log-groups --log-group-name-prefix /aws/lambda/revonics

# Tail logs for a specific function
sam logs -n VehiclesFunction --stack-name revonics-dashboard --tail
```

### CloudWatch Dashboard

1. Go to AWS Console → CloudWatch
2. View Lambda metrics (invocations, errors, duration)
3. View DynamoDB metrics (read/write capacity, throttles)

## Troubleshooting

### Deployment Fails

```bash
# Check SAM build
sam build --debug

# Validate template
sam validate

# Check CloudFormation events
aws cloudformation describe-stack-events --stack-name revonics-dashboard
```

### Lambda Errors

```bash
# View recent logs
sam logs -n VehiclesFunction --stack-name revonics-dashboard

# Test function locally
sam local invoke VehiclesFunction -e events/vehicles-event.json
```

### CORS Issues

If frontend can't connect:
1. Check API Gateway CORS settings in template.yaml
2. Verify `AllowOrigin` is set to `'*'` or your frontend domain
3. Redeploy after changes

## Cleanup

To delete all resources:

```bash
sam delete --stack-name revonics-dashboard
```

This will remove:
- All Lambda functions
- All DynamoDB tables (and data)
- API Gateway
- IAM roles

## Security Best Practices

1. **API Authentication**: Add API keys or Cognito authentication
2. **CORS**: Restrict `AllowOrigin` to your frontend domain
3. **IAM Roles**: Use least-privilege permissions
4. **Encryption**: Enable DynamoDB encryption at rest
5. **VPC**: Deploy Lambdas in VPC for additional security

## Next Steps

1. Set up CI/CD pipeline (GitHub Actions, AWS CodePipeline)
2. Add custom domain name (Route 53 + ACM certificate)
3. Implement authentication (AWS Cognito)
4. Add monitoring and alerting (CloudWatch Alarms)
5. Set up backup strategy (DynamoDB backups)

## Support

For issues or questions:
- Check AWS SAM documentation: https://docs.aws.amazon.com/serverless-application-model/
- Review CloudFormation events for deployment errors
- Check Lambda logs in CloudWatch
