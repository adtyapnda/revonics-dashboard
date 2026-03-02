/**
 * Today's Appointments Component
 */

import { useAppointments } from '../hooks/useApi';
import { useDashboard } from '../context/DashboardContext';

export default function TodaysAppointments() {
  const { data } = useAppointments();
  const { newAppointments } = useDashboard();
  const appointments = data?.appointments || [];

  // Combine API appointments with new appointments from dashboard
  const allAppointments = [...appointments, ...newAppointments];

  // Filter for today's appointments
  const today = new Date().toISOString().split('T')[0];
  const todayAppointments = allAppointments
    .filter(a => a.scheduledDate.startsWith(today))
    .sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate))
    .slice(0, 8);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Scheduled':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
      case 'Completed':
        return 'bg-green-500/10 text-green-400 border-green-500/30';
      case 'Cancelled':
        return 'bg-red-500/10 text-red-400 border-red-500/30';
      default:
        return 'bg-zinc-800 text-zinc-400 border-zinc-700';
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded overflow-hidden">
      <div className="p-4 border-b border-zinc-800">
        <h3 className="text-lg font-semibold text-white">Today's Appointments</h3>
        <p className="text-xs text-zinc-500 mt-1">{todayAppointments.length} scheduled services</p>
      </div>

      <div className="divide-y divide-zinc-800 max-h-80 overflow-y-auto">
        {todayAppointments.length === 0 ? (
          <div className="p-8 text-center text-zinc-600">
            <p className="text-sm">No appointments scheduled for today</p>
          </div>
        ) : (
          todayAppointments.map((appointment) => (
            <div key={appointment.appointmentId} className="p-4 hover:bg-zinc-800 transition-colors">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="font-semibold text-white text-sm">{appointment.vehicleId}</p>
                  <p className="text-xs text-zinc-500">{appointment.serviceType}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded border ${getStatusColor(appointment.status)}`}>
                  {appointment.status}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{formatTime(appointment.scheduledDate)}</span>
              </div>
              {appointment.notes && (
                <p className="text-xs text-zinc-600 mt-2">{appointment.notes}</p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
