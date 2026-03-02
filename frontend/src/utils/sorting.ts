/**
 * Sorting utility functions for dashboard data
 */

import type { Vehicle, Prediction, Appointment } from '../types';

export type SortOrder = 'asc' | 'desc';

/**
 * Generic sorting function for any column
 */
export function sortByColumn<T>(
  items: T[],
  column: keyof T | string,
  order: SortOrder = 'asc'
): T[] {
  const sorted = [...items];
  
  sorted.sort((a, b) => {
    let aVal: any;
    let bVal: any;
    
    // Handle nested properties (e.g., 'telemetry.engineTemp')
    if (typeof column === 'string' && column.includes('.')) {
      const keys = column.split('.');
      aVal = keys.reduce((obj: any, key) => obj?.[key], a);
      bVal = keys.reduce((obj: any, key) => obj?.[key], b);
    } else {
      aVal = a[column as keyof T];
      bVal = b[column as keyof T];
    }
    
    // Handle null/undefined
    if (aVal == null && bVal == null) return 0;
    if (aVal == null) return order === 'asc' ? 1 : -1;
    if (bVal == null) return order === 'asc' ? -1 : 1;
    
    // Compare values
    let comparison = 0;
    if (typeof aVal === 'string' && typeof bVal === 'string') {
      comparison = aVal.localeCompare(bVal);
    } else if (typeof aVal === 'number' && typeof bVal === 'number') {
      comparison = aVal - bVal;
    } else {
      comparison = String(aVal).localeCompare(String(bVal));
    }
    
    return order === 'asc' ? comparison : -comparison;
  });
  
  return sorted;
}

/**
 * Sort vehicles by a specific column
 */
export function sortVehicles(
  vehicles: Vehicle[],
  column: keyof Vehicle | 'engineTemp' | 'oilPressure' | 'brakeWear' | 'batteryHealth',
  order: SortOrder = 'asc'
): Vehicle[] {
  // Handle telemetry nested properties
  if (['engineTemp', 'oilPressure', 'brakeWear', 'batteryHealth'].includes(column as string)) {
    return sortByColumn(vehicles, `telemetry.${column}`, order);
  }
  
  return sortByColumn(vehicles, column as keyof Vehicle, order);
}

/**
 * Sort predictions by a specific column
 */
export function sortPredictions(
  predictions: Prediction[],
  column: keyof Prediction | 'severity',
  order: SortOrder = 'asc'
): Prediction[] {
  // Special handling for severity (custom order)
  if (column === 'severity') {
    const severityOrder: Record<string, number> = {
      'Critical': 0,
      'High': 1,
      'Medium': 2,
      'Low': 3
    };
    
    const sorted = [...predictions];
    sorted.sort((a, b) => {
      const aOrder = severityOrder[a.severity] ?? 999;
      const bOrder = severityOrder[b.severity] ?? 999;
      return order === 'asc' ? aOrder - bOrder : bOrder - aOrder;
    });
    
    return sorted;
  }
  
  return sortByColumn(predictions, column, order);
}

/**
 * Sort appointments by a specific column
 */
export function sortAppointments(
  appointments: Appointment[],
  column: keyof Appointment,
  order: SortOrder = 'asc'
): Appointment[] {
  return sortByColumn(appointments, column, order);
}
