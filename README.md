# ReVonics Dashboard

A full-stack automotive predictive maintenance dashboard with React frontend and AWS Lambda backend.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- Python 3.11+
- AWS Account with CLI configured
- AWS SAM CLI (`pip install aws-sam-cli`)

### Local Development (Mock Data)

```bash
# Frontend
cd frontend
npm install
npm run dev
```

The dashboard will run at `http://localhost:5173` with mock data.

### AWS Deployment

```bash
# Deploy backend
cd backend
./deploy.sh  # or deploy.ps1 on Windows

# Initialize database
./init-data.sh  # or init-data.ps1 on Windows

# Configure frontend
cd ../frontend
echo "VITE_API_BASE_URL=<your-api-endpoint>" > .env

# Run frontend with real data
npm run dev
```

See [backend/DEPLOYMENT.md](backend/DEPLOYMENT.md) for detailed deployment instructions.

## 📋 Features

- **Fleet Health Monitor**: Real-time vehicle telemetry and risk scores
- **Predicted Failures**: AI-powered failure predictions with severity levels
- **Service Scheduler**: Appointment management system
- **Manufacturing Insights**: Fault pattern analytics and trends
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Dark Theme**: Sleek, minimal pure black UI

## 🏗️ Architecture

### Frontend
- React 18 + TypeScript
- Vite for fast development
- Tailwind CSS for styling
- React Query for data fetching
- Axios for API calls

### Backend
- AWS Lambda (Python 3.11)
- DynamoDB for data storage
- API Gateway for REST API
- AWS SAM for infrastructure as code

## 📁 Project Structure

```
.
├── frontend/           # React frontend application
│   ├── src/
│   │   ├── components/ # UI components
│   │   ├── api/        # API client
│   │   ├── hooks/      # React Query hooks
│   │   ├── types/      # TypeScript interfaces
│   │   └── utils/      # Utility functions
│   └── package.json
│
├── backend/            # AWS Lambda backend
│   ├── src/
│   │   ├── handlers.py         # Lambda handlers
│   │   ├── models.py           # Data models
│   │   ├── risk_calculator.py  # Risk scoring
│   │   └── mock_data_generator.py
│   ├── tests/          # Backend tests
│   ├── template.yaml   # SAM template
│   └── deploy.sh       # Deployment script
│
└── .kiro/
    ├── specs/          # Feature specifications
    └── steering/       # Project guidelines
```

## 🧪 Testing

### Backend Tests

```bash
cd backend
pip install -r requirements.txt
pytest
```

### Frontend Tests

```bash
cd frontend
npm test
```

## 🔧 Configuration

### Environment Variables

**Frontend** (`.env`):
```env
VITE_API_BASE_URL=https://your-api.execute-api.us-east-1.amazonaws.com/prod
```

**Backend** (set by SAM):
- `VEHICLES_TABLE`: DynamoDB table name
- `PREDICTIONS_TABLE`: DynamoDB table name
- `APPOINTMENTS_TABLE`: DynamoDB table name
- `INSIGHTS_TABLE`: DynamoDB table name

## 📊 API Endpoints

- `GET /api/vehicles` - Get all vehicles with telemetry
- `GET /api/predictions` - Get failure predictions
- `GET /api/appointments` - Get appointments
- `POST /api/appointments` - Create appointment
- `PUT /api/appointments/{id}` - Update appointment
- `DELETE /api/appointments/{id}` - Delete appointment
- `GET /api/insights` - Get manufacturing insights
- `POST /api/generate-data` - Generate mock data

## 🎨 UI Theme

The dashboard features a sleek, minimal pure black theme:
- Pure black background (#000000)
- Zinc-900 cards (#18181b)
- White text and accents
- Minimal borders and flat design
- Color-coded risk indicators

## 📝 Development Workflow

This project follows a spec-driven development approach:

1. **Requirements** → Define user stories and acceptance criteria
2. **Design** → Create technical design and correctness properties
3. **Tasks** → Break down into implementation tasks
4. **Implementation** → Build features incrementally
5. **Testing** → Validate with unit and property-based tests

See `.kiro/specs/revonics-dashboard/` for the complete specification.

## 🚢 Deployment

### Production Deployment

1. Deploy backend to AWS
2. Build frontend for production
3. Deploy frontend to S3 + CloudFront (optional)
4. Configure custom domain (optional)

See [backend/DEPLOYMENT.md](backend/DEPLOYMENT.md) for detailed instructions.

### Cost Estimation

With AWS Free Tier: **$0-5/month** for light usage

## 🔒 Security

- CORS configured for API Gateway
- IAM roles with least-privilege permissions
- DynamoDB encryption at rest
- Input validation on all endpoints

## 📚 Documentation

- [Deployment Guide](backend/DEPLOYMENT.md)
- [Requirements](.kiro/specs/revonics-dashboard/requirements.md)
- [Design Document](.kiro/specs/revonics-dashboard/design.md)
- [Task List](.kiro/specs/revonics-dashboard/tasks.md)

## 🤝 Contributing

1. Follow the spec-driven development workflow
2. Write tests for new features
3. Use TypeScript for frontend code
4. Follow Python best practices for backend
5. Keep implementations minimal and focused

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

For issues or questions:
- Check the [Deployment Guide](backend/DEPLOYMENT.md)
- Review CloudWatch logs for backend errors
- Check browser console for frontend errors
- Review the spec documents in `.kiro/specs/`

## 🎯 Roadmap

- [ ] Add authentication (AWS Cognito)
- [ ] Implement real-time updates (WebSockets)
- [ ] Add more visualization charts
- [ ] Mobile app (React Native)
- [ ] Advanced analytics and ML models
- [ ] Multi-tenant support

## Technology Stack

- **Frontend**: React 18, Tailwind CSS, Vite, React Query, Axios
- **Backend**: Python 3.11, AWS Lambda, boto3
- **Database**: AWS DynamoDB
- **API**: AWS API Gateway
- **Testing**: Vitest, pytest, fast-check, hypothesis
