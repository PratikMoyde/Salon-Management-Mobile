import type {ApiResponse} from '../types/api.types';
import type {DashboardData} from '../types/dashboard.types';
import {apiClient} from './client';

/**
 * GET /dashboard
 * Roles: SUPER_ADMIN (cross-salon), SALON_OWNER, RECEPTIONIST.
 */
export async function getDashboardApi(): Promise<DashboardData> {
  const response = await apiClient.get<ApiResponse<DashboardData>>('/dashboard');
  return response.data.data;
}
