/**
 * Mock data generator for frontend development
 * Mirrors backend mock data generation logic
 */

import type { Vehicle, Prediction, Appointment, InsightData, Telemetry, SeverityLevel } from '../types';

const VEHICLE_MODELS = [
  'Amazon Voyager', 'Amazon Titan', 'Amazon Zenith',
  'Amazon Cascade', 'Amazon Horizon', 'Amazon Velocity',
  'Amazon Nexus', 'Amazon Phantom', 'Amazon Solstice',
  'Amazon Meridian', 'Amazon Eclipse', 'Amazon Vanguard'
];

const FAILURE_TYPES = [
  'Engine Overheating', 'Brake Failure', 'Battery Degradation',
  'Oil Pressure Drop', 'Transmission Issue', 'Suspension Wear',
  'Electrical System Fault', 'Cooling System Failure'
];

const SERVICE_TYPES = [
  'Preventive Maintenance', 'Brake Service', 'Battery Replacement',
  'Oil Change', 'Transmission Service', 'Electrical Repair',
  'Cooling System Service', 'Suspension Repair'
];

function randomFloat(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomChoice<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function generateId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
}

export function calculateRiskScore(telemetry: Telemetry): number {
  let risk = 0;
  
  if (telemetry.engineTemp > 100) {
    risk += (telemetry.engineTemp - 100) * 2;
  }
  
  if (telemetry.oilPressure < 30) {
    risk += (30 - telemetry.oilPressure) * 1.5;
  }
  
  if (telemetry.brakeWear > 70) {
    risk += (telemetry.brakeWear - 70);
  }
  
  if (telemetry.batteryHealth < 50) {
    risk += (50 - telemetry.batteryHealth) * 0.8;
  }
  
  return Math.min(100, Math.max(0, risk));
}

export function generateVehicles(count: number = 50): Vehicle[] {
  const vehicles: Vehicle[] = [];
  
  for (let i = 0; i < count; i++) {
    const telemetry: Telemetry = {
      engineTemp: randomFloat(60, 120),
      oilPressure: randomFloat(20, 80),
      brakeWear: randomFloat(0, 100),
      batteryHealth: randomFloat(0, 100)
    };
    
    const vehicle: Vehicle = {
      vehicleId: generateId('VEH'),
      model: randomChoice(VEHICLE_MODELS),
      year: randomInt(2018, 2024),
      telemetry,
      riskScore: calculateRiskScore(telemetry),
      lastUpdated: new Date().toISOString()
    };
    
    vehicles.push(vehicle);
  }
  
  return vehicles;
}

export function generatePredictions(vehicles: Vehicle[]): Prediction[] {
  const predictions: Prediction[] = [];
  
  for (const vehicle of vehicles) {
    if (vehicle.riskScore > 50) {
      let severity: SeverityLevel;
      let daysUntilFailure: number;
      
      if (vehicle.riskScore >= 80) {
        severity = 'Critical';
        daysUntilFailure = randomInt(1, 7);
      } else if (vehicle.riskScore >= 65) {
        severity = 'High';
        daysUntilFailure = randomInt(7, 21);
      } else {
        severity = 'Medium';
        daysUntilFailure = randomInt(21, 60);
      }
      
      let failureType: string;
      if (vehicle.telemetry.engineTemp > 100) {
        failureType = 'Engine Overheating';
      } else if (vehicle.telemetry.oilPressure < 30) {
        failureType = 'Oil Pressure Drop';
      } else if (vehicle.telemetry.brakeWear > 70) {
        failureType = 'Brake Failure';
      } else if (vehicle.telemetry.batteryHealth < 50) {
        failureType = 'Battery Degradation';
      } else {
        failureType = randomChoice(FAILURE_TYPES);
      }
      
      const predictedDate = new Date();
      predictedDate.setDate(predictedDate.getDate() + daysUntilFailure);
      
      predictions.push({
        predictionId: generateId('PRED'),
        vehicleId: vehicle.vehicleId,
        failureType,
        severity,
        predictedDate: predictedDate.toISOString(),
        confidence: randomFloat(70, 95),
        estimatedDaysUntilFailure: daysUntilFailure,
        createdAt: new Date().toISOString()
      });
    }
  }
  
  // Add some low severity predictions
  const lowRiskVehicles = vehicles.filter(v => v.riskScore <= 50);
  const sampleSize = Math.min(5, lowRiskVehicles.length);
  
  for (let i = 0; i < sampleSize; i++) {
    const vehicle = lowRiskVehicles[i];
    const daysUntilFailure = randomInt(60, 180);
    const predictedDate = new Date();
    predictedDate.setDate(predictedDate.getDate() + daysUntilFailure);
    
    predictions.push({
      predictionId: generateId('PRED'),
      vehicleId: vehicle.vehicleId,
      failureType: randomChoice(FAILURE_TYPES),
      severity: 'Low',
      predictedDate: predictedDate.toISOString(),
      confidence: randomFloat(60, 75),
      estimatedDaysUntilFailure: daysUntilFailure,
      createdAt: new Date().toISOString()
    });
  }
  
  return predictions;
}

