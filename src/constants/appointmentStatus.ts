import type {AppointmentStatus} from '../types/appointment.types';

/** Mirrors web `Salon/src/constants/appointmentStatus.ts`. */
export const APPOINTMENT_STATUS_LABELS: Record<AppointmentStatus, string> = {
  PENDING: 'Pending',
  CONFIRMED: 'Confirmed',
  CANCELLED: 'Cancelled',
  COMPLETED: 'Completed',
};
