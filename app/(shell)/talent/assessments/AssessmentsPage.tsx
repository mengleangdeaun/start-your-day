"use client";

import React, { useState } from "react";
import { format } from "date-fns";
import { DateRange } from "react-day-picker";
import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import { RefreshCcw, Plus } from "lucide-react";
import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { getThisMonth } from "@/lib/today";
import { PageHeaderComposed } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DeleteModal } from "@/components/shared/delete-modal";
import { useAuth } from "@/hooks/use-auth";
import { EmployeeFilter } from "@/components/shared/employee-filter";
import { TableFilters } from "@/components/shared/table-filters";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { DateRangePicker } from "@/components/shared/date-range-picker";
import { AssessmentTable, assessmentStatuses } from "./components/assessment-table";
import { TablePagination } from "@/components/shared/table-pagination";

// Components
import { InviteDialog } from "./components/invite-dialog";
import { ResponsesDialog } from "./components/responses-dialog";
import { ScheduledTab } from "./components/scheduled-tab";

// Hooks
import {
  useAssessments,
  useActiveEmployeesCompact,
  useBranches,
  useDepartments,
  useQuizzes,
  useAssessmentTypes,
  useAssignAssessment,
  useAssessmentDetails,
  useDeleteAssessment,
} from "./hooks/use-assessments";


import { PermissionGuard } from "@/components/shared/permission-guard";

export default function AssessmentsPage() {
  return (
    <PermissionGuard permission={["view_assessments", "assign_assessments", "manage_assessments"]}>
      <AssessmentsContent />
    </PermissionGuard>
  );
}

