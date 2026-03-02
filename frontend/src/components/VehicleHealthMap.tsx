/**
 * Vehicle Health Map Component - Grid of vehicle cards
 */

import { useState } from 'react';
import { useVehicles } from '../hooks/useApi';
import type { Vehicle } from '../types';

export default function VehicleHealthMap() {
  const { data, isLoading } = useVehicles();
  const [expandedVehicle, setExpandedVehicle] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const vehicles = data?.vehicles || [];
  
  const filteredVehicles = vehicles.filter(v =>
    v.vehicleId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.model.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRiskColor = (score: number) => {
    if (score >= 60) return { bg: 'bg-red-500/10', border: 'border-red-500/30', text: 'text-red-400', gauge: 'stroke-red-500' };
    if (score >= 30) return { bg: 'bg-yellow-500/10', border: 'border-yellow-500/30', text: 'text-yellow-400', gauge: 'stroke-yellow-500' };
    return { bg: 'bg-green-500/10', border: 'border-green-500/30', text: 'text-green-400', gauge: 'stroke-green-500' };
  };

  const CircularGauge = ({ value, color }: { value: number; color: string }) => {
    const radius = 35;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (value / 100) * circumference;

    return (
      <div className="relative w-24 h-24">
        <svg className="transform -rotate-90 w-24 h-24">
          <circle
            cx="48"
            cy="48"
            r={radius}
            stroke="currentColor"
            strokeWidth="6"
            fill="none"
            className="text-zinc-800"
          />
          <circle
            cx="48"
            cy="48"
            r={radius}
            stroke="currentColor"
            strokeWidth="6"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className={color}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xl font-bold text-white">{value.toFixed(0)}</span>
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded p-6">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded overflow-hidden mb-6">
      <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">Vehicle Health Map</h2>
        <div className="flex items-center gap-3">
          <input
            type="text"
            placeholder="Search vehicles..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-black border border-zinc-800 rounded px-3 py-1.5 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-700"
          />
          <span className="text-sm text-zinc-500">{filteredVehicles.length} vehicles</span>
        </div>
      </div>

      <div className="p-4 grid grid-cols-4 gap-4 max-h-96 overflow-y-auto">
        {filteredVehicles.map((vehicle) => {
          const colors = getRiskColor(vehicle.riskScore);
          const isExpanded = expandedVehicle === vehicle.vehicleId;

          return (
            <div
              key={vehicle.vehicleId}
              className={`${colors.bg} border ${colors.border} rounded p-4 cursor-pointer hover:border-zinc-700 transition-all ${
                isExpanded ? 'col-span-2 row-span-2' : ''
              }`}
              onClick={() => setExpandedVehicle(isExpanded ? null : vehicle.vehicleId)}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-semibold text-white text-sm">{vehicle.vehicleId}</p>
                  <p className="text-xs text-zinc-400">{vehicle.model}</p>
                  <p className="text-xs text-zinc-500">{vehicle.year}</p>
                </div>
                <CircularGauge value={vehicle.riskScore} color={colors.gauge} />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-500">Engine</span>
                  <span className={vehicle.telemetry.engineTemp > 100 ? 'text-red-400 font-semibold' : 'text-zinc-300'}>
                    {vehicle.telemetry.engineTemp.toFixed(0)}°C
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-500">Battery</span>
                  <span className={vehicle.telemetry.batteryHealth < 50 ? 'text-red-400 font-semibold' : 'text-zinc-300'}>
                    {vehicle.telemetry.batteryHealth.toFixed(0)}%
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-500">Brakes</span>
                  <span className={vehicle.telemetry.brakeWear > 70 ? 'text-red-400 font-semibold' : 'text-zinc-300'}>
                    {vehicle.telemetry.brakeWear.toFixed(0)}%
                  </span>
                </div>

                {isExpanded && (
                  <>
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-500">Oil Pressure</span>
                      <span className={vehicle.telemetry.oilPressure < 30 ? 'text-red-400 font-semibold' : 'text-zinc-300'}>
                        {vehicle.telemetry.oilPressure.toFixed(0)} PSI
                      </span>
                    </div>
                    <div className="mt-3 pt-3 border-t border-zinc-800">
                      <button className="w-full bg-white hover:bg-zinc-200 text-black text-xs py-2 rounded transition-colors font-medium">
                        View Full Details
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
