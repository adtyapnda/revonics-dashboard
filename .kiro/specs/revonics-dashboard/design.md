# Design Document: ReVonics Dashboard

## Overview

ReVonics is a full-stack automotive predictive maintenance dashboard built with a modern serverless architecture. The system consists of a React frontend with Tailwind CSS, Python AWS Lambda backend functions, and DynamoDB for data persistence. The application demonstrates predictive maintenance capabilities using simulated vehicle telemetry data across four main dashboard panels: Fleet Health Monitor, Predicted Failures, Service Scheduling, and Manufacturing Insights.

The architecture follows a clean separation between presentation (React components), business logic (Lambda functions), and data storage (DynamoDB), enabling scalability and maintainability.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph "Frontend Layer"
        UI[React + Tailwind UI]
        State[State Management]
    end
    
    subgraph "API Layer"
        Gateway[API Gateway]
    end
    
    subgraph "Backend Layer"
        Lambda1[Vehicle Data Lambda]
        Lambda2[Predictions Lambda]
        Lambda3[Scheduling Lambda]
        Lambda4[Insights Lambda]
        Lambda5[Mock Data Generator Lambda]
    end
    
    subgraph "Data Layer"
        DDB[(DynamoDB)]
    end
    
    UI --> State
    State --> Gateway
    Gateway --> Lambda1
    Gateway --> Lambda2
    Gateway --> Lambda3
    Gateway --> Lambda4
    Gateway --> Lambda5
    Lambda1 --> DDB
    Lambda2 --> DDB
    Lambda3 --> DDB
    Lambda4 --> DDB
    Lambda5 --> DDB