function AssessmentsContent() {
  useBreadcrumbs([
    { label: "Home", href: "/" },
    { label: "Training & Development" },
    { label: "Assessments" },
  ]);

  // Auth & Permissions
  const { hasPermission } = useAuth();
  const canAssign = hasPermission("assign_assessments");
  const canViewResults = hasPermission("view_assessment_results");
  const canManage = hasPermission("manage_assessments");
  const canViewScheduled = hasPermission(["view_assessments", "manage_assessments"]);

  // A tab is named after its list, so that Refresh loads the list that is open
  const [tab, setTab] = useState<"assessments" | "scheduled-assessments">("assessments");
  const queryClient = useQueryClient();
  const isRefreshing = useIsFetching({ queryKey: [tab] }) > 0;

  // Filters State
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [quizFilter, setQuizFilter] = useState("");
  const [assessmentTypeFilter, setAssessmentTypeFilter] = useState("");
  const [employeeFilter, setEmployeeFilter] = useState("");
  // undefined: not picked yet, null: cleared (all dates)
  const [pickedDates, setPickedDates] = useState<DateRange | null | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  // This month, unless HR looks for something that may be older, such as a test still to grade
  const looksInAllDates =
    search.trim() !== "" || employeeFilter !== "" || statusFilter === "pending_review";
  const defaultDates = looksInAllDates ? undefined : getThisMonth();
  const dateRange = pickedDates === undefined ? defaultDates : (pickedDates ?? undefined);
  const formatDay = (date?: Date) => (date ? format(date, "yyyy-MM-dd") : undefined);

  // Modal / Selection State
  const [selectedAssessmentId, setSelectedAssessmentId] = useState<string | number | null>(null);
  const [selectedAssessment, setSelectedAssessment] = useState<any | null>(null);
  
  const [inviteOpen, setInviteOpen] = useState(false);
  const [responsesOpen, setResponsesOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  // ---------------------------------------------------------------------------
  // Queries
  // ---------------------------------------------------------------------------
  const { data: assessmentsData, isLoading, isFetching, error } = useAssessments({
    search,
    status: statusFilter,
    quiz_id: quizFilter,
    assessment_type_id: assessmentTypeFilter,
    employee_id: employeeFilter,
    start_date: formatDay(dateRange?.from),
    end_date: formatDay(dateRange?.to),
    page,
    per_page: perPage,
  });

  const { data: employees = [] } = useActiveEmployeesCompact();
  const { data: branches = [] } = useBranches();
  const { data: departments = [] } = useDepartments();
  const { data: quizzes = [] } = useQuizzes();
  const { data: assessmentTypes = [] } = useAssessmentTypes();

  const { data: detailsData, isLoading: isDetailsLoading } = useAssessmentDetails(selectedAssessmentId);

  const assessments = assessmentsData?.data || [];
  const pagination = assessmentsData || { current_page: 1, last_page: 1, total: 0 };

  const toOptions = (allLabel: string, items: any[], labelKey: "title" | "name") => [
    { value: "", label: allLabel },
    ...items.map((item) => ({ value: String(item.id), label: item[labelKey] })),
  ];

  // ---------------------------------------------------------------------------
  // Mutations
  // ---------------------------------------------------------------------------
  const assignMutation = useAssignAssessment();
  const deleteMutation = useDeleteAssessment();

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------
  const handleClearFilters = () => {
    setSearch("");
    setStatusFilter("");
    setQuizFilter("");
    setAssessmentTypeFilter("");
    setEmployeeFilter("");
    setPickedDates(undefined);
    setPage(1);
  };

  const handleOpenResponses = (id: string | number) => {
    if (!canViewResults) return;
    setSelectedAssessmentId(id);
    setResponsesOpen(true);
  };

  const handleDeleteClick = (assessment: any) => {
    setSelectedAssessment(assessment);
    setDeleteOpen(true);
  };

  const confirmDelete = () => {
    if (!selectedAssessment) return;
    deleteMutation.mutate(selectedAssessment.id, {
      onSuccess: () => {
        setDeleteOpen(false);
      }
    });
  };

  const handleSaveInvite = (payload: any) => {
    assignMutation.mutate(payload, {
      onSuccess: () => {
        setInviteOpen(false);
        if (payload.scheduled_at && canViewScheduled) setTab("scheduled-assessments");
      }
    });
  };

  return (
    <div className="flex flex-col gap-0">
      <PageHeaderComposed
        title="Employee Assessments"
        description="Send quizzes to employees and review their answers."
        actions={
          <>
            <Button variant="outline" onClick={() => queryClient.invalidateQueries({ queryKey: [tab] })} disabled={isRefreshing}>
              <RefreshCcw className={isRefreshing ? "animate-spin" : undefined} />
              Refresh
            </Button>
            {canAssign && (
              <Button onClick={() => setInviteOpen(true)}>
                <Plus />
                Send assessment
              </Button>
            )}
          </>
        }
      />

      <Tabs value={tab} onValueChange={setTab} className="gap-4">
        {canViewScheduled && (
          <TabsList aria-label="Assessments">
            <TabsTrigger value="assessments">Assessments</TabsTrigger>
            <TabsTrigger value="scheduled-assessments">Scheduled</TabsTrigger>
          </TabsList>
        )}
        <TabsContent value="assessments">
          <div className="table-container p-4">
            <TableFilters
              search={search}
              onSearchChange={(val) => { setSearch(val); setPage(1); }}
              searchPlaceholder="Search employee name or ID..."
              hasActiveFilters={
                [search, statusFilter, quizFilter, assessmentTypeFilter, employeeFilter].some(Boolean) ||
                pickedDates !== undefined
              }
              onClearFilters={handleClearFilters}
              perPage={perPage}
              onPerPageChange={(val) => { setPerPage(val); setPage(1); }}
            >
              <DateRangePicker
                value={dateRange}
                onChange={(range) => { setPickedDates(range ?? null); setPage(1); }}
                placeholder="Assigned on any date"
                className="w-72 pointer-coarse:w-80"
              />

              <EmployeeFilter value={employeeFilter} onChange={(val) => { setEmployeeFilter(val); setPage(1); }} />

              <div className="w-40">
                <SearchableSelect
                  options={[
                    { value: "", label: "All statuses" },
                    ...Object.entries(assessmentStatuses).map(([value, { label }]) => ({ value, label })),
                  ]}
                  value={statusFilter}
                  onChange={(val) => { setStatusFilter(val); setPage(1); }}
                  searchPlaceholder="Search statuses..."
                />
              </div>

              <div className="w-44">
                <SearchableSelect
                  options={toOptions("All quizzes", quizzes, "title")}
                  value={quizFilter}
                  onChange={(val) => { setQuizFilter(val); setPage(1); }}
                  searchPlaceholder="Search quizzes..."
                />
              </div>

              <div className="w-44">
                <SearchableSelect
                  options={toOptions("All types", assessmentTypes, "name")}
                  value={assessmentTypeFilter}
                  onChange={(val) => { setAssessmentTypeFilter(val); setPage(1); }}
                  searchPlaceholder="Search types..."
                />
              </div>
            </TableFilters>

            {error ? (
              <Alert variant="destructive">{error.message}</Alert>
            ) : (
              <AssessmentTable
                assessments={assessments}
                isLoading={isLoading}
                isFetching={isFetching}
                canViewResults={canViewResults}
                canGrade={canManage || canAssign}
                canManage={canManage}
                page={page}
                perPage={perPage}
                onOpenResponses={handleOpenResponses}
                onDelete={handleDeleteClick}
              />
            )}

            <TablePagination
              currentPage={pagination.current_page}
              lastPage={pagination.last_page}
              total={pagination.total}
              noun="assessments"
              onPageChange={setPage}
            />
          </div>
        </TabsContent>
        {canViewScheduled && (
          <TabsContent value="scheduled-assessments">
            <ScheduledTab canAssign={canAssign} canCancel={canManage} />
          </TabsContent>
        )}
      </Tabs>

      {/* DIALOGS */}

      <InviteDialog
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        quizzes={quizzes}
        assessmentTypes={assessmentTypes}
        employees={employees}
        branches={branches}
        departments={departments}
        onSave={handleSaveInvite}
        isSaving={assignMutation.isPending}
      />

      <ResponsesDialog
        open={responsesOpen}
        onOpenChange={setResponsesOpen}
        testId={selectedAssessmentId}
        details={detailsData}
        isLoading={isDetailsLoading}
      />

      <DeleteModal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete assessment"
        description={
          <>
            Are you sure you want to delete the assessment of{" "}
            <strong className="font-medium text-foreground">
              {selectedAssessment?.employee?.name || selectedAssessment?.employee?.full_name}
            </strong>
            ? Their answers and score will be lost. This cannot be undone.
          </>
        }
        isDeleting={deleteMutation.isPending}
        onConfirm={confirmDelete}
        confirmText="Delete assessment"
      />
    </div>
  );
}
