"use client";

import React, { useState } from "react";
import { RefreshCcw, Plus, ShieldAlert } from "lucide-react";
import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { PageHeaderComposed } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DeleteModal } from "@/components/shared/delete-modal";
import { useAuth } from "@/hooks/use-auth";
import { TableFilters } from "@/components/shared/table-filters";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { AssessmentTable } from "./components/assessment-table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
} from "@/components/ui/pagination";
import { PaginationPages } from "@/components/shared/pagination-pages";

// Components
import { InviteDialog } from "./components/invite-dialog";
import { ResponsesDialog } from "./components/responses-dialog";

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


export default function AssessmentsPage() {
  useBreadcrumbs([
    { label: "Home", href: "/" },
    { label: "Talent & Growth" },
    { label: "Assessments" },
  ]);

  // Auth & Permissions
  const { hasPermission } = useAuth();
  const canView = hasPermission("view_assessments");
  const canAssign = hasPermission("assign_assessments");
  const canViewResults = hasPermission("view_assessment_results");

  // Filters State
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [quizFilter, setQuizFilter] = useState("ALL");
  const [assessmentTypeFilter, setAssessmentTypeFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  // Modal / Selection State
  const [selectedAssessmentId, setSelectedAssessmentId] = useState<string | number | null>(null);
  const [selectedAssessment, setSelectedAssessment] = useState<any | null>(null);
  
  const [inviteOpen, setInviteOpen] = useState(false);
  const [responsesOpen, setResponsesOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  // ---------------------------------------------------------------------------
  // Queries
  // ---------------------------------------------------------------------------
  const { data: assessmentsData, isLoading, isFetching, refetch } = useAssessments({
    search,
    status: statusFilter,
    quiz_id: quizFilter,
    assessment_type_id: assessmentTypeFilter,
    page,
    per_page: perPage,
  });

  const { data: employees = [] } = useActiveEmployeesCompact();
  const { data: branches = [] } = useBranches();
  const { data: departments = [] } = useDepartments();
  const { data: quizzes = [] } = useQuizzes();
  const { data: assessmentTypes = [] } = useAssessmentTypes();

  const { data: detailsData, isLoading: isDetailsLoading } = useAssessmentDetails(
    responsesOpen ? selectedAssessmentId : null
  );

  const assessments = assessmentsData?.data || [];
  const pagination = assessmentsData || { current_page: 1, last_page: 1, total: 0 };

  const statusOptions = React.useMemo(() => [
    { value: "ALL", label: "All Statuses" },
    { value: "in_progress", label: "In Progress" },
    { value: "completed", label: "Completed" },
    { value: "timed_out", label: "Timed Out" },
  ], []);

  const quizOptions = React.useMemo(() => {
    return [
      { value: "ALL", label: "All Quizzes" },
      ...quizzes.map((q: any) => ({ value: String(q.id), label: q.title })),
    ];
  }, [quizzes]);

  const assessmentTypeOptions = React.useMemo(() => {
    return [
      { value: "ALL", label: "All Assessment Types" },
      ...assessmentTypes.map((t: any) => ({ value: String(t.id), label: t.name })),
    ];
  }, [assessmentTypes]);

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
    setStatusFilter("ALL");
    setQuizFilter("ALL");
    setAssessmentTypeFilter("ALL");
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
        setSelectedAssessment(null);
      }
    });
  };

  const handleSaveInvite = (payload: any) => {
    assignMutation.mutate(payload, {
      onSuccess: () => {
        setInviteOpen(false);
      }
    });
  };



  // Deny page load if view permission is lacking
  if (!canView) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
        <ShieldAlert className="h-14 w-14 text-destructive mb-3" />
        <h2 className="text-xl font-bold text-foreground mb-1">Access Restricted</h2>
        <p className="text-sm text-muted-foreground max-w-sm">
          You do not have the required permission <code className="text-destructive font-mono bg-destructive/10 px-1 py-0.5 text-xs">view_assessments</code> to access this panel.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-0">
      <PageHeaderComposed
        title="Employee Assessments"
        description="Assign quizzes to employees, monitor test attempts, and evaluate results."
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
              <RefreshCcw className={`h-4 w-4 mr-2 ${isFetching ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            {canAssign && (
              <Button onClick={() => setInviteOpen(true)}>
                <Plus className="h-4 w-4 mr-1.5" /> Send Assessment
              </Button>
            )}
          </div>
        }
      />

      <div className="table-container p-4">
        <TableFilters
          search={search}
          onSearchChange={(val) => { setSearch(val); setPage(1); }}
          searchPlaceholder="Search employee name or ID..."
          hasActiveFilters={search !== "" || statusFilter !== "ALL" || quizFilter !== "ALL" || assessmentTypeFilter !== "ALL"}
          onClearFilters={handleClearFilters}
          perPage={perPage}
          onPerPageChange={(val) => { setPerPage(val); setPage(1); }}
        >
          <div className="w-[160px]">
            <SearchableSelect
              options={statusOptions}
              value={statusFilter}
              onChange={(val) => { setStatusFilter(val || "ALL"); setPage(1); }}
              placeholder="All Statuses"
              searchPlaceholder="Search statuses..."
            />
          </div>

          <div className="w-[180px]">
            <SearchableSelect
              options={quizOptions}
              value={quizFilter}
              onChange={(val) => { setQuizFilter(val || "ALL"); setPage(1); }}
              placeholder="All Quizzes"
              searchPlaceholder="Search quizzes..."
            />
          </div>

          <div className="w-55">
            <SearchableSelect
              options={assessmentTypeOptions}
              value={assessmentTypeFilter}
              onChange={(val) => { setAssessmentTypeFilter(val || "ALL"); setPage(1); }}
              placeholder="All Assessment Types"
              searchPlaceholder="Search assessment types..."
            />
          </div>
        </TableFilters>

        <AssessmentTable
          assessments={assessments}
          isLoading={isLoading}
          isFetching={isFetching}
          canViewResults={canViewResults}
          page={page}
          perPage={perPage}
          onOpenResponses={handleOpenResponses}
          onDelete={handleDeleteClick}
        />

        {/* PAGINATION */}
        {pagination.last_page > 1 && (
          <div className="flex items-center justify-between border-t border-border/40 px-5 py-4 shrink-0 bg-muted/10 mt-4">
            <span className="text-xs text-muted-foreground">
              Showing page <strong className="text-foreground">{pagination.current_page}</strong> of <strong className="text-foreground">{pagination.last_page}</strong> ({pagination.total || 0} assessments total)
            </span>
            <Pagination className="w-fit mx-0">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={pagination.current_page === 1}
                    className="cursor-pointer select-none"
                  />
                </PaginationItem>
                <PaginationPages
                  currentPage={pagination.current_page}
                  lastPage={pagination.last_page}
                  onPageChange={setPage}
                />
                <PaginationItem>
                  <PaginationNext
                    onClick={() => setPage((p) => Math.min(pagination.last_page, p + 1))}
                    disabled={pagination.current_page === pagination.last_page}
                    className="cursor-pointer select-none"
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        )}
      </div>

      {/* DIALOGS */}

      <InviteDialog
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        quizzes={quizzes}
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
        title="Delete Assessment Session"
        itemName="Assessment log"
        description={
          <>
            Are you sure you want to delete this quiz assessment session for{" "}
            <strong className="text-foreground">"{selectedAssessment?.employee?.name || selectedAssessment?.employee?.full_name}"</strong>?
            This will permanently erase their answers and score from the database.
          </>
        }
        isDeleting={deleteMutation.isPending}
        onConfirm={confirmDelete}
        confirmText="Delete Record"
      />
    </div>
  );
}
