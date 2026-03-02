/**
 * React Query hooks for data fetching
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as api from '../api/client';

/**
 * Hook to fetch vehicles with auto-refresh every 5 seconds
 */
export function useVehicles(params?: {
  riskThreshold?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}) {
  return useQuery({
    queryKey: ['vehicles', params],
    queryFn: () => api.getVehicles(params),
    refetchInterval: 5000, // Auto-refresh every 5 seconds
    staleTime: 4000,
  });
}

/**
 * Hook to fetch predictions with auto-refresh every 5 seconds
 */
export function usePredictions(params?: {
  severity?: string;
  sortBy?: string;
}) {
  return useQuery({
    queryKey: ['predictions', params],
    queryFn: () => api.getPredictions(params),
    refetchInterval: 5000, // Auto-refresh every 5 seconds
    staleTime: 4000,
  });
}

/**
 * Hook to fetch appointments
 */
export function useAppointments(params?: {
  vehicleId?: string;
  startDate?: string;
  endDate?: string;
}) {
  return useQuery({
    queryKey: ['appointments', params],
    queryFn: () => api.getAppointments(params),
  });
}

/**
 * Hook to fetch insights
 */
export function useInsights(params?: {
  model?: string;
  startDate?: string;
  endDate?: string;
}) {
  return useQuery({
    queryKey: ['insights', params],
    queryFn: () => api.getInsights(params),
  });
}

/**
 * Hook to create an appointment
 */
export function useCreateAppointment() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: api.createAppointment,
    onSuccess: () => {
      // Invalidate appointments query to refetch
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
  });
}

/**
 * Hook to update an appointment
 */
export function useUpdateAppointment() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => 
      api.updateAppointment(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
  });
}

/**
 * Hook to delete an appointment
 */
export function useDeleteAppointment() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: api.deleteAppointment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
  });
}
