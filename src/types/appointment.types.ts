/** Mirrors web `Salon/src/types/appointment.types.ts`. */
export type AppointmentStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'CANCELLED'
  | 'COMPLETED';

export type EntityRef =
  | string
  | {
      id?: string;
      _id?: string;
      name?: string;
    };

export interface Appointment {
  id: string;
  salonId?: string;
  client: EntityRef;
  service: EntityRef;
  staff: EntityRef;
  date: string;
  startTime: string;
  endTime?: string;
  status: AppointmentStatus;
  notes?: string;
}

export interface AppointmentListQuery {
  date?: string;
  status?: AppointmentStatus;
}
