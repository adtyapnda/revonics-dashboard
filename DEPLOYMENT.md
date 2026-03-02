# ReVonics Dashboard - Complete Deployment Guide

This guide covers deploying both the backend (AWS SAM) and frontend (AWS Amplify) for the ReVonics Dashboard.

## Prerequisites

1. **AWS Account**: Active AWS account with appropriate permissions
2. **AWS CLI**: Install from https://aws.amazon.com/cli/
3. **SAM CLI**: Install with `pip install aws-sam-cli`
4. **Node.js**: Version 18+ for frontend build
5. **Python 3.11**: Required for backend
6. **AWS Credentials**: Configure with `aws configure`

## Deployment Overview

1. Deploy Backend (AWS SAM + Lambda + DynamoDB + API Gateway)
2. Initialize Database with mock data
3. Deploy Frontend (AWS Amplify)
4. Configure environment variables

---

## Part 1: Backend Deployment

### Step 1: Configure AWS Credentials

```bash
aws configure
```

Enter your:
- AWS Access Key ID
- AWS Secret Access Key
- Default region (e.g., `us-east-1`)
- Default output format (e.g., `json`)

### Step 2: Deploy Backend

**Linux/Mac:**
```bash
cd backend
chmod +x deploy.sh
./deploy.sh
```

**Windows (PowerShell):**
```powershell
cd backend
.\deploy.ps1
```

This script will:
- Build the SAM application
- Deploy all Lambda functions
- Create DynamoDB tables
- Set up API Gateway
- Output the API endpoint URL

**Save the API endpoint URL** - you'll need it for the frontend!

### Step 3: Initialize Database

**Linux/Mac:**
```bash
chmod +x init-data.sh
./init-data.sh
```

**Windows (PowerShell):**
```powershell
.\init-data.ps1
```

This populates the database with 50 vehicles and associated mock data.

---

## Part 2: Frontend Deployment

### Option A: Deploy to AWS Amplify (Recommended)

#### Method 1: Deploy from Git Repository

1. **Push code to Git** (GitHub, GitLab, Bitbucket, etc.)

2. **Go to AWS Amplify Console:**
   - https://console.aws.amazon.com/amplify/

3. **Create new app:**
   - Click "New app" → "Host web app"
   - Choose "Deploy from Git"
   - Connect your Git provider
   - Select repository and branch
   - Amplify will automatically detect the `amplify.yml` configuration

4. **Configure build settings:**
   - Build command: `npm run build`
   - Base directory: `frontend`
   - Build output directory: `dist`
   - (These are already configured in `amplify.yml`)

5. **Add environment variables:**
   - Go to "Environment variables" in Amplify Console
   - Add: `VITE_API_ENDPOINT` = `<your-api-gateway-url>`
   - Example: `https://abc123.execute-api.us-east-1.amazonaws.com/prod`

6. **Deploy:**
   - Click "Save and deploy"
   - Amplify will build and deploy automatically
   - You'll get a URL like: `https://main.d1234567890.amplifyapp.com`

#### Method 2: Manual Deployment (Without Git)

1. **Build the frontend locally:**

**Linux/Mac:**
```bash
cd frontend
chmod +x deploy-amplify.sh
./deploy-amplify.sh
```

**Windows (PowerShell):**
```powershell
cd frontend
.\deploy-amplify.ps1
```

2. **Go to AWS Amplify Console:**
   - https://console.aws.amazon.com/amplify/

3. **Create new app:**
   - Click "New app" → "Host web app"
   - Choose "Deploy without Git provider"
   - App name: `revonics-dashboard`
   - Environment name: `production`

4. **Upload build:**
   - Drag and drop the `frontend/dist` folder
   - Or use AWS CLI:
   ```bash
   aws amplify create-app --name revonics-dashboard --region us-east-1
   ```

5. **Configure environment variables:**
   - Add: `VITE_API_ENDPOINT` = `<your-api-gateway-url>`

### Option B: Deploy to S3 + CloudFront

If you prefer S3 hosting:

1. **Build frontend:**
```bash
cd frontend
npm run build
```

2. **Create S3 bucket:**
```bash
aws s3 mb s3://revonics-dashboard-frontend
aws s3 website s3://revonics-dashboard-frontend --index-document index.html
```

3. **Upload build:**
```bash
aws s3 sync dist/ s3://revonics-dashboard-frontend --delete
```

4. **Configure CloudFront** (optional, for HTTPS and CDN)

---

## Testing the Deployment

### Test Backend API

```bash
# Set your API endpoint
API_ENDPOINT="https://your-api-id.execute-api.us-east-1.amazonaws.com/prod"

# Test endpoints
curl "$API_ENDPOINT/api/vehicles"
curl "$API_ENDPOINT/api/predictions"
curl "$API_ENDPOINT/api/appointments"
curl "$API_ENDPOINT/api/insights"
```

### Test Frontend

