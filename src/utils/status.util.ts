import type {StatusBadgeTone} from '../components/common/StatusBadge';
import {APPOINTMENT_STATUS_LABELS} from '../constants/appointmentStatus';
import {SUBSCRIPTION_STATUS_LABELS} from '../constants/subscriptionStatus';
import type {AppointmentStatus} from '../types/appointment.types';
import type {SubscriptionStatus} from '../types/subscription.types';

export function appointmentStatusLabel(status: AppointmentStatus): string {
  return APPOINTMENT_STATUS_LABELS[status] ?? status;
}

export function appointmentStatusTone(
  status: AppointmentStatus,
): StatusBadgeTone {
  switch (status) {
    case 'CONFIRMED':
    case 'COMPLETED':
      return 'success';
    case 'PENDING':
      return 'warning';
    case 'CANCELLED':
      return 'danger';
    default:
      return 'neutral';
  }
}

export function subscriptionStatusLabel(status: SubscriptionStatus): string {
  return SUBSCRIPTION_STATUS_LABELS[status] ?? status;
}

export function subscriptionStatusTone(
  status: SubscriptionStatus,
): StatusBadgeTone {
  switch (status) {
    case 'ACTIVE':
      return 'success';
    case 'EXPIRED':
    case 'NONE':
      return 'danger';
    default:
      return 'neutral';
  }
}

export function attendanceStatusLabel(checkedIn: boolean): string {
  return checkedIn ? 'Checked in' : 'Not checked in';
}

export function attendanceStatusTone(checkedIn: boolean): StatusBadgeTone {
  return checkedIn ? 'success' : 'warning';
}
