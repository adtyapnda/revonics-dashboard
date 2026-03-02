/**
 * AI Call Log Component
 */

import { usePredictions } from '../hooks/useApi';

export default function AICallLog() {
  const { data } = usePredictions();
  const predictions = data?.predictions || [];

  // Simulate call log from critical predictions
  const callLog = predictions
    .filter(p => p.severity === 'Critical' || p.severity === 'High')
    .slice(0, 8)
    .map((pred, index) => ({
      id: `CALL-${index + 1}`,
      customerName: `Customer ${pred.vehicleId.slice(-4)}`,
      vehicle: pred.vehicleId,
      timestamp: new Date(Date.now() - Math.random() * 86400000).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      status: ['Completed', 'No Answer', 'Appointment Booked'][Math.floor(Math.random() * 3)],
      outcome: pred.failureType
    }));

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'bg-green-500/10 text-green-400 border-green-500/30';
      case 'Appointment Booked':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
      case 'No Answer':
        return 'bg-zinc-800 text-zinc-400 border-zinc-700';
      default:
        return 'bg-zinc-800 text-zinc-400 border-zinc-700';
    }
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded overflow-hidden">
      <div className="p-4 border-b border-zinc-800">
        <h3 className="text-lg font-semibold text-white">AI Call Log</h3>
        <p className="text-xs text-zinc-500 mt-1">Recent automated customer calls</p>
      </div>

      <div className="divide-y divide-zinc-800 max-h-80 overflow-y-auto">
        {callLog.length === 0 ? (
          <div className="p-8 text-center text-zinc-600">
            <p className="text-sm">No calls made today</p>
          </div>
        ) : (
          callLog.map((call) => (
            <div key={call.id} className="p-4 hover:bg-zinc-800 transition-colors">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="font-semibold text-white text-sm">{call.customerName}</p>
                  <p className="text-xs text-zinc-500">{call.vehicle}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded border ${getStatusColor(call.status)}`}>
                  {call.status}
                </span>
              </div>
              <p className="text-xs text-zinc-400 mb-1">{call.outcome}</p>
              <p className="text-xs text-zinc-600">{call.timestamp}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
