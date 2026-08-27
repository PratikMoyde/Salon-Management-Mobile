/** Mirrors web `Salon/src/types/plan.types.ts` — PlanSummary only (dashboard usage). */
export interface PlanSummary {
  id: string;
  name: string;
  price: number;
  durationInDays: number;
  maxStaff: number;
  maxAppointments: number;
}
