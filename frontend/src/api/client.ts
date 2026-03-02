/**
 * API client for ReVonics Dashboard
 * Falls back to mock data when VITE_API_BASE_URL is not set or API calls fail
 */

import axios, { AxiosError } from 'axios';
import type {
  Vehicle, Prediction, Appointment, InsightData,
  VehiclesResponse, PredictionsResponse, AppointmentsResponse,
  InsightsResponse, AppointmentResponse
} from '../types';
import { getMockData } from '../utils/mockDataGenerator';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';
const USE_MOCK_DATA = !API_BASE_URL;

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Helper to handle API calls with mock fallback
async function apiCallWithFallback<T>(
  apiCall: () => Promise<T>,
  mockData: T
): Promise<T> {
  if (USE_MOCK_DATA) {
    console.log('[API] Using mock data (VITE_API_BASE_URL not set)');
    return Promise.resolve(mockData);
  }
  
  try {
    return await apiCall();
  } catch (error) {
    const axiosError = error as AxiosError;
    console.warn('[API] Request failed, falling back to mock data:', axiosError.message);
    return mockData;
  }
}

/**
 * Get all vehicles with optional filtering and sorting
 */
export async function getVehicles(params?: {
  riskThreshold?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}): Promise<VehiclesResponse> {
  const mockData = getMockData();
  let vehicles = [...mockData.vehicles];
  
  // Apply filters to mock data
  if (params?.riskThreshold) {
    vehicles = vehicles.filter(v => v.riskScore >= params.riskThreshold!);
  }
  
  // Apply sorting to mock data
  if (params?.sortBy) {
    const reverse = params.sortOrder === 'desc';
    vehicles.sort((a, b) => {
      let aVal: any, bVal: any;
      
      if (params.sortBy === 'riskScore') {
        aVal = a.riskScore;
        bVal = b.riskScore;
      } else if (params.sortBy === 'model') {
        aVal = a.model;
        bVal = b.model;
      } else if (params.sortBy === 'year') {
        aVal = a.year;
        bVal = b.year;
      } else if (['engineTemp', 'oilPressure', 'brakeWear', 'batteryHealth'].includes(params.sortBy)) {
        aVal = a.telemetry[params.sortBy as keyof typeof a.telemetry];
        bVal = b.telemetry[params.sortBy as keyof typeof b.telemetry];
      } else {
        aVal = a.vehicleId;
        bVal = b.vehicleId;
      }
      
      if (aVal < bVal) return reverse ? 1 : -1;
      if (aVal > bVal) return reverse ? -1 : 1;
      return 0;
    });
  }
  
  const mockResponse: VehiclesResponse = {
    vehicles,
    timestamp: new Date().toISOString()
  };
  
  return apiCallWithFallback(
    async () => {
      const response = await apiClient.get<VehiclesResponse>('/api/vehicles', { params });
      return response.data;
    },
    mockResponse
  );
}

/**
 * Get predictions with optional severity filtering
 */
export async function getPredictions(params?: {
  severity?: string;
  sortBy?: string;
}): Promise<PredictionsResponse> {
  const mockData = getMockData();
  let predictions = [...mockData.predictions];
  
  // Apply filters to mock data
  if (params?.severity) {
    predictions = predictions.filter(p => p.severity === params.severity);
  }
  
  // Apply sorting to mock data
  if (params?.sortBy === 'predictedDate') {
    predictions.sort((a, b) => a.predictedDate.localeCompare(b.predictedDate));
  } else if (params?.sortBy === 'severity') {
    const severityOrder = { 'Critical': 0, 'High': 1, 'Medium': 2, 'Low': 3 };
    predictions.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);
  }
  
  const mockResponse: PredictionsResponse = {
    predictions,
    timestamp: new Date().toISOString()
  };
  
  return apiCallWithFallback(
    async () => {
      const response = await apiClient.get<PredictionsResponse>('/api/predictions', { params });
      return response.data;
    },
    mockResponse
  );
}

