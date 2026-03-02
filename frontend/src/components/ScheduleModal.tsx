/**
 * Schedule Modal - Manual appointment scheduling
 */

import { useState } from 'react';
import type { Vehicle } from '../types';

interface ScheduleModalProps {
  vehicle: Vehicle;
  onClose: () => void;
  onSchedule: (date: string, timeSlot: string, serviceType: string) => void;
}

export default function ScheduleModal({ vehicle, onClose, onSchedule }: ScheduleModalProps) {
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('');
  const [selectedServiceType, setSelectedServiceType] = useState('');

  const timeSlots = ['Morning (8AM-12PM)', 'Afternoon (12PM-5PM)', 'Evening (5PM-8PM)'];
  const serviceTypes = [
    'Oil Change',
    'Battery Replacement',
    'Brake Service',
    'Full Diagnostic',
    'Engine Repair',
    'Transmission Service'
  ];

  const handleSubmit = () => {
    if (selectedDate && selectedTimeSlot && selectedServiceType) {
      const appointmentDate = new Date(selectedDate);
      const timeMap: Record<string, string> = {
        'Morning (8AM-12PM)': '10:00',
        'Afternoon (12PM-5PM)': '14:00',
        'Evening (5PM-8PM)': '18:00'
      };
      const time = timeMap[selectedTimeSlot] || '10:00';
      const fullDate = `${selectedDate}T${time}:00.000Z`;
      
      onSchedule(fullDate, selectedTimeSlot, selectedServiceType);
      onClose();
    }
  };

  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  const getMaxDate = () => {
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + 30);
    return maxDate.toISOString().split('T')[0];
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded max-w-md w-full">
        <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold text-white">Schedule Service</h3>
            <p className="text-sm text-zinc-500 mt-1">
              {vehicle.vehicleId} - {vehicle.model}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-500 hover:text-white transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Date Picker */}
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              Select Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              min={getMinDate()}
              max={getMaxDate()}
              className="w-full bg-black border border-zinc-800 rounded px-4 py-2 text-white focus:outline-none focus:border-zinc-700"
            />
          </div>

          {/* Time Slot Selector */}
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              Time Slot
            </label>
            <div className="grid grid-cols-1 gap-2">
              {timeSlots.map((slot) => (
                <button
                  key={slot}
                  onClick={() => setSelectedTimeSlot(slot)}
                  className={`px-4 py-2 rounded border transition-colors ${
                    selectedTimeSlot === slot
                      ? 'bg-white border-white text-black font-medium'
                      : 'bg-black border-zinc-800 text-zinc-400 hover:border-zinc-700'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          {/* Service Type Dropdown */}
          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              Service Type
            </label>
            <select
              value={selectedServiceType}
              onChange={(e) => setSelectedServiceType(e.target.value)}
              className="w-full bg-black border border-zinc-800 rounded px-4 py-2 text-white focus:outline-none focus:border-zinc-700"
            >
              <option value="">Select service type...</option>
              {serviceTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="p-6 border-t border-zinc-800 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!selectedDate || !selectedTimeSlot || !selectedServiceType}
            className="px-6 py-2 bg-white hover:bg-zinc-200 text-black rounded transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Confirm Appointment
          </button>
        </div>
      </div>
    </div>
  );
}
