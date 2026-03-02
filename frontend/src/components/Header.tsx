/**
 * Command Center Header Component - Premium White Theme
 */

import { useState, useEffect } from 'react';
import { useDashboard } from '../context/DashboardContext';

export default function Header() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showNotifications, setShowNotifications] = useState(false);
  const { notificationHistory } = useDashboard();

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit',
      hour12: true 
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'short',
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatNotificationTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString();
  };

  const unreadCount = notificationHistory.length;

  return (
    <header className="bg-black border-b border-zinc-800 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Left: Logo and Service Center */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded flex items-center justify-center">
              <span className="text-black font-bold text-xl">R</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">ReVonics</h1>
              <p className="text-xs text-zinc-500">Command Center</p>
            </div>
          </div>
          
          <div className="h-8 w-px bg-zinc-800"></div>
          
          <div>
            <p className="text-sm font-medium text-white">Downtown Service Center</p>
            <p className="text-xs text-zinc-500">San Francisco, CA</p>
          </div>
        </div>

        {/* Right: Technician, Clock, Notifications */}
        <div className="flex items-center gap-6">
          <div className="text-right">
            <p className="text-sm font-semibold text-white">{formatTime(currentTime)}</p>
            <p className="text-xs text-zinc-500">{formatDate(currentTime)}</p>
          </div>
          
          <div className="h-8 w-px bg-zinc-800"></div>
          
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 hover:bg-zinc-900 rounded transition-colors"
            >
              <svg className="w-6 h-6 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notifications Dropdown */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-zinc-900 border border-zinc-800 rounded z-50">
                <div className="p-4 border-b border-zinc-800">
                  <h3 className="text-sm font-semibold text-white">Recent Notifications</h3>
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {notificationHistory.length === 0 ? (
                    <div className="p-8 text-center text-zinc-500">
                      <p className="text-sm">No notifications</p>
                    </div>
                  ) : (
                    notificationHistory.slice(0, 5).map((notif) => (
                      <div
                        key={notif.id}
                        className="p-4 border-b border-zinc-800 hover:bg-zinc-800 transition-colors"
                      >
                        <div className="flex items-start justify-between mb-1">
                          <p className="text-sm font-medium text-white">{notif.vehicleId}</p>
                          <span className="text-xs text-zinc-500">
                            {formatNotificationTime(notif.timestamp)}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-400">{notif.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-white rounded-full flex items-center justify-center">
              <span className="text-black font-semibold text-sm">JD</span>
            </div>
            <div>
              <p className="text-sm font-medium text-white">John Davis</p>
              <p className="text-xs text-zinc-500">Lead Technician</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
