/**
 * Fleet Health Monitor Component
 * Displays vehicle telemetry data and risk scores with filtering and sorting
 */

import { useState } from 'react';
import { useVehicles } from '../hooks/useApi';
import type { Vehicle } from '../types';
import { sortVehicles, type SortOrder } from '../utils/sorting';

export default function FleetHealthMonitor() {
  const [riskThreshold, setRiskThreshold] = useState<number>(0);
  const [sortColumn, setSortColumn] = useState<string>('vehicleId');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  const { data, isLoading, error } = useVehicles();

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Fleet Health Monitor</h2>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-automotive-primary"></div>
          <span className="ml-3 text-gray-600">Loading vehicles...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Fleet Health Monitor</h2>
        <div className="bg-red-50 border border-red-200 rounded p-4 text-red-700">
          Error loading vehicles. Please try again.
        </div>
      </div>
    );
  }

  const vehicles = data?.vehicles || [];
  
  // Apply filtering
  const filteredVehicles = vehicles.filter(v => v.riskScore >= riskThreshold);
  
  // Apply sorting
  const sortedVehicles = sortVehicles(
    filteredVehicles,
    sortColumn as any,
    sortOrder
  );

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortOrder('asc');
    }
  };

  const getRiskBadgeColor = (riskScore: number): string => {
    if (riskScore >= 67) return 'bg-red-100 text-red-800';
    if (riskScore >= 34) return 'bg-yellow-100 text-yellow-800';
    return 'bg-green-100 text-green-800';
  };

  const SortIcon = ({ column }: { column: string }) => {
    if (sortColumn !== column) {
      return <span className="text-gray-400">⇅</span>;
    }
    return <span>{sortOrder === 'asc' ? '↑' : '↓'}</span>;
  };

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-xl font-semibold mb-4">Fleet Health Monitor</h2>
        
        {/* Filter Controls */}
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700">Risk Threshold:</span>
            <input
              type="range"
              min="0"
              max="100"
              value={riskThreshold}
              onChange={(e) => setRiskThreshold(Number(e.target.value))}
              className="w-32"
            />
            <span className="text-sm font-medium text-gray-900 w-12">{riskThreshold}</span>
          </label>
          <span className="text-sm text-gray-600">
            Showing {sortedVehicles.length} of {vehicles.length} vehicles
          </span>
        </div>
      </div>

      {/* Data Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('vehicleId')}
              >
                Vehicle ID <SortIcon column="vehicleId" />
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('model')}
              >
                Model <SortIcon column="model" />
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('year')}
              >
                Year <SortIcon column="year" />
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('engineTemp')}
              >
                Engine Temp (°C) <SortIcon column="engineTemp" />
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('oilPressure')}
              >
                Oil Pressure (PSI) <SortIcon column="oilPressure" />
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('brakeWear')}
              >
                Brake Wear (%) <SortIcon column="brakeWear" />
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('batteryHealth')}
              >
                Battery (%) <SortIcon column="batteryHealth" />
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                onClick={() => handleSort('riskScore')}
              >
                Risk Score <SortIcon column="riskScore" />
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sortedVehicles.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-6 py-8 text-center text-gray-500">
                  No vehicles match the current filter
                </td>
              </tr>
            ) : (
              sortedVehicles.map((vehicle) => (
                <tr key={vehicle.vehicleId} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {vehicle.vehicleId}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {vehicle.model}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {vehicle.year}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {vehicle.telemetry.engineTemp.toFixed(1)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {vehicle.telemetry.oilPressure.toFixed(1)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {vehicle.telemetry.brakeWear.toFixed(1)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {vehicle.telemetry.batteryHealth.toFixed(1)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getRiskBadgeColor(vehicle.riskScore)}`}>
                      {vehicle.riskScore.toFixed(1)}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