```

### Technology Stack

- **Frontend**: React 18+, Tailwind CSS 3+, Axios for HTTP requests, React Query for data fetching
- **Backend**: Python 3.11+, AWS Lambda, boto3 for DynamoDB access
- **API**: AWS API Gateway (REST API)
- **Database**: AWS DynamoDB with on-demand capacity
- **Build Tools**: Vite for frontend, AWS SAM or Serverless Framework for backend deployment

### Deployment Architecture

- Frontend deployed to AWS S3 + CloudFront for global CDN distribution
- Lambda functions deployed in a single AWS region with API Gateway
- DynamoDB tables in the same region as Lambda functions
- CORS configured on API Gateway to allow frontend domain

## Components and Interfaces

### Frontend Components

#### 1. Dashboard Container Component
- **Responsibility**: Main layout container, manages global state and data fetching
- **Props**: None (root component)
- **State**: Current active filters, refresh intervals, user preferences
- **Children**: FleetHealthMonitor, PredictedFailuresPanel, ServiceScheduler, ManufacturingInsightsPanel

#### 2. FleetHealthMonitor Component
- **Responsibility**: Display vehicle telemetry and risk scores
- **Props**: `vehicles: Vehicle[]`, `onFilterChange: (filter: FilterCriteria) => void`
- **State**: Sort column, sort direction, filter criteria
- **Key Features**: 
  - Data table with sortable columns
  - Risk score visualization (color-coded badges)
  - Filter controls for risk threshold
  - Auto-refresh every 5 seconds

#### 3. PredictedFailuresPanel Component
- **Responsibility**: Display predicted failures with severity levels
- **Props**: `predictions: Prediction[]`, `onFilterChange: (filter: FilterCriteria) => void`
- **State**: Severity filter, sort criteria
- **Key Features**:
  - List view with severity badges
  - Time-until-failure countdown
  - Severity filtering (Critical, High, Medium, Low)
  - Sort by date or severity

#### 4. ServiceScheduler Component
- **Responsibility**: Manage maintenance appointments
- **Props**: `appointments: Appointment[]`, `onCreateAppointment: (data: AppointmentData) => void`, `onUpdateAppointment: (id: string, data: AppointmentData) => void`, `onCancelAppointment: (id: string) => void`
- **State**: Form data, selected appointment, date range filter
- **Key Features**:
  - Calendar view or list view toggle
  - Create/edit appointment modal
  - Date range filtering
  - Vehicle ID search

#### 5. ManufacturingInsightsPanel Component
- **Responsibility**: Display fault patterns and trends
- **Props**: `insights: InsightData[]`, `onExport: (format: 'csv' | 'json') => void`
- **State**: Filter criteria (model, date range), chart view type
- **Key Features**:
  - Bar chart for fault frequency
  - Trend line visualization
  - Model and date range filters
  - Export buttons (CSV/JSON)

#### 6. ExportButton Component
- **Responsibility**: Trigger data export
- **Props**: `data: any[]`, `filename: string`, `format: 'csv' | 'json'`
- **State**: Loading state during export
- **Key Features**: Downloads file to user's browser

### Backend Lambda Functions

#### 1. Vehicle Data Handler (`/api/vehicles`)
- **Methods**: GET
- **Responsibility**: Retrieve vehicle telemetry data with optional filtering
- **Query Parameters**: `riskThreshold?: number`, `sortBy?: string`, `sortOrder?: 'asc' | 'desc'`
- **Response**: `{ vehicles: Vehicle[], timestamp: string }`
- **DynamoDB Operations**: Scan VehiclesTable, filter and sort in memory

#### 2. Predictions Handler (`/api/predictions`)
- **Methods**: GET
- **Responsibility**: Retrieve predicted failures with optional severity filtering
- **Query Parameters**: `severity?: string`, `sortBy?: string`
- **Response**: `{ predictions: Prediction[], timestamp: string }`
- **DynamoDB Operations**: Query PredictionsTable with optional GSI on severity

#### 3. Appointments Handler (`/api/appointments`)
- **Methods**: GET, POST, PUT, DELETE
- **Responsibility**: CRUD operations for maintenance appointments
- **Request Body (POST/PUT)**: `{ vehicleId: string, serviceType: string, scheduledDate: string, notes?: string }`
- **Response**: `{ appointment: Appointment }` or `{ appointments: Appointment[] }`
- **DynamoDB Operations**: GetItem, PutItem, UpdateItem, DeleteItem on AppointmentsTable

#### 4. Insights Handler (`/api/insights`)
- **Methods**: GET
- **Responsibility**: Retrieve manufacturing insights with aggregated fault patterns
- **Query Parameters**: `model?: string`, `startDate?: string`, `endDate?: string`
- **Response**: `{ insights: InsightData[], trends: TrendData[] }`
- **DynamoDB Operations**: Query InsightsTable, aggregate data in Lambda

#### 5. Mock Data Generator (`/api/generate-data`)
- **Methods**: POST
- **Responsibility**: Generate and populate simulated vehicle data
- **Request Body**: `{ vehicleCount?: number, updateInterval?: number }`
- **Response**: `{ message: string, vehiclesGenerated: number }`
- **DynamoDB Operations**: BatchWriteItem to populate all tables
- **Scheduled Execution**: CloudWatch Events trigger every 10 seconds for data updates

### API Interface Contracts

#### Vehicle Object
```typescript
interface Vehicle {
  vehicleId: string;
  model: string;
  year: number;
  telemetry: {
    engineTemp: number;      // Celsius, 60-120
    oilPressure: number;      // PSI, 20-80
    brakeWear: number;        // Percentage, 0-100
    batteryHealth: number;    // Percentage, 0-100
  };
  riskScore: number;          // 0-100
  lastUpdated: string;        // ISO 8601 timestamp
}
```

#### Prediction Object
```typescript
interface Prediction {
  predictionId: string;
  vehicleId: string;
  failureType: string;        // e.g., "Engine Overheating", "Brake Failure"
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  predictedDate: string;      // ISO 8601 timestamp
  confidence: number;         // Percentage, 0-100
  estimatedDaysUntilFailure: number;
  createdAt: string;
}
```

#### Appointment Object
```typescript
interface Appointment {
  appointmentId: string;
  vehicleId: string;
  serviceType: string;
  scheduledDate: string;      // ISO 8601 timestamp
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}
```

#### InsightData Object
```typescript
interface InsightData {
  failureType: string;
  frequency: number;          // Count of occurrences
  affectedModels: string[];
  trend: 'Increasing' | 'Stable' | 'Decreasing';
  trendPercentage: number;    // Change over time period
}
```

## Data Models

### DynamoDB Table Schemas

#### VehiclesTable
- **Primary Key**: `vehicleId` (String, Partition Key)
- **Attributes**:
  - `model` (String)
  - `year` (Number)
  - `engineTemp` (Number)
  - `oilPressure` (Number)
  - `brakeWear` (Number)
  - `batteryHealth` (Number)
  - `riskScore` (Number)
  - `lastUpdated` (String)
- **GSI**: None required for MVP

#### PredictionsTable
- **Primary Key**: `predictionId` (String, Partition Key)
- **Attributes**:
  - `vehicleId` (String)
  - `failureType` (String)
  - `severity` (String)
  - `predictedDate` (String)
  - `confidence` (Number)
  - `estimatedDaysUntilFailure` (Number)
  - `createdAt` (String)
- **GSI**: `severity-index` (Partition Key: `severity`, Sort Key: `predictedDate`)

#### AppointmentsTable
- **Primary Key**: `appointmentId` (String, Partition Key)
- **Attributes**:
  - `vehicleId` (String)
  - `serviceType` (String)
  - `scheduledDate` (String)
  - `status` (String)
  - `notes` (String)
  - `createdAt` (String)
  - `updatedAt` (String)
- **GSI**: `vehicleId-index` (Partition Key: `vehicleId`, Sort Key: `scheduledDate`)

#### InsightsTable
- **Primary Key**: `failureType` (String, Partition Key)
- **Attributes**:
  - `frequency` (Number)
  - `affectedModels` (List of Strings)
  - `trend` (String)
  - `trendPercentage` (Number)
  - `lastCalculated` (String)
- **GSI**: None required for MVP

### Data Generation Logic

The Mock Data Generator will use the following algorithms:

1. **Risk Score Calculation**:
   ```python
   def calculate_risk_score(telemetry):
       risk = 0
       # Engine temp: risk increases above 100°C
       if telemetry['engineTemp'] > 100:
           risk += (telemetry['engineTemp'] - 100) * 2
       # Oil pressure: risk increases below 30 PSI
       if telemetry['oilPressure'] < 30:
           risk += (30 - telemetry['oilPressure']) * 1.5
       # Brake wear: risk increases above 70%
       if telemetry['brakeWear'] > 70:
           risk += (telemetry['brakeWear'] - 70)
       # Battery health: risk increases below 50%
       if telemetry['batteryHealth'] < 50:
           risk += (50 - telemetry['batteryHealth']) * 0.8
       return min(100, max(0, risk))
   ```

2. **Failure Prediction Generation**:
   - Generate predictions for vehicles with risk scores > 50
   - Severity based on risk score: Critical (80-100), High (65-79), Medium (50-64)
   - Estimated days until failure inversely proportional to risk score

3. **Manufacturing Insights Aggregation**:
   - Group predictions by failure type
   - Count frequency across all vehicles
   - Calculate trend by comparing current period to previous period


## Correctness Properties

A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.

### Property Reflection

After analyzing all acceptance criteria, I identified the following redundancies to eliminate:

- Properties 1.1 and 2.1 both test that rendered components display required fields - these can be combined into a general "component rendering completeness" property
- Properties 1.4, 2.2, 3.5, and 4.3 all test filtering functionality - these share the same underlying pattern
- Properties 1.5 and 2.3 both test sorting functionality - these share the same pattern
- Properties 5.1, 5.2, and 5.3 all test export functionality - these can be combined
- Properties 9.1, 9.2, 9.3, and 9.4 all test data persistence round-trips - these share the same pattern

### Core Properties

#### Property 1: Component Rendering Completeness
*For any* vehicle, prediction, or appointment object, when rendered by its respective component, all required fields from the data model should be present in the rendered output.
**Validates: Requirements 1.1, 2.1, 2.5**

#### Property 2: Risk Score Calculation Correctness
*For any* vehicle telemetry data, the calculated risk score should follow the defined algorithm: increasing for engine temp > 100°C, oil pressure < 30 PSI, brake wear > 70%, and battery health < 50%, with the result bounded between 0 and 100.
**Validates: Requirements 1.3, 7.2**

#### Property 3: Filter Correctness
*For any* collection of items (vehicles, predictions, appointments, or insights) and any filter criteria, all items in the filtered result should satisfy the filter predicate, and no items satisfying the predicate should be excluded.
**Validates: Requirements 1.4, 2.2, 3.5, 4.3, 8.2, 8.4**

#### Property 4: Sort Correctness
*For any* collection of items and any sort column and direction, the resulting list should be ordered such that for any two adjacent items, the comparison of their sort column values matches the specified direction.
**Validates: Requirements 1.5, 2.3**

#### Property 5: CRUD Operation Completeness
*For any* valid appointment data, creating an appointment should make it retrievable, updating it should reflect the changes when retrieved, and deleting it should make it no longer retrievable.
**Validates: Requirements 3.1, 3.2, 3.3, 3.4, 8.3**

#### Property 6: Aggregation Accuracy
*For any* set of predictions, the aggregated fault patterns should correctly group by failure type, and the frequency count for each type should equal the number of predictions with that failure type.
**Validates: Requirements 4.1, 4.2**

#### Property 7: Trend Calculation Correctness
*For any* time-series fault pattern data with two time periods, the trend direction (Increasing/Stable/Decreasing) should correctly reflect whether the current period frequency is greater than, equal to, or less than the previous period frequency.
**Validates: Requirements 4.4**

#### Property 8: Export Format Validity
*For any* data collection and export format (CSV or JSON), the exported output should be valid according to the format specification and should contain all fields from the source data plus timestamps and metadata.
**Validates: Requirements 4.5, 5.1, 5.2, 5.3, 5.5**

#### Property 9: Data Generation Constraints
*For any* vehicle generated by the Mock Data Generator, all telemetry values should be within specified ranges: engine temperature [60-120°C], oil pressure [20-80 PSI], brake wear [0-100%], and battery health [0-100%].
**Validates: Requirements 7.1**

#### Property 10: Prediction Variety
*For any* batch of generated predictions with size > 10, there should be at least 2 different severity levels and at least 2 different failure types represented.
**Validates: Requirements 7.3**

#### Property 11: Input Validation
*For any* invalid API request data (missing required fields, out-of-range values, invalid types), the backend should reject the request and return an error response with a descriptive message.
**Validates: Requirements 8.7**

#### Property 12: Data Persistence Round-Trip
*For any* data object (vehicle, prediction, appointment, or insight), writing it to the database and then reading it back should produce an equivalent object with all fields preserved.
**Validates: Requirements 9.1, 9.2, 9.3, 9.4, 9.5**

#### Property 13: UI Feedback Consistency
*For any* user interaction (button click, form submission), the UI should provide visual feedback by updating state (loading indicator, success message, or error message) within the same render cycle.
**Validates: Requirements 10.4, 10.5, 10.6**

## Error Handling

### Frontend Error Handling

1. **Network Errors**: Display user-friendly error messages when API calls fail due to network issues
2. **Validation Errors**: Show inline validation errors on form fields before submission
3. **API Errors**: Parse error responses from backend and display appropriate messages
4. **Loading States**: Show loading indicators during async operations to prevent user confusion
5. **Fallback UI**: Display fallback content when data fails to load (e.g., "No data available")

### Backend Error Handling

1. **Input Validation**: Validate all request parameters and body data, return 400 Bad Request with error details
2. **Database Errors**: Catch DynamoDB exceptions, log errors, return 500 Internal Server Error with generic message
3. **Not Found**: Return 404 Not Found when requested resources don't exist
4. **Lambda Timeouts**: Set appropriate timeout values (30 seconds) and handle timeout scenarios gracefully
5. **CORS Errors**: Configure API Gateway CORS properly to prevent cross-origin issues

### Error Response Format

All API error responses should follow this structure:
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": {}
  }
}
```

