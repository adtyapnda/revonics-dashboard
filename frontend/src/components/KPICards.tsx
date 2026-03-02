/**
 * KPI Cards Component
 */

import { useVehicles, usePredictions, useAppointments } from '../hooks/useApi';
import { useDashboard } from '../context/DashboardContext';

export default function KPICards() {
  const { data: vehiclesData } = useVehicles();
  const { data: predictionsData } = usePredictions();
  const { data: appointmentsData } = useAppointments();
  const { aiCallsMade, newAppointments, dismissedAlerts } = useDashboard();

  const vehicles = vehiclesData?.vehicles || [];
  const predictions = predictionsData?.predictions || [];
  const appointments = appointmentsData?.appointments || [];

  const criticalAlerts = predictions.filter(p => p.severity === 'Critical').length - dismissedAlerts.length;
  
  const today = new Date().toISOString().split('T')[0];
  const todayAppointments = appointments.filter(a => 
    a.scheduledDate.startsWith(today)
  ).length + newAppointments.filter(a => a.scheduledDate.startsWith(today)).length;

  const kpis = [
    {
      label: 'Total Vehicles',
      value: vehicles.length,
      icon: '🚗',
      color: 'from-blue-500 to-cyan-500',
      change: '+2 this week'
    },
    {
      label: 'Critical Alerts',
      value: Math.max(0, criticalAlerts),
      icon: '⚠️',
      color: 'from-red-500 to-orange-500',
      change: criticalAlerts > 5 ? 'High priority' : 'Normal'
    },
    {
      label: 'Appointments Today',
      value: todayAppointments,
      icon: '📅',
      color: 'from-emerald-500 to-teal-500',
      change: `${appointments.length + newAppointments.length} total scheduled`
    },
    {
      label: 'AI Calls Made',
      value: aiCallsMade,
      icon: '📞',
      color: 'from-purple-500 to-pink-500',
      change: aiCallsMade > 0 ? `${Math.round((aiCallsMade / (criticalAlerts || 1)) * 100)}% success rate` : 'No calls yet'
    }
  ];

  return (
    <div className="grid grid-cols-4 gap-4 mb-6">
      {kpis.map((kpi, index) => (
        <div
          key={index}
          className="bg-zinc-900 border border-zinc-800 rounded p-4 hover:border-zinc-700 transition-all"
        >
          <div className="flex items-start justify-between mb-3">
            <div className={`w-12 h-12 bg-gradient-to-br ${kpi.color} rounded flex items-center justify-center text-2xl`}>
              {kpi.icon}
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-white">{kpi.value}</p>
            </div>
          </div>
          <p className="text-sm font-medium text-zinc-300 mb-1">{kpi.label}</p>
          <p className="text-xs text-zinc-500">{kpi.change}</p>
        </div>
      ))}
    </div>
  );
}
