"use client";

import { PermissionGuard } from "@/components/shared/permission-guard";
import {
  getJobCategoriesAction,
  createJobCategoryAction,
  updateJobCategoryAction,
  deleteJobCategoryAction,
} from "@/app/actions/talent-actions";
import { TypeSettings } from "../components/type-settings";

export default function JobCategoriesPage() {
  return (
    <PermissionGuard permission={["view_job_categories", "manage_job_categories"]}>
      <TypeSettings
        title="Job Categories"
        description="Groups for job postings, such as Sales or Software engineering."
        noun="job category"
        nounPlural="job categories"
        queryKey="job-categories"
        managePermission="manage_job_categories"
        namePlaceholder="e.g. Sales"
        activeHint="Available for new job postings"
        deleteNote="Job postings in this category may be affected."
        actions={{
          list: getJobCategoriesAction,
          create: createJobCategoryAction,
          update: updateJobCategoryAction,
          remove: deleteJobCategoryAction,
        }}
      />
    </PermissionGuard>
  );
}
