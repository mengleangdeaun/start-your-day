"use client";

import React, { useState } from "react";
import { Loader2, RefreshCcw } from "lucide-react";
import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { PageHeaderComposed } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DeleteModal } from "@/components/shared/delete-modal";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { InterviewTable } from "./components/interview-table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { TableFilters } from "@/components/shared/table-filters";
import { TablePagination } from "@/components/shared/table-pagination";

// Candidate & Interview Dialogs from Candidates folder
import { CandidateInterviewDialog } from "../candidates/components/candidate-interview-dialog";
import { CandidateFeedbackDialog } from "../candidates/components/candidate-feedback-dialog";

// Hooks
import {
  useInterviews,
  useActiveEmployeesCompact,
  useSaveInterview,
  useDeleteInterview,
  useSendTelegramNotification,
  useSendEmailNotification,
} from "./hooks/use-interviews";

import { useSaveInterviewFeedback } from "../candidates/hooks/use-candidates";
import {
  InterviewFeedbackPayload,
  interviewStatusConfig,
  toOptions,
} from "../candidates/types";

import { PermissionGuard } from "@/components/shared/permission-guard";

export default function InterviewsPage() {
  return (
    <PermissionGuard permission={["view_interviews", "manage_interviews"]}>
      <InterviewsContent />
    </PermissionGuard>
  );
}

