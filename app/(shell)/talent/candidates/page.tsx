"use client";

import React, { useState } from "react";
import { RefreshCcw } from "lucide-react";

import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { PageHeaderComposed } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { DeleteModal } from "@/components/shared/delete-modal";
import { TableFilters } from "@/components/shared/table-filters";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
} from "@/components/ui/pagination";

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

export default function CandidatesPage() {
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
  
  // Use the detailed app if available, fallback to the list app
  const activeApp = detailedApp || selectedApp;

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
      statusMutation.mutate({ id: appToUpdate.id, status });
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
            <div className="w-[180px]">
              <Select value={jobFilter} onValueChange={(val) => { setJobFilter(val || ""); setPage(1); }}>
                <SelectTrigger className="h-9 w-full">
                  <SelectValue placeholder="All Job Postings" />
                </SelectTrigger>
                <SelectContent align="end">
                  <SelectItem value="">All Job Postings</SelectItem>
                  {jobs.map((j: any) => (
                    <SelectItem key={j.id} value={String(j.id)}>
                      {j.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="w-[160px]">
            <Select value={statusFilter} onValueChange={(val) => { setStatusFilter(val || ""); setPage(1); }}>
              <SelectTrigger className="h-9 w-full">
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent align="end">
                <SelectItem value="">All Statuses</SelectItem>
                <SelectItem value="applied">Applied</SelectItem>
                <SelectItem value="shortlisted">Shortlisted</SelectItem>
                <SelectItem value="interviewing">Interviewing</SelectItem>
                <SelectItem value="test_in_progress">Quiz Testing</SelectItem>
                <SelectItem value="test_completed">Quiz Completed</SelectItem>
                <SelectItem value="hired">Hired</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </TableFilters>

        <CandidateTable
          candidates={candidates}
          isLoading={isLoading}
          isFetching={isFetching}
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
                {Array.from({ length: pagination.last_page }).map((_, i) => (
                  <PaginationItem key={i}>
                    <PaginationLink
                      isActive={pagination.current_page === i + 1}
                      onClick={() => setPage(i + 1)}
                      className="cursor-pointer select-none"
                    >
                      {i + 1}
                    </PaginationLink>
                  </PaginationItem>
                ))}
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