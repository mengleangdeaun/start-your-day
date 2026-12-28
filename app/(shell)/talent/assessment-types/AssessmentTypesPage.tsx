"use client";

import { PermissionGuard } from "@/components/shared/permission-guard";
import {
  getAssessmentTypesAction,
  createAssessmentTypeAction,
  updateAssessmentTypeAction,
  deleteAssessmentTypeAction,
} from "@/app/actions/talent-actions";
import { TypeSettings } from "../components/type-settings";

export default function AssessmentTypesPage() {
  return (
    <PermissionGuard permission={["view_assessments", "manage_assessments"]}>
      <TypeSettings
        title="Assessment Types"
        description="Groups for employee assessments, such as Probation review or Annual audit."
        noun="assessment type"
        nounPlural="assessment types"
        queryKey="assessment-types"
        managePermission="manage_assessments"
        namePlaceholder="e.g. Probation review"
        activeHint="Available for new assessments"
        deleteNote="A type that is used by an assessment cannot be deleted."
        actions={{
          list: () => getAssessmentTypesAction({ all: true }),
          create: createAssessmentTypeAction,
          update: updateAssessmentTypeAction,
          remove: deleteAssessmentTypeAction,
        }}
      />
    </PermissionGuard>
  );
}
