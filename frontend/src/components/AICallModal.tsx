/**
 * AI Call Modal - Simulates an AI phone call
 */

import { useState, useEffect } from 'react';
import type { Vehicle } from '../types';

interface AICallModalProps {
  vehicle: Vehicle;
  onClose: () => void;
  onComplete: () => void;
}

export default function AICallModal({ vehicle, onClose, onComplete }: AICallModalProps) {
  const [transcript, setTranscript] = useState<string[]>([]);
  const [isComplete, setIsComplete] = useState(false);

  const getIssue = () => {
    if (vehicle.telemetry.engineTemp > 100) return 'engine overheating';
    if (vehicle.telemetry.batteryHealth < 50) return 'low battery health';
    if (vehicle.telemetry.brakeWear > 70) return 'excessive brake wear';
    if (vehicle.telemetry.oilPressure < 30) return 'low oil pressure';
    return 'multiple system warnings';
  };

  const appointmentDate = new Date();
  appointmentDate.setDate(appointmentDate.getDate() + 2);
  const formattedDate = appointmentDate.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  });

  const callScript = [
    '📞 Connecting to customer...',
    '✓ Call connected',
    '',
    `🤖 Hello, this is ReVonics AI calling about your ${vehicle.model}.`,
    '',
    `⚠️ We detected ${getIssue()} in your vehicle during our automated monitoring.`,
    '',
    '🤖 This issue requires immediate attention to prevent potential breakdown.',
    '',
    '🤖 Would you like to schedule a service appointment?',
    '',
    '👤 Yes, please schedule me in.',
    '',
    `📅 Great! I'm booking you in for ${formattedDate} at 10:00 AM.`,
    '',
    '✓ Appointment confirmed!',
    '',
    '🤖 You will receive a confirmation text shortly. Thank you for choosing ReVonics!',
    '',
    '📞 Call ended'
  ];

  useEffect(() => {
    let currentIndex = 0;
    const interval = setInterval(() => {
      if (currentIndex < callScript.length) {
        setTranscript(prev => [...prev, callScript[currentIndex]]);
        currentIndex++;
      } else {
        setIsComplete(true);
        clearInterval(interval);
      }
    }, 800);

    return () => clearInterval(interval);
  }, []);

  const handleClose = () => {
    if (isComplete) {
      onComplete();
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded max-w-2xl w-full max-h-[80vh] overflow-hidden">
        <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold text-white">AI Call in Progress</h3>
            <p className="text-sm text-zinc-500 mt-1">
              {vehicle.vehicleId} - {vehicle.model}
            </p>
          </div>
          {isComplete && (
            <button
              onClick={handleClose}
              className="text-zinc-500 hover:text-white transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        <div className="p-6 overflow-y-auto max-h-96 space-y-2 font-mono text-sm bg-black">
          {transcript.map((line, index) => (
            <div
              key={index}
              className={`${
                line.startsWith('🤖') ? 'text-blue-400' :
                line.startsWith('👤') ? 'text-green-400' :
                line.startsWith('✓') ? 'text-emerald-400' :
                line.startsWith('⚠️') ? 'text-orange-400' :
                line.startsWith('📞') ? 'text-purple-400' :
                line.startsWith('📅') ? 'text-cyan-400' :
                'text-zinc-500'
              } animate-fade-in`}
            >
              {line || '\u00A0'}
            </div>
          ))}
          {!isComplete && (
            <div className="flex items-center gap-2 text-zinc-500">
              <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
              <span>AI processing...</span>
            </div>
          )}
        </div>

        {isComplete && (
          <div className="p-6 border-t border-zinc-800 flex justify-end gap-3">
            <button
              onClick={handleClose}
              className="px-6 py-2 bg-white hover:bg-zinc-200 text-black rounded transition-colors font-medium"
            >
              Complete Call
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