## Testing Strategy

### Dual Testing Approach

The ReVonics dashboard will use both unit testing and property-based testing to ensure comprehensive coverage:

- **Unit tests**: Verify specific examples, edge cases, and error conditions
- **Property tests**: Verify universal properties across all inputs

Both approaches are complementary and necessary. Unit tests catch concrete bugs in specific scenarios, while property tests verify general correctness across a wide range of inputs.

### Property-Based Testing Configuration

**Library Selection**:
- **Frontend**: Use `fast-check` library for JavaScript/TypeScript property-based testing
- **Backend**: Use `hypothesis` library for Python property-based testing

**Test Configuration**:
- Each property test must run a minimum of 100 iterations to ensure adequate input coverage
- Each property test must include a comment tag referencing the design document property
- Tag format: `// Feature: revonics-dashboard, Property {number}: {property_text}`

**Property Test Implementation**:
- Each correctness property listed above must be implemented by a single property-based test
- Tests should generate random valid inputs using the PBT library's generators
- Tests should assert that the property holds for all generated inputs

### Unit Testing Strategy

**Frontend Unit Tests** (using Jest + React Testing Library):
- Component rendering tests for each major component
- User interaction tests (button clicks, form submissions)
- State management tests
- Edge cases: empty data, single item, maximum items
- Error scenarios: failed API calls, invalid data

