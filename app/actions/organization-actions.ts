"use server";

import { getCrmList, saveToCrm, sendCrm, toCrmStatus } from "@/lib/crm-api";
import type { Choice } from "@/app/actions/choice-actions";
import type {
  Branch,
  BranchPayload,
  BusinessUnit,
  BusinessUnitPayload,
  Department,
  DepartmentPayload,
  Designation,
  DesignationPayload,
  Section,
  SectionPayload,
} from "@/app/(shell)/organization/organization";

const toChoice = ({ id, name }: Choice): Choice => ({ id, name });
const toNumber = (value: string | number | null) => (value === null ? null : Number(value));

export async function getBranchesAction() {
  return getCrmList<Branch>("/hr/branches", "Failed to load branches", (row) => ({
    id: row.id,
    name: row.name,
    code: row.code,
    phone: row.phone ?? "",
    email: row.email ?? "",
    address: row.address ?? "",
    city: row.city ?? "",
    state: row.state ?? "",
    country: row.country ?? "",
    zip_code: row.zip_code ?? "",
    business_unit_id: row.business_unit_id ?? null,
    lat: toNumber(row.lat ?? null),
    lng: toNumber(row.lng ?? null),
    allowed_radius: Number(row.allowed_radius ?? 0),
    telegram_chat_id: row.telegram_chat_id ?? "",
    telegram_topic_id: row.telegram_topic_id ?? "",
    status: row.status === "active",
  }));
}

export async function saveBranchAction(payload: BranchPayload, id?: number) {
  const body = { ...payload, status: toCrmStatus(payload.status) };
  return saveToCrm("/hr/branches", "Failed to save the branch", body, id);
}

export async function getDepartmentsAction() {
  return getCrmList<Department>("/hr/departments", "Failed to load departments", (row) => ({
    id: row.id,
    name: row.name,
    description: row.description ?? "",
    branches: (row.branches ?? []).map(toChoice),
    status: row.status === "active",
  }));
}

export async function saveDepartmentAction(payload: DepartmentPayload, id?: number) {
  const body = { ...payload, status: toCrmStatus(payload.status) };
  return saveToCrm("/hr/departments", "Failed to save the department", body, id);
}

export async function getDesignationsAction() {
  return getCrmList<Designation>("/hr/designations?compact=1", "Failed to load designations", (row) => ({
    id: row.id,
    name: row.name,
    description: row.description ?? "",
    departments: (row.departments ?? []).map(toChoice),
    status: row.status === "active",
  }));
}

export async function saveDesignationAction(payload: DesignationPayload, id?: number) {
  const body = { ...payload, status: toCrmStatus(payload.status) };
  return saveToCrm("/hr/designations", "Failed to save the designation", body, id);
}

export async function getSectionsAction() {
  return getCrmList<Section>("/hr/sections", "Failed to load sections", (row) => ({
    id: row.id,
    name: row.name,
    code: row.code ?? "",
    description: row.description ?? "",
    branches: (row.branches ?? []).map(toChoice),
    status: row.status === "active",
  }));
}

export async function saveSectionAction(payload: SectionPayload, id?: number) {
  const body = { ...payload, status: toCrmStatus(payload.status) };
  return saveToCrm("/hr/sections", "Failed to save the section", body, id);
}

export async function getBusinessUnitsAction() {
  return getCrmList<BusinessUnit>("/hr/business-units", "Failed to load business units", (row) => ({
    id: row.id,
    name: row.name,
    section_id: row.section_id,
    section: row.section && toChoice(row.section),
    sale_type: row.sale_type ?? null,
    branches: (row.branches ?? []).map(toChoice),
  }));
}

export async function saveBusinessUnitAction(payload: BusinessUnitPayload, id?: number) {
  return saveToCrm("/hr/business-units", "Failed to save the business unit", payload, id);
}

export async function deleteBusinessUnitAction(id: number) {
  return sendCrm("DELETE", `/hr/business-units/${Number(id)}`, "Failed to delete the business unit");
}

/** What is printed as a QR code. The CRM leaves inactive branches out. */
export async function getBranchCodesAction() {
  return getCrmList<Choice & { code: string }>("/hr/branches?compact=1", "Failed to load branches", (row) => ({
    id: row.id,
    name: row.name,
    code: row.code,
  }));
}
