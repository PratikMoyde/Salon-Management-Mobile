import type {ApiResponse} from '../types/api.types';
import type {
  AttendanceToday,
  CheckInRequest,
  CheckInResult,
} from '../types/attendance.types';
import {apiClient} from './client';

/**
 * GET /attendance/today
 * Roles: SALON_OWNER, RECEPTIONIST.
 */
export async function getTodayAttendanceApi(): Promise<AttendanceToday> {
  const response =
    await apiClient.get<ApiResponse<AttendanceToday>>('/attendance/today');
  return response.data.data;
}

/**
 * POST /attendance/check-in
 * Body: { latitude, longitude } — server applies geo-fencing.
 */
export async function checkInApi(body: CheckInRequest): Promise<CheckInResult> {
  const response = await apiClient.post<ApiResponse<CheckInResult>>(
    '/attendance/check-in',
    body,
  );
  return response.data.data;
}