/**
 * Get appointments with optional filtering
 */
export async function getAppointments(params?: {
  vehicleId?: string;
  startDate?: string;
  endDate?: string;
}): Promise<AppointmentsResponse> {
  const mockData = getMockData();
  let appointments = [...mockData.appointments];
  
  // Apply filters to mock data
  if (params?.vehicleId) {
    appointments = appointments.filter(a => a.vehicleId === params.vehicleId);
  }
  if (params?.startDate) {
    appointments = appointments.filter(a => a.scheduledDate >= params.startDate!);
  }
  if (params?.endDate) {
    appointments = appointments.filter(a => a.scheduledDate <= params.endDate!);
  }
  
  const mockResponse: AppointmentsResponse = {
    appointments
  };
  
  return apiCallWithFallback(
    async () => {
      const response = await apiClient.get<AppointmentsResponse>('/api/appointments', { params });
      return response.data;
    },
    mockResponse
  );
}

/**
 * Create a new appointment
 */
export async function createAppointment(data: {
  vehicleId: string;
  serviceType: string;
  scheduledDate: string;
  notes?: string;
}): Promise<AppointmentResponse> {
  const mockAppointment: Appointment = {
    appointmentId: `APT-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
    vehicleId: data.vehicleId,
    serviceType: data.serviceType,
    scheduledDate: data.scheduledDate,
    status: 'Scheduled',
    notes: data.notes || '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  const mockResponse: AppointmentResponse = {
    appointment: mockAppointment
  };
  
  return apiCallWithFallback(
    async () => {
      const response = await apiClient.post<AppointmentResponse>('/api/appointments', data);
      return response.data;
    },
    mockResponse
  );
}

/**
 * Update an existing appointment
 */
export async function updateAppointment(
  id: string,
  data: Partial<Appointment>
): Promise<AppointmentResponse> {
  const mockData = getMockData();
  const existing = mockData.appointments.find(a => a.appointmentId === id);
  
  const mockAppointment: Appointment = {
    ...(existing || {
      appointmentId: id,
      vehicleId: '',
      serviceType: '',
      scheduledDate: '',
      status: 'Scheduled',
      createdAt: new Date().toISOString()
    }),
    ...data,
    updatedAt: new Date().toISOString()
  } as Appointment;
  
  const mockResponse: AppointmentResponse = {
    appointment: mockAppointment
  };
  
  return apiCallWithFallback(
    async () => {
      const response = await apiClient.put<AppointmentResponse>(`/api/appointments/${id}`, data);
      return response.data;
    },
    mockResponse
  );
}

/**
 * Delete an appointment
 */
export async function deleteAppointment(id: string): Promise<{ message: string }> {
  const mockResponse = { message: 'Appointment deleted successfully' };
  
  return apiCallWithFallback(
    async () => {
      const response = await apiClient.delete<{ message: string }>(`/api/appointments/${id}`);
      return response.data;
    },
    mockResponse
  );
}

/**
 * Get manufacturing insights with optional filtering
 */
export async function getInsights(params?: {
  model?: string;
  startDate?: string;
  endDate?: string;
}): Promise<InsightsResponse> {
  const mockData = getMockData();
  let insights = [...mockData.insights];
  
  // Apply filters to mock data
  if (params?.model) {
    insights = insights.filter(i => i.affectedModels.includes(params.model!));
  }
  if (params?.startDate && params?.endDate) {
    insights = insights.filter(i => {
      if (!i.lastCalculated) return true;
      return i.lastCalculated >= params.startDate! && i.lastCalculated <= params.endDate!;
    });
  }
  
  const mockResponse: InsightsResponse = {
    insights,
    timestamp: new Date().toISOString()
  };
  
  return apiCallWithFallback(
    async () => {
      const response = await apiClient.get<InsightsResponse>('/api/insights', { params });
      return response.data;
    },
    mockResponse
  );
}
