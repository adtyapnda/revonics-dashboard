/**
 * TypeScript interfaces for ReVonics Dashboard data models
 */

export interface Telemetry {
  engineTemp: number;      // Celsius, 60-120
  oilPressure: number;     // PSI, 20-80
  brakeWear: number;       // Percentage, 0-100
  batteryHealth: number;   // Percentage, 0-100
}

export interface Vehicle {
  vehicleId: string;
  model: string;
  year: number;
  telemetry: Telemetry;
  riskScore: number;       // 0-100
  lastUpdated: string;     // ISO 8601 timestamp
}

export type SeverityLevel = 'Critical' | 'High' | 'Medium' | 'Low';

export interface Prediction {
  predictionId: string;
  vehicleId: string;
  failureType: string;
  severity: SeverityLevel;
  predictedDate: string;   // ISO 8601 timestamp
  confidence: number;      // Percentage, 0-100
  estimatedDaysUntilFailure: number;
  createdAt: string;
}

export type AppointmentStatus = 'Scheduled' | 'Completed' | 'Cancelled';

export interface Appointment {
  appointmentId: string;
  vehicleId: string;
  serviceType: string;
  scheduledDate: string;   // ISO 8601 timestamp
  status: AppointmentStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type TrendDirection = 'Increasing' | 'Stable' | 'Decreasing';

export interface InsightData {
  failureType: string;
  frequency: number;
  affectedModels: string[];
  trend: TrendDirection;
  trendPercentage: number;
  lastCalculated?: string;
}

// API Response types
export interface VehiclesResponse {
  vehicles: Vehicle[];
  timestamp: string;
}

export interface PredictionsResponse {
  predictions: Prediction[];
  timestamp: string;
}

export interface AppointmentsResponse {
  appointments: Appointment[];
}

export interface InsightsResponse {
  insights: InsightData[];
  timestamp: string;
}

export interface AppointmentResponse {
  appointment: Appointment;
}
