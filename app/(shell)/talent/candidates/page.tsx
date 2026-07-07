"use client";

import React, { useState } from "react";
import { RefreshCcw } from "lucide-react";

import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { PageHeaderComposed } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { DeleteModal } from "@/components/shared/delete-modal";

// Components
import { CandidateFilters } from "./components/candidate-filters";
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

  // Filters State
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [jobFilter, setJobFilter] = useState("");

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
  });

  // Fetch deeper candidate details (like custom answers, full test logs) when selected
  const { data: detailedApp, isLoading: isDetailsLoading } = useCandidateDetails(
    profileOpen || quizOpen ? selectedApp?.ulid || null : null
  );

  const { data: jobs = [] } = useJobPostingsCompact();
  const { data: employees = [] } = useActiveEmployeesCompact();

  const candidates = candidatesData?.data || candidatesData || [];
  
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
        <div className="pb-4">
          <CandidateFilters
            search={search}
            onSearchChange={setSearch}
            status={statusFilter}
            onStatusChange={setStatusFilter}
            jobId={jobFilter}
            onJobChange={setJobFilter}
            jobs={jobs}
            onClearFilters={handleClearFilters}
          />
        </div>

        <CandidateTable
          candidates={candidates}
          isLoading={isLoading}
          isFetching={isFetching}
          onViewProfile={handleViewProfile}
          onViewQuiz={handleViewQuiz}
          onOpenFeedback={handleOpenFeedback}
          onDelete={handleDeleteApp}
        />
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