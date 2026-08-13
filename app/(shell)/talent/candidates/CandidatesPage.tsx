"use client";

import React, { useState } from "react";
import { RefreshCcw } from "lucide-react";

import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { PageHeaderComposed } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { DeleteModal } from "@/components/shared/delete-modal";
import { TableFilters } from "@/components/shared/table-filters";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
} from "@/components/ui/pagination";
import { PaginationPages } from "@/components/shared/pagination-pages";

// Components
import { CandidateTable } from "./components/candidate-table";
import { CandidateProfileDialog } from "./components/candidate-profile-dialog";
import { CandidateInterviewDialog } from "./components/candidate-interview-dialog";
import { CandidateFeedbackDialog } from "./components/candidate-feedback-dialog";
import { CandidateQuizDialog } from "./components/candidate-quiz-dialog";

// Hooks & Types
import {
  useCandidates,
  useCandidateDetails,
  useJobPostingsCompact,
  useActiveEmployeesCompact,
  useUpdateCandidateStatus,
  useDeleteCandidate,
  useSaveInterviewFeedback,
  useSaveInterview,
  useDeleteInterview,
} from "./hooks/use-candidates";
import { Application, InterviewFeedbackPayload, InterviewPayload } from "./types";
import { SearchableSelect } from "@/components/shared/searchable-select";

import { PermissionGuard } from "@/components/shared/permission-guard";
import { useAuth } from "@/hooks/use-auth";

export default function CandidatesPage() {
  return (
    <PermissionGuard permission="view_candidates">
      <CandidatesContent />
    </PermissionGuard>
  );
}

