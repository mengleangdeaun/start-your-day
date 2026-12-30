"use server";

import { getCrmList, saveToCrm, sendCrm, toCrmStatus } from "@/lib/crm-api";
import type {
  AttendancePolicy,
  AttendancePolicyPayload,
  AttendanceReason,
  AttendanceReasonPayload,
  AwardType,
  AwardTypePayload,
  DocumentType,
  DocumentTypePayload,
} from "@/app/(shell)/settings/settings";
import {
  type WorkingShift,
  type WorkingShiftPayload,
  fromCrmShift,
  toCrmShift,
} from "@/app/(shell)/settings/working-shifts/shifts";

export async function getDocumentTypesAction() {
  return getCrmList<DocumentType>("/hr/document-types", "Failed to load document types", (row) => ({
    id: row.id,
    name: row.name,
    description: row.description ?? "",
    is_required: Boolean(row.is_required),
    status: row.status === "active",
  }));
}

export async function saveDocumentTypeAction(payload: DocumentTypePayload, id?: number) {
  return saveToCrm(
    "/hr/document-types",
    "Failed to save the document type",
    { ...payload, status: toCrmStatus(payload.status) },
    id
  );
}

export async function getAwardTypesAction() {
  return getCrmList<AwardType>("/hr/award-types", "Failed to load award types", (row) => ({
    id: row.id,
    name: row.name,
    description: row.description ?? "",
    status: row.status === "active",
  }));
}

export async function saveAwardTypeAction(payload: AwardTypePayload, id?: number) {
  return saveToCrm(
    "/hr/award-types",
    "Failed to save the award type",
    { ...payload, status: toCrmStatus(payload.status) },
    id
  );
}

export async function getAttendancePoliciesAction() {
  return getCrmList<AttendancePolicy>(
    "/attendance/attendance-policies",
    "Failed to load attendance policies",
    (row) => ({
      id: row.id,
      name: row.name,
      description: row.description ?? "",
      late_tolerance_minutes: row.late_tolerance_minutes ?? 0,
      early_departure_tolerance_minutes: row.early_departure_tolerance_minutes ?? 0,
      overtime_minimum_minutes: row.overtime_minimum_minutes ?? 0,
      status: row.status === "active",
    })
  );
}

export async function saveAttendancePolicyAction(payload: AttendancePolicyPayload, id?: number) {
  return saveToCrm(
    "/attendance/attendance-policies",
    "Failed to save the attendance policy",
    { ...payload, status: toCrmStatus(payload.status) },
    id
  );
}

export async function getAttendanceReasonsAction() {
  return getCrmList<AttendanceReason>(
    "/attendance/reason-presets",
    "Failed to load attendance reasons",
    (row) => ({
      id: row.id,
      name: row.reason_text,
      type: row.type,
      sort_order: row.sort_order ?? 0,
      status: Boolean(row.is_active),
    })
  );
}

export async function saveAttendanceReasonAction(payload: AttendanceReasonPayload, id?: number) {
  const { name, status, ...rest } = payload;
  return saveToCrm(
    "/attendance/reason-presets",
    "Failed to save the reason",
    { ...rest, reason_text: name, is_active: status },
    id
  );
}

export async function deleteAttendanceReasonAction(id: number) {
  return sendCrm("DELETE", `/attendance/reason-presets/${Number(id)}`, "Failed to delete the reason");
}

export async function getWorkingShiftsAction() {
  return getCrmList<WorkingShift>("/attendance/working-shifts", "Failed to load working shifts", (row) => ({
    id: row.id,
    name: row.name,
    description: row.description ?? "",
    hours: fromCrmShift(row),
    status: row.status === "active",
  }));
}

export async function saveWorkingShiftAction({ hours, status, ...rest }: WorkingShiftPayload, id?: number) {
  // The CRM doesn't say so itself when the name is taken
  const fallback = "Failed to save the working shift. Its name may already be used.";
  const body = { ...rest, ...toCrmShift(hours), status: toCrmStatus(status) };
  return saveToCrm("/attendance/working-shifts", fallback, body, id);
}