1. Open the Amplify URL in your browser
2. Verify the dashboard loads
3. Check that data appears in all components
4. Test filtering, sorting, and modal interactions

---

## Architecture

### Backend (AWS)
- **Lambda Functions**: 5 functions for API endpoints
- **DynamoDB**: 4 tables for data storage
- **API Gateway**: REST API with CORS enabled
- **IAM Roles**: Least-privilege permissions

### Frontend (AWS Amplify)
- **Hosting**: Amplify Hosting with CDN
- **Build**: Automated builds from Git
- **SSL**: Automatic HTTPS certificate
- **Environment Variables**: Secure configuration

---

## Cost Estimation

### AWS Free Tier (First 12 months)
- **Lambda**: 1M requests/month free
- **DynamoDB**: 25 GB storage + 25 WCU/RCU free
- **API Gateway**: 1M requests/month free
- **Amplify**: 1000 build minutes/month, 15 GB storage, 5 GB bandwidth free

### Beyond Free Tier
- **Backend**: $5-10/month for light usage
- **Frontend**: $1-5/month for light traffic
- **Total**: ~$10-15/month

---

## Monitoring

### Backend Monitoring

```bash
# View Lambda logs
sam logs -n VehiclesFunction --stack-name revonics-dashboard --tail

# Check CloudWatch metrics
aws cloudwatch get-metric-statistics \
  --namespace AWS/Lambda \
  --metric-name Invocations \
  --dimensions Name=FunctionName,Value=revonics-VehiclesFunction \
  --start-time 2026-03-01T00:00:00Z \
  --end-time 2026-03-01T23:59:59Z \
  --period 3600 \
  --statistics Sum
```

### Frontend Monitoring

- Go to Amplify Console → Your App → Monitoring
- View build history, deployment logs, and traffic metrics

---

## Troubleshooting

### Backend Issues

**Deployment fails:**
```bash
sam build --debug
sam validate
aws cloudformation describe-stack-events --stack-name revonics-dashboard
```

**Lambda errors:**
```bash
sam logs -n VehiclesFunction --stack-name revonics-dashboard
```

**CORS errors:**
- Check `template.yaml` CORS settings
- Verify `AllowOrigin` includes your frontend domain
- Redeploy after changes

### Frontend Issues

**Build fails:**
- Check Node.js version (18+)
- Verify `package.json` dependencies
- Check Amplify build logs

**API connection fails:**
- Verify `VITE_API_ENDPOINT` environment variable
- Check CORS settings in backend
- Verify API Gateway is deployed

**Environment variables not working:**
- Rebuild the app after adding variables
- Variables must start with `VITE_` for Vite

---

## Updating the Application

### Update Backend

```bash
cd backend
# Make code changes
./deploy.sh  # or .\deploy.ps1 on Windows
```

### Update Frontend

**With Git (Amplify auto-deploys):**
```bash
git add .
git commit -m "Update frontend"
git push
```

**Manual deployment:**
```bash
cd frontend
npm run build
# Upload dist folder to Amplify Console
```

---

## Cleanup

### Delete Backend

```bash
sam delete --stack-name revonics-dashboard
```

### Delete Frontend

1. Go to Amplify Console
2. Select your app
3. Actions → Delete app

Or via CLI:
```bash
aws amplify delete-app --app-id <your-app-id>
```

---

## Security Best Practices

1. **API Authentication**: Add API keys or AWS Cognito
2. **CORS**: Restrict to your frontend domain only
3. **IAM**: Use least-privilege permissions
4. **Encryption**: Enable DynamoDB encryption at rest
5. **Secrets**: Use AWS Secrets Manager for sensitive data
6. **HTTPS**: Always use HTTPS (Amplify provides this automatically)

---

## CI/CD Pipeline (Optional)

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to AWS

on:
  push:
    branches: [main]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy Backend
        run: |
          cd backend
          sam build
          sam deploy --no-confirm-changeset

  deploy-frontend:
    runs-on: ubuntu-latest
    needs: deploy-backend
    steps:
      - uses: actions/checkout@v2
      - name: Deploy Frontend
        run: |
          cd frontend
          npm ci
          npm run build
        # Amplify auto-deploys from Git
```

---

## Next Steps

1. ✅ Backend deployed with SAM
2. ✅ Database initialized with mock data
3. ✅ Frontend deployed to Amplify
4. 🔄 Add custom domain (Route 53)
5. 🔄 Implement authentication (Cognito)
6. 🔄 Set up monitoring alerts (CloudWatch)
7. 🔄 Configure backups (DynamoDB Point-in-Time Recovery)

---

## Support Resources

- **AWS SAM**: https://docs.aws.amazon.com/serverless-application-model/
- **AWS Amplify**: https://docs.amplify.aws/
- **Vite**: https://vitejs.dev/
- **React**: https://react.dev/

For issues, check:
1. CloudWatch Logs for Lambda errors
2. Amplify Console for build errors
3. Browser DevTools for frontend errors
