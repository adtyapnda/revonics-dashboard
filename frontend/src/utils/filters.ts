/**
 * Filtering utility functions for dashboard data
 */

import type { Vehicle, Prediction, Appointment, InsightData } from '../types';

/**
 * Filter vehicles by risk score threshold
 */
export function filterByRiskScore(vehicles: Vehicle[], threshold: number): Vehicle[] {
  return vehicles.filter(vehicle => vehicle.riskScore >= threshold);
}

/**
 * Filter predictions by severity level
 */
export function filterBySeverity(
  predictions: Prediction[],
  severity: string
): Prediction[] {
  if (!severity) return predictions;
  return predictions.filter(prediction => prediction.severity === severity);
}

/**
 * Filter appointments by date range
 */
export function filterByDateRange(
  appointments: Appointment[],
  startDate?: string,
  endDate?: string
): Appointment[] {
  let filtered = appointments;
  
  if (startDate) {
    filtered = filtered.filter(apt => apt.scheduledDate >= startDate);
  }
  
  if (endDate) {
    filtered = filtered.filter(apt => apt.scheduledDate <= endDate);
  }
  
  return filtered;
}

/**
 * Filter appointments by vehicle ID
 */
export function filterByVehicleId(
  appointments: Appointment[],
  vehicleId: string
): Appointment[] {
  if (!vehicleId) return appointments;
  return appointments.filter(apt => apt.vehicleId === vehicleId);
}

/**
 * Filter insights by vehicle model
 */
export function filterByModel(
  insights: InsightData[],
  model: string
): InsightData[] {
  if (!model) return insights;
  return insights.filter(insight => insight.affectedModels.includes(model));
}

/**
 * Filter insights by date range (based on lastCalculated)
 */
export function filterInsightsByDateRange(
  insights: InsightData[],
  startDate?: string,
  endDate?: string
): InsightData[] {
  let filtered = insights;
  
  if (startDate) {
    filtered = filtered.filter(
      insight => insight.lastCalculated && insight.lastCalculated >= startDate
    );
  }
  
  if (endDate) {
    filtered = filtered.filter(
      insight => insight.lastCalculated && insight.lastCalculated <= endDate
    );
  }
  
  return filtered;
}