export function generateAppointments(vehicles: Vehicle[], predictions: Prediction[]): Appointment[] {
  const appointments: Appointment[] = [];
  
  const sampleSize = Math.min(15, predictions.length);
  for (let i = 0; i < sampleSize; i++) {
    const prediction = predictions[i];
    const scheduledDate = new Date(prediction.predictedDate);
    scheduledDate.setDate(scheduledDate.getDate() - randomInt(1, 5));
    
    const serviceTypeMap: Record<string, string> = {
      'Engine Overheating': 'Cooling System Service',
      'Brake Failure': 'Brake Service',
      'Battery Degradation': 'Battery Replacement',
      'Oil Pressure Drop': 'Oil Change',
      'Transmission Issue': 'Transmission Service',
      'Electrical System Fault': 'Electrical Repair',
      'Cooling System Failure': 'Cooling System Service',
      'Suspension Wear': 'Suspension Repair'
    };
    
    const serviceType = serviceTypeMap[prediction.failureType] || 'Preventive Maintenance';
    
    appointments.push({
      appointmentId: generateId('APT'),
      vehicleId: prediction.vehicleId,
      serviceType,
      scheduledDate: scheduledDate.toISOString(),
      status: 'Scheduled',
      notes: `Scheduled due to predicted ${prediction.failureType}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  }
  
  // Add random preventive maintenance
  const sampleVehicles = vehicles.slice(0, Math.min(10, vehicles.length));
  for (const vehicle of sampleVehicles) {
    const scheduledDate = new Date();
    scheduledDate.setDate(scheduledDate.getDate() + randomInt(7, 30));
    
    appointments.push({
      appointmentId: generateId('APT'),
      vehicleId: vehicle.vehicleId,
      serviceType: randomChoice(SERVICE_TYPES),
      scheduledDate: scheduledDate.toISOString(),
      status: 'Scheduled',
      notes: 'Regular maintenance',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  }
  
  return appointments;
}

export function generateInsights(predictions: Prediction[], vehicles: Vehicle[]): InsightData[] {
  const failureCounts: Record<string, number> = {};
  const failureModels: Record<string, Set<string>> = {};
  
  for (const prediction of predictions) {
    failureCounts[prediction.failureType] = (failureCounts[prediction.failureType] || 0) + 1;
    
    const vehicle = vehicles.find(v => v.vehicleId === prediction.vehicleId);
    if (vehicle) {
      if (!failureModels[prediction.failureType]) {
        failureModels[prediction.failureType] = new Set();
      }
      failureModels[prediction.failureType].add(vehicle.model);
    }
  }
  
  const insights: InsightData[] = [];
  for (const [failureType, frequency] of Object.entries(failureCounts)) {
    const trendValue = randomFloat(-20, 20);
    let trend: 'Increasing' | 'Stable' | 'Decreasing';
    
    if (trendValue > 5) {
      trend = 'Increasing';
    } else if (trendValue < -5) {
      trend = 'Decreasing';
    } else {
      trend = 'Stable';
    }
    
    insights.push({
      failureType,
      frequency,
      affectedModels: Array.from(failureModels[failureType] || []),
      trend,
      trendPercentage: Math.abs(trendValue),
      lastCalculated: new Date().toISOString()
    });
  }
  
  return insights;
}

// Generate and cache mock data
let cachedMockData: {
  vehicles: Vehicle[];
  predictions: Prediction[];
  appointments: Appointment[];
  insights: InsightData[];
} | null = null;

export function getMockData() {
  if (!cachedMockData) {
    const vehicles = generateVehicles(50);
    const predictions = generatePredictions(vehicles);
    const appointments = generateAppointments(vehicles, predictions);
    const insights = generateInsights(predictions, vehicles);
    
    cachedMockData = { vehicles, predictions, appointments, insights };
  }
  
  return cachedMockData;
}

export function refreshMockData() {
  cachedMockData = null;
  return getMockData();
}