function InterviewsContent() {
  useBreadcrumbs([
    { label: "Home", href: "/" },
    { label: "Recruitment" },
    { label: "Interviews" },
  ]);

  // Filters State
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  // Modal / Selection State
  const [selectedInterview, setSelectedInterview] = useState<any | null>(null);
  
  const [interviewDialogOpen, setInterviewDialogOpen] = useState(false);
  const [feedbackDialogOpen, setFeedbackDialogOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  // Telegram Modal State
  const [telegramOpen, setTelegramOpen] = useState(false);
  const [telegramMessage, setTelegramMessage] = useState("");

  // Email Modal State
  const [emailOpen, setEmailOpen] = useState(false);
  const [emailSubject, setEmailSubject] = useState("");
  const [emailMessage, setEmailMessage] = useState("");

  // ---------------------------------------------------------------------------
  // Queries
  // ---------------------------------------------------------------------------
  const { data: interviewsData, isLoading, isFetching, refetch } = useInterviews({
    search,
    status: statusFilter,
    page,
    per_page: perPage,
  });

  const { data: employees = [] } = useActiveEmployeesCompact();

  const interviews = interviewsData?.data || [];
  const pagination = interviewsData || { current_page: 1, last_page: 1, total: 0 };

  const statusOptions = React.useMemo(() => [
    { value: "", label: "All Statuses" },
    ...toOptions(interviewStatusConfig),
  ], []);

  // ---------------------------------------------------------------------------
  // Mutations
  // ---------------------------------------------------------------------------
  const saveInterviewMutation = useSaveInterview();
  const deleteInterviewMutation = useDeleteInterview();
  const feedbackMutation = useSaveInterviewFeedback();
  const sendTelegramMutation = useSendTelegramNotification();
  const sendEmailMutation = useSendEmailNotification();

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------
  const handleClearFilters = () => {
    setSearch("");
    setStatusFilter("");
    setPage(1);
  };

  const handleEditInterview = (interview: any) => {
    setSelectedInterview(interview);
    setInterviewDialogOpen(true);
  };

  const handleOpenFeedback = (interview: any) => {
    setSelectedInterview(interview);
    setFeedbackDialogOpen(true);
  };

  const handleDeleteClick = (interview: any) => {
    setSelectedInterview(interview);
    setDeleteOpen(true);
  };

  const confirmDelete = () => {
    if (!selectedInterview) return;
    deleteInterviewMutation.mutate(selectedInterview.ulid, {
      onSuccess: () => {
        setDeleteOpen(false);
        setSelectedInterview(null);
      }
    });
  };

  const handleSaveInterview = (payload: any) => {
    saveInterviewMutation.mutate(payload, {
      onSuccess: () => {
        setInterviewDialogOpen(false);
        setSelectedInterview(null);
      }
    });
  };

  const handleSaveFeedback = (payload: InterviewFeedbackPayload) => {
    feedbackMutation.mutate(payload, {
      onSuccess: () => {
        setFeedbackDialogOpen(false);
        setSelectedInterview(null);
      }
    });
  };

  // Notification templates initialization
  const openTelegramModal = (interview: any) => {
    setSelectedInterview(interview);
    const candidateName = interview.application?.candidate?.full_name || "Candidate";
    const jobTitle = interview.application?.job_posting?.title || "Position";
    const dateStr = new Date(interview.interview_date).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
    const defaultMsg = `Dear ${candidateName},\n\nWe would like to invite you for an interview for the position of ${jobTitle} at S-COOL Cambodia on:\n📅 ${dateStr}\n📍 Location/Link: ${interview.location_or_link || "Online"}\n\nPlease confirm your availability. Thank you!`;
    
    setTelegramMessage(defaultMsg);
    setTelegramOpen(true);
  };

  const submitTelegram = () => {
    if (!selectedInterview) return;
    sendTelegramMutation.mutate(
      { ulid: selectedInterview.ulid, message: telegramMessage },
      {
        onSuccess: () => {
          setTelegramOpen(false);
          setSelectedInterview(null);
        }
      }
    );
  };

  const openEmailModal = (interview: any) => {
    setSelectedInterview(interview);
    const candidateName = interview.application?.candidate?.full_name || "Candidate";
    const jobTitle = interview.application?.job_posting?.title || "Position";
    const dateStr = new Date(interview.interview_date).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    setEmailSubject(`Interview Schedule Notification - ${jobTitle}`);
    setEmailMessage(
      `Dear ${candidateName},\n\nThank you for applying for the ${jobTitle} position at S-COOL Cambodia. We are pleased to invite you to an interview scheduled on:\n\nDate: ${dateStr}\nLocation/Link: ${interview.location_or_link || "Online"}\n\nNotes: ${interview.notes || "N/A"}\n\nPlease reply to this email to confirm your attendance.\n\nWarm regards,\nHR Department\nS-COOL Cambodia`
    );
    setEmailOpen(true);
  };

  const submitEmail = () => {
    if (!selectedInterview) return;
    sendEmailMutation.mutate(
      { ulid: selectedInterview.ulid, subject: emailSubject, message: emailMessage },
      {
        onSuccess: () => {
          setEmailOpen(false);
          setSelectedInterview(null);
        }
      }
    );
  };


  return (
    <div className="flex flex-col gap-0">
      <PageHeaderComposed
        title="Interview Schedules"
        description="View, reschedule, and manage interviews, and notify candidates via Telegram or Email."
        actions={
          <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCcw className={isFetching ? "animate-spin" : undefined} />
            Refresh
          </Button>
        }
      />

      <div className="table-container p-4">
        <TableFilters
          search={search}
          onSearchChange={(val) => { setSearch(val); setPage(1); }}
          searchPlaceholder="Search candidate name or email..."
          hasActiveFilters={search !== "" || statusFilter !== ""}
          onClearFilters={handleClearFilters}
          perPage={perPage}
          onPerPageChange={(val) => { setPerPage(val); setPage(1); }}
        >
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
        <InterviewTable
          interviews={interviews}
          isLoading={isLoading}
          isFetching={isFetching}
          page={page}
          perPage={perPage}
          onOpenFeedback={handleOpenFeedback}
          onSendTelegram={openTelegramModal}
          onSendEmail={openEmailModal}
          onEdit={handleEditInterview}
          onDelete={handleDeleteClick}
        />

        <TablePagination
          currentPage={pagination.current_page}
          lastPage={pagination.last_page}
          total={pagination.total}
          noun="interviews"
          onPageChange={setPage}
        />
      </div>

      {/* DIALOGS */}

      <CandidateInterviewDialog
        open={interviewDialogOpen}
        onOpenChange={setInterviewDialogOpen}
        app={selectedInterview?.application || null}
        interview={selectedInterview}
        employees={employees}
        onSave={handleSaveInterview}
        isSaving={saveInterviewMutation.isPending}
      />

      <CandidateFeedbackDialog
        open={feedbackDialogOpen}
        onOpenChange={setFeedbackDialogOpen}
        app={selectedInterview?.application || null}
        onSave={handleSaveFeedback}
        isSaving={feedbackMutation.isPending}
      />

      {/* Telegram Modal */}
      <Dialog open={telegramOpen} onOpenChange={setTelegramOpen}>
        <DialogContent className="flex max-h-[90svh] flex-col gap-0 p-0">
          <DialogHeader className="border-b p-5 pr-12">
            <DialogTitle>Send Telegram Alert</DialogTitle>
            <DialogDescription>To {selectedInterview?.application?.candidate?.full_name}</DialogDescription>
          </DialogHeader>
          <div data-base-ui-swipe-ignore className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
            <div className="space-y-1.5">
              <Label htmlFor="telegram-message">Message text</Label>
              <Textarea
                id="telegram-message"
                value={telegramMessage}
                onChange={(e) => setTelegramMessage(e.target.value)}
                className="min-h-44"
              />
            </div>
          </div>
          <DialogFooter className="border-t px-5 py-4">
            <Button variant="outline" onClick={() => setTelegramOpen(false)} disabled={sendTelegramMutation.isPending}>
              Cancel
            </Button>
            <Button onClick={submitTelegram} disabled={sendTelegramMutation.isPending || !telegramMessage}>
              {sendTelegramMutation.isPending && <Loader2 className="animate-spin" />}
              Send Telegram Alert
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Email Modal */}
      <Dialog open={emailOpen} onOpenChange={setEmailOpen}>
        <DialogContent className="flex max-h-[90svh] flex-col gap-0 p-0">
          <DialogHeader className="border-b p-5 pr-12">
            <DialogTitle>Send Email Notification</DialogTitle>
            <DialogDescription>To {selectedInterview?.application?.candidate?.full_name}</DialogDescription>
          </DialogHeader>
          <div data-base-ui-swipe-ignore className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
            <div className="space-y-1.5">
              <Label htmlFor="email-subject">Subject</Label>
              <Input
                id="email-subject"
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email-message">Message body</Label>
              <Textarea
                id="email-message"
                value={emailMessage}
                onChange={(e) => setEmailMessage(e.target.value)}
                className="min-h-52"
              />
            </div>
          </div>
          <DialogFooter className="border-t px-5 py-4">
            <Button variant="outline" onClick={() => setEmailOpen(false)} disabled={sendEmailMutation.isPending}>
              Cancel
            </Button>
            <Button onClick={submitEmail} disabled={sendEmailMutation.isPending || !emailSubject || !emailMessage}>
              {sendEmailMutation.isPending && <Loader2 className="animate-spin" />}
              Send Email
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <DeleteModal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete Interview Schedule"
        itemName={`${selectedInterview?.application?.candidate?.full_name}'s Interview`}
        description={
          <>
            Are you sure you want to delete this interview schedule for{" "}
            <strong className="font-medium text-foreground">{selectedInterview?.application?.candidate?.full_name}</strong>?{" "}
            This will permanently remove the schedule from their timeline.
          </>
        }
        isDeleting={deleteInterviewMutation.isPending}
        onConfirm={confirmDelete}
        confirmText="Delete Schedule"
      />
    </div>
  );
}
