import type {ApiResponse} from '../types/api.types';
import type {
  Appointment,
  AppointmentListQuery,
} from '../types/appointment.types';
import {apiClient} from './client';

/**
 * GET /appointments
 * Roles: SALON_OWNER, RECEPTIONIST. Flat array (no pagination).
 */
export async function listAppointmentsApi(
  query: AppointmentListQuery = {},
): Promise<Appointment[]> {
  const params: Record<string, string> = {};
  if (query.date) {
    params.date = query.date;
  }
  if (query.status) {
    params.status = query.status;
  }

  const response = await apiClient.get<ApiResponse<Appointment[]>>(
    '/appointments',
    {params: Object.keys(params).length > 0 ? params : undefined},
  );

  const data = response.data.data;
  return Array.isArray(data) ? data : [];
}
