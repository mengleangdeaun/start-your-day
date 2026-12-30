import type { Choice } from "@/app/actions/choice-actions";

export interface HolidayPayload {
  name: string;
  description: string;
  category: string;
  /** "2026-12-31" */
  start_date: string;
  end_date: string;
  is_paid: boolean;
  is_half_day: boolean;
  branch_ids: number[];
  /** Left out when it didn't change: this person may not see every employee it is for */
  employee_ids?: number[];
}

export interface Holiday extends Omit<HolidayPayload, "branch_ids" | "employee_ids"> {
  id: number;
  branches: Choice[];
  employees: Choice[];
}

/** The names the CRM saves */
export const holidayCategories = [
  { value: "National Holidays", label: "National" },
  { value: "Religious", label: "Religious" },
  { value: "Company Specific", label: "Company" },
  { value: "Regional Events", label: "Regional" },
];
