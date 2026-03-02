/**
 * Dashboard Context for managing global state
 */

import { createContext, useContext, useState, ReactNode } from 'react';
import type { Vehicle, Appointment } from '../types';

interface DashboardState {
  aiCallsMade: number;
  dismissedAlerts: string[];
  newAppointments: Appointment[];
  notificationHistory: Array<{
    id: string;
    vehicleId: string;
    message: string;
    timestamp: string;
  }>;
}

interface DashboardContextType extends DashboardState {
  incrementAICalls: () => void;
  dismissAlert: (vehicleId: string) => void;
  addAppointment: (appointment: Appointment) => void;
  addNotification: (vehicleId: string, message: string) => void;
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

export function DashboardProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DashboardState>({
    aiCallsMade: 0,
    dismissedAlerts: [],
    newAppointments: [],
    notificationHistory: []
  });

  const incrementAICalls = () => {
    setState(prev => ({ ...prev, aiCallsMade: prev.aiCallsMade + 1 }));
  };

  const dismissAlert = (vehicleId: string) => {
    setState(prev => ({
      ...prev,
      dismissedAlerts: [...prev.dismissedAlerts, vehicleId]
    }));
  };

  const addAppointment = (appointment: Appointment) => {
    setState(prev => ({
      ...prev,
      newAppointments: [...prev.newAppointments, appointment]
    }));
  };

  const addNotification = (vehicleId: string, message: string) => {
    const notification = {
      id: `notif-${Date.now()}`,
      vehicleId,
      message,
      timestamp: new Date().toISOString()
    };
    setState(prev => ({
      ...prev,
      notificationHistory: [notification, ...prev.notificationHistory].slice(0, 10)
    }));
  };

  return (
    <DashboardContext.Provider
      value={{
        ...state,
        incrementAICalls,
        dismissAlert,
        addAppointment,
        addNotification
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error('useDashboard must be used within DashboardProvider');
  }
  return context;
}
