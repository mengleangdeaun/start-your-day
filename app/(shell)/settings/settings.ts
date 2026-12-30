interface Setting {
  name: string;
  description: string;
  status: boolean;
}

export type AwardTypePayload = Setting;
export type AwardType = Setting & { id: number };

export interface DocumentTypePayload extends Setting {
  is_required: boolean;
}
export type DocumentType = DocumentTypePayload & { id: number };

export interface AttendancePolicyPayload extends Setting {
  late_tolerance_minutes: number;
  early_departure_tolerance_minutes: number;
  overtime_minimum_minutes: number;
}
export type AttendancePolicy = AttendancePolicyPayload & { id: number };

export const reasonUses = {
  late: "Arriving late",
  early: "Leaving early",
  both: "Both",
};
export type ReasonUse = keyof typeof reasonUses;

export interface AttendanceReasonPayload extends Omit<Setting, "description"> {
  type: ReasonUse;
  sort_order: number;
}
export type AttendanceReason = AttendanceReasonPayload & { id: number };
