import type {SubscriptionStatus} from '../types/subscription.types';

/** Mirrors web `Salon/src/constants/subscriptionStatus.ts`. */
export const SUBSCRIPTION_STATUS_LABELS: Record<SubscriptionStatus, string> = {
  ACTIVE: 'Active',
  EXPIRED: 'Expired',
  NONE: 'None',
};
