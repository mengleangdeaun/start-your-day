import type { Choice } from "@/app/actions/choice-actions";

export interface BranchPayload {
  name: string;
  code: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  country: string;
  zip_code: string;
  business_unit_id: number | null;
  lat: number | null;
  lng: number | null;
  allowed_radius: number;
  telegram_chat_id: string;
  telegram_topic_id: string;
  status: boolean;
}
export type Branch = BranchPayload & { id: number };

export interface DepartmentPayload {
  name: string;
  description: string;
  branch_ids: number[];
  status: boolean;
}
export type Department = Omit<DepartmentPayload, "branch_ids"> & { id: number; branches: Choice[] };

export interface DesignationPayload {
  name: string;
  description: string;
  department_ids: number[];
  status: boolean;
}
export type Designation = Omit<DesignationPayload, "department_ids"> & { id: number; departments: Choice[] };

export interface SectionPayload extends DepartmentPayload {
  code: string;
}
export type Section = Omit<SectionPayload, "branch_ids"> & { id: number; branches: Choice[] };

export const saleTypes = {
  automotive: "Every automotive sale, at any branch",
  architectural: "Every architectural sale, at any branch",
  material_trade: "Every material trade sale, at any branch",
};
export type SaleType = keyof typeof saleTypes;

export interface BusinessUnitPayload {
  name: string;
  section_id: number;
  sale_type: SaleType | null;
}
export type BusinessUnit = BusinessUnitPayload & { id: number; section: Choice | null; branches: Choice[] };

/** The way Google Maps copies a place: "11.5564, 104.9282" */
export const formatLocation = (lat: number | null, lng: number | null) =>
  lat === null || lng === null ? "" : `${lat}, ${lng}`;

/** null when the text is not a place on earth */
export function parseLocation(text: string): { lat: number; lng: number } | null {
  const match = text.trim().match(/^\(?(-?\d{1,2}(?:\.\d+)?)\s*[,\s]\s*(-?\d{1,3}(?:\.\d+)?)\)?$/);
  if (!match) return null;
  const [lat, lng] = [Number(match[1]), Number(match[2])];
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null;
}