function CandidatesContent() {
  const { hasPermission } = useAuth();
  const canManage = hasPermission("manage_candidates");

  useBreadcrumbs([
    { label: "Home", href: "/" },
    { label: "Talent & Growth" },
    { label: "Candidates" },
  ]);

  // Filters & Pagination State
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [jobFilter, setJobFilter] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  // Dialog & Selection State
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [selectedInterview, setSelectedInterview] = useState<any | null>(null);
  
  const [profileOpen, setProfileOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [interviewOpen, setInterviewOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  // ---------------------------------------------------------------------------
  // Queries
  // ---------------------------------------------------------------------------
  const { data: candidatesData, isLoading, isFetching, refetch } = useCandidates({
    search,
    status: statusFilter,
    job_posting_id: jobFilter,
    page,
    per_page: perPage,
  });

  // Fetch deeper candidate details (like custom answers, full test logs) when selected
  const { data: detailedApp, isLoading: isDetailsLoading } = useCandidateDetails(
    profileOpen || quizOpen ? selectedApp?.ulid || null : null
  );

  const { data: jobs = [] } = useJobPostingsCompact();
  const { data: employees = [] } = useActiveEmployeesCompact();

  const candidates = candidatesData?.data || [];
  const pagination = candidatesData || { current_page: 1, last_page: 1, total: 0 };
  
  const activeApp = detailedApp || selectedApp;

  const jobOptions = React.useMemo(() => {
    const opts = jobs.map((j: any) => ({ value: String(j.id), label: j.title }));
    return [{ value: "", label: "All Job Postings" }, ...opts];
  }, [jobs]);

  const statusOptions = React.useMemo(() => [
    { value: "", label: "All Statuses" },
    { value: "applied", label: "Applied" },
    { value: "shortlisted", label: "Shortlisted" },
    { value: "interviewing", label: "Interviewing" },
    { value: "test_in_progress", label: "Quiz Testing" },
    { value: "test_completed", label: "Quiz Completed" },
    { value: "hired", label: "Hired" },
    { value: "rejected", label: "Rejected" },
  ], []);

  // ---------------------------------------------------------------------------
  // Mutations
  // ---------------------------------------------------------------------------
  const statusMutation = useUpdateCandidateStatus();
  const deleteAppMutation = useDeleteCandidate();
  const feedbackMutation = useSaveInterviewFeedback();
  const interviewMutation = useSaveInterview();
  const deleteInterviewMutation = useDeleteInterview();

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------
  const handleClearFilters = () => {
    setSearch("");
    setStatusFilter("");
    setJobFilter("");
    setPage(1);
  };

  const handleStatusChange = (ulid: string, status: string) => {
    const appToUpdate = candidates.find((c: Application) => c.ulid === ulid) || activeApp;
    if (appToUpdate) {
      statusMutation.mutate({ ulid: appToUpdate.ulid, status });
    }
  };

  // Open Dialogs
  const handleViewProfile = (app: Application) => {
    setSelectedApp(app);
    setProfileOpen(true);
  };

  const handleViewQuiz = (app: Application) => {
    setSelectedApp(app);
    setQuizOpen(true);
  };

  const handleOpenFeedback = (app: Application) => {
    setSelectedApp(app);
    setFeedbackOpen(true);
  };

  const handleScheduleInterview = (app: Application, interview: any = null) => {
    setSelectedApp(app);
    setSelectedInterview(interview);
    setInterviewOpen(true);
  };

  const handleDeleteApp = (app: Application) => {
    setSelectedApp(app);
    setDeleteOpen(true);
  };

  // Save/Confirm Actions
  const confirmDeleteApp = () => {
    if (!selectedApp) return;
    deleteAppMutation.mutate(selectedApp.ulid, {
      onSuccess: () => {
        setDeleteOpen(false);
        setSelectedApp(null);
      }
    });
  };

  const handleSaveFeedback = (payload: InterviewFeedbackPayload) => {
    feedbackMutation.mutate(payload, {
      onSuccess: () => setFeedbackOpen(false)
    });
  };

  const handleSaveInterview = (payload: InterviewPayload & { candidateUlid: string }) => {
    interviewMutation.mutate(payload, {
      onSuccess: () => setInterviewOpen(false)
    });
  };

  const handleDeleteInterview = (ulid: string) => {
    if (confirm("Are you sure you want to delete this interview appointment?")) {
      deleteInterviewMutation.mutate(ulid);
    }
  };

  return (
    <div className="flex flex-col gap-0">
      <PageHeaderComposed
        title="Candidate Tracking"
        description="Monitor and manage job applicants through the recruitment pipeline."
        actions={
          <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCcw className={`h-4 w-4 mr-2 ${isFetching ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        }
      />

      <div className="table-container p-4">
        {/* Table Filters Integration */}
        <TableFilters
          search={search}
          onSearchChange={(val) => { setSearch(val); setPage(1); }}
          searchPlaceholder="Search candidates by name, email, or phone..."
          hasActiveFilters={search !== "" || statusFilter !== "" || jobFilter !== ""}
          onClearFilters={handleClearFilters}
          perPage={perPage}
          onPerPageChange={(val) => { setPerPage(val); setPage(1); }}
        >
          {jobs.length > 0 && (
            <div className="w-60">
              <SearchableSelect
                options={jobOptions}
                value={jobFilter}
                onChange={(val) => { setJobFilter(val || ""); setPage(1); }}
                placeholder="All Job Postings"
                searchPlaceholder="Search jobs..."
              />
            </div>
          )}

          <div className="w-40">
            <SearchableSelect
              options={statusOptions}
              value={statusFilter}
              onChange={(val) => { setStatusFilter(val || ""); setPage(1); }}
              placeholder="All Statuses"
              searchPlaceholder="Search statuses..."
            />
          </div>
        </TableFilters>

        <CandidateTable
          candidates={candidates}
          isLoading={isLoading}
          isFetching={isFetching}
          page={page}
          perPage={perPage}
          onViewProfile={handleViewProfile}
          onViewQuiz={handleViewQuiz}
          onOpenFeedback={handleOpenFeedback}
          onDelete={handleDeleteApp}
        />

        {/* Pagination block */}
        {pagination.last_page > 1 && (
          <div className="flex items-center justify-between border-t border-border/40 px-5 py-4 shrink-0 bg-muted/10 mt-4">
            <span className="text-xs text-muted-foreground">
              Showing page <strong className="text-foreground">{pagination.current_page}</strong> of <strong className="text-foreground">{pagination.last_page}</strong> ({pagination.total || 0} candidates total)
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
      
      <CandidateProfileDialog
        open={profileOpen}
        onOpenChange={setProfileOpen}
        app={activeApp}
        isLoading={isDetailsLoading}
        onStatusChange={handleStatusChange}
        onScheduleInterview={handleScheduleInterview}
        onAddFeedback={handleOpenFeedback}
        onDeleteInterview={handleDeleteInterview}
      />

      <CandidateQuizDialog
        open={quizOpen}
        onOpenChange={setQuizOpen}
        app={activeApp}
        isLoading={isDetailsLoading}
      />

      <CandidateInterviewDialog
        open={interviewOpen}
        onOpenChange={setInterviewOpen}
        app={selectedApp}
        interview={selectedInterview}
        employees={employees}
        onSave={handleSaveInterview}
        isSaving={interviewMutation.isPending}
      />

      <CandidateFeedbackDialog
        open={feedbackOpen}
        onOpenChange={setFeedbackOpen}
        app={selectedApp}
        onSave={handleSaveFeedback}
        isSaving={feedbackMutation.isPending}
      />

      <DeleteModal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Application"
        itemName={selectedApp?.candidate?.full_name}
        description={
          <>
            Are you sure you want to delete the application for{" "}
            <strong className="text-foreground">"{selectedApp?.candidate?.full_name}"</strong>? 
            This will permanently remove their CV, test results, and interview history.
          </>
        }
        isDeleting={deleteAppMutation.isPending}
        onConfirm={confirmDeleteApp}
        confirmText="Delete Application"
      />
    </div>
  );
}