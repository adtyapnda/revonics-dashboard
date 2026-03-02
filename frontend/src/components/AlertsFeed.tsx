/**
 * Live Alerts Feed Component
 */

import { useState } from 'react';
import { useVehicles } from '../hooks/useApi';
import { useDashboard } from '../context/DashboardContext';
import type { Vehicle, Appointment } from '../types';
import AICallModal from './AICallModal';
import ScheduleModal from './ScheduleModal';

export default function AlertsFeed() {
  const { data } = useVehicles();
  const { dismissedAlerts, dismissAlert, incrementAICalls, addAppointment, addNotification } = useDashboard();
  const [selectedVehicleForCall, setSelectedVehicleForCall] = useState<Vehicle | null>(null);
  const [selectedVehicleForSchedule, setSelectedVehicleForSchedule] = useState<Vehicle | null>(null);
  
  const vehicles = data?.vehicles || [];
  
  // Get high-risk vehicles (risk > 60) that haven't been dismissed
  const alerts = vehicles
    .filter(v => v.riskScore > 60 && !dismissedAlerts.includes(v.vehicleId))
    .sort((a, b) => b.riskScore - a.riskScore)
    .slice(0, 10);

  const getIssueDescription = (vehicle: Vehicle): string => {
    const issues = [];
    if (vehicle.telemetry.engineTemp > 100) issues.push('Engine Overheating');
    if (vehicle.telemetry.batteryHealth < 50) issues.push('Low Battery');
    if (vehicle.telemetry.brakeWear > 70) issues.push('Brake Wear');
    if (vehicle.telemetry.oilPressure < 30) issues.push('Low Oil Pressure');
    return issues.join(', ') || 'Multiple Issues';
  };

  const getRiskColor = (score: number) => {
    if (score >= 80) return 'border-red-500/30 bg-red-500/5';
    if (score >= 60) return 'border-orange-500/30 bg-orange-500/5';
    return 'border-yellow-500/30 bg-yellow-500/5';
  };

  const handleAICall = (vehicle: Vehicle) => {
    setSelectedVehicleForCall(vehicle);
  };

  const handleAICallComplete = () => {
    if (selectedVehicleForCall) {
      incrementAICalls();
      
      // Create appointment
      const appointmentDate = new Date();
      appointmentDate.setDate(appointmentDate.getDate() + 2);
      
      const appointment: Appointment = {
        appointmentId: `APT-${Date.now()}`,
        vehicleId: selectedVehicleForCall.vehicleId,
        serviceType: getIssueDescription(selectedVehicleForCall).split(',')[0] + ' Service',
        scheduledDate: appointmentDate.toISOString(),
        status: 'Scheduled',
        notes: 'Booked via AI call',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      addAppointment(appointment);
      addNotification(selectedVehicleForCall.vehicleId, 'AI call completed - Appointment booked');
      dismissAlert(selectedVehicleForCall.vehicleId);
    }
  };

  const handleSchedule = (vehicle: Vehicle) => {
    setSelectedVehicleForSchedule(vehicle);
  };

  const handleScheduleComplete = (date: string, timeSlot: string, serviceType: string) => {
    if (selectedVehicleForSchedule) {
      const appointment: Appointment = {
        appointmentId: `APT-${Date.now()}`,
        vehicleId: selectedVehicleForSchedule.vehicleId,
        serviceType,
        scheduledDate: date,
        status: 'Scheduled',
        notes: `Manually scheduled - ${timeSlot}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      addAppointment(appointment);
      addNotification(selectedVehicleForSchedule.vehicleId, `Appointment scheduled - ${serviceType}`);
      dismissAlert(selectedVehicleForSchedule.vehicleId);
    }
  };

  const handleDismiss = (vehicleId: string) => {
    dismissAlert(vehicleId);
    addNotification(vehicleId, 'Alert dismissed');
  };

  return (
    <>
      <div className="bg-black border-r border-zinc-900 h-full overflow-hidden flex flex-col">
        <div className="p-4 border-b border-zinc-900">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
            Live Alerts
          </h2>
          <p className="text-xs text-zinc-500 mt-1">{alerts.length} vehicles need attention</p>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {alerts.length === 0 ? (
            <div className="text-center py-8 text-zinc-600">
              <svg className="w-12 h-12 mx-auto mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm">All vehicles healthy</p>
            </div>
          ) : (
            alerts.map((vehicle) => (
              <div
                key={vehicle.vehicleId}
                className={`border ${getRiskColor(vehicle.riskScore)} rounded p-3 transition-all duration-300`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-semibold text-white text-sm">{vehicle.vehicleId}</p>
                    <p className="text-xs text-zinc-400">{vehicle.model}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-white">{vehicle.riskScore.toFixed(0)}</p>
                    <p className="text-xs text-zinc-500">Risk</p>
                  </div>
                </div>

                <div className="mb-3">
                  <p className="text-xs font-medium text-zinc-300 mb-1">Issues Detected:</p>
                  <p className="text-xs text-zinc-400">{getIssueDescription(vehicle)}</p>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => handleAICall(vehicle)}
                    className="bg-white hover:bg-zinc-200 text-black text-xs py-1.5 px-2 rounded transition-colors font-medium"
                  >
                    AI Call
                  </button>
                  <button
                    onClick={() => handleSchedule(vehicle)}
                    className="bg-zinc-800 hover:bg-zinc-700 text-white text-xs py-1.5 px-2 rounded transition-colors"
                  >
                    Schedule
                  </button>
                  <button
                    onClick={() => handleDismiss(vehicle.vehicleId)}
                    className="bg-zinc-900 hover:bg-zinc-800 text-zinc-400 text-xs py-1.5 px-2 rounded transition-colors border border-zinc-800"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {selectedVehicleForCall && (
        <AICallModal
          vehicle={selectedVehicleForCall}
          onClose={() => setSelectedVehicleForCall(null)}
          onComplete={handleAICallComplete}
        />
      )}

      {selectedVehicleForSchedule && (
        <ScheduleModal
          vehicle={selectedVehicleForSchedule}
          onClose={() => setSelectedVehicleForSchedule(null)}
          onSchedule={handleScheduleComplete}
        />
      )}
    </>
  );
}