**Backend Unit Tests** (using pytest):
- Lambda handler tests for each endpoint
- Input validation tests with invalid data
- DynamoDB operation mocking tests
- Risk score calculation tests with boundary values
- Data generation tests with edge cases

**Integration Tests**:
- End-to-end API tests using actual DynamoDB Local
- Frontend integration tests with mocked API responses
- Test complete user workflows (create appointment, export data, etc.)

### Test Coverage Goals

- Minimum 80% code coverage for both frontend and backend
- 100% coverage of all API endpoints
- All 13 correctness properties implemented as property-based tests
- Edge cases and error conditions covered by unit tests

### Testing Workflow

1. Run unit tests during development for fast feedback
2. Run property tests before commits to catch general correctness issues
3. Run integration tests in CI/CD pipeline before deployment
4. Monitor test execution time and optimize slow tests

### Example Property Test Structure

**Frontend (TypeScript with fast-check)**:
```typescript
// Feature: revonics-dashboard, Property 3: Filter Correctness
test('filtered vehicles satisfy filter predicate', () => {
  fc.assert(
    fc.property(
      fc.array(vehicleArbitrary),
      fc.integer({ min: 0, max: 100 }),
      (vehicles, riskThreshold) => {
        const filtered = filterVehiclesByRisk(vehicles, riskThreshold);
        return filtered.every(v => v.riskScore >= riskThreshold);
      }
    ),
    { numRuns: 100 }
  );
});
```

**Backend (Python with hypothesis)**:
```python
# Feature: revonics-dashboard, Property 2: Risk Score Calculation Correctness
@given(
    engine_temp=st.floats(min_value=60, max_value=120),
    oil_pressure=st.floats(min_value=20, max_value=80),
    brake_wear=st.floats(min_value=0, max_value=100),
    battery_health=st.floats(min_value=0, max_value=100)
)
@settings(max_examples=100)
def test_risk_score_bounds(engine_temp, oil_pressure, brake_wear, battery_health):
    telemetry = {
        'engineTemp': engine_temp,
        'oilPressure': oil_pressure,
        'brakeWear': brake_wear,
        'batteryHealth': battery_health
    }
    risk_score = calculate_risk_score(telemetry)
    assert 0 <= risk_score <= 100
```
