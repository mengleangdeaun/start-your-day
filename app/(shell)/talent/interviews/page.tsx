"use client";

import React, { useState } from "react";
import { 
  RefreshCcw, 
  Calendar, 
  MapPin, 
  Users, 
  Mail, 
  Send, 
  Trash2, 
  MessageSquare, 
  FileEdit,
  ExternalLink
} from "lucide-react";
import { toast } from "sonner";
import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { PageHeaderComposed } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { DeleteModal } from "@/components/shared/delete-modal";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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

export default function InterviewsPage() {
  useBreadcrumbs([
    { label: "Home", href: "/" },
    { label: "Talent & Growth" },
    { label: "Interviews" },
  ]);

  // Filters State
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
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

  // ---------------------------------------------------------------------------
  // Mutations
  // ---------------------------------------------------------------------------
  const saveInterviewMutation = useSaveInterview();
  const deleteInterviewMutation = useDeleteInterview();
  const sendTelegramMutation = useSendTelegramNotification();
  const sendEmailMutation = useSendEmailNotification();

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------
  const handleClearFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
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

  const handleSaveFeedback = (payload: any) => {
    // Save feedback requires mutation in candidates which calls saveInterviewFeedbackAction
    // Here we can fetch CandidateFeedback mutation from hooks/use-candidates or do inline
    const feedbackPayload = {
      ...payload,
      job_application_id: selectedInterview.job_application_id,
    };
    // Send feedback POST request
    fetch("/api/hr/interview-feedbacks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(feedbackPayload),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to submit feedback");
        toast.success("Feedback submitted successfully.");
        setFeedbackDialogOpen(false);
        setSelectedInterview(null);
        refetch();
      })
      .catch((err) => toast.error(err.message));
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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "scheduled":
        return <Badge className="bg-sky-500/10 text-sky-600 hover:bg-sky-500/20 border-sky-500/20 font-medium">Scheduled</Badge>;
      case "completed":
        return <Badge className="bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 border-emerald-500/20 font-medium">Completed</Badge>;
      case "cancelled":
        return <Badge className="bg-rose-500/10 text-rose-600 hover:bg-rose-500/20 border-rose-500/20 font-medium">Cancelled</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="flex flex-col gap-0">
      <PageHeaderComposed
        title="Interview Schedules"
        description="View, reschedule, and manage interviews, and notify candidates via Telegram or Email."
        actions={
          <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCcw className={`h-4 w-4 mr-2 ${isFetching ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        }
      />

      <div className="table-container p-4">
        <TableFilters
          search={search}
          onSearchChange={(val) => { setSearch(val); setPage(1); }}
          searchPlaceholder="Search candidate name or email..."
          hasActiveFilters={search !== "" || statusFilter !== "ALL"}
          onClearFilters={handleClearFilters}
          perPage={perPage}
          onPerPageChange={(val) => { setPerPage(val); setPage(1); }}
        >
          <div className="w-[180px]">
            <Select value={statusFilter} onValueChange={(val) => { setStatusFilter(val || "ALL"); setPage(1); }}>
              <SelectTrigger className="h-9 w-full">
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent align="end">
                <SelectItem value="ALL">All Statuses</SelectItem>
                <SelectItem value="scheduled">Scheduled</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </TableFilters>

        {/* LIST TABLE */}
        <div className="border border-border/60 rounded-2xl overflow-hidden bg-background">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-muted/30 border-b border-border/50">
                  <th className="px-5 py-3.5 text-xs font-semibold text-muted-foreground">Candidate</th>
                  <th className="px-5 py-3.5 text-xs font-semibold text-muted-foreground">Position</th>
                  <th className="px-5 py-3.5 text-xs font-semibold text-muted-foreground">Date & Time</th>
                  <th className="px-5 py-3.5 text-xs font-semibold text-muted-foreground">Location/Link</th>
                  <th className="px-5 py-3.5 text-xs font-semibold text-muted-foreground">Interviewers</th>
                  <th className="px-5 py-3.5 text-xs font-semibold text-muted-foreground">Status</th>
                  <th className="px-5 py-3.5 text-xs font-semibold text-muted-foreground text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="text-center py-8 text-sm text-muted-foreground">
                      <RefreshCcw className="h-5 w-5 animate-spin mx-auto mb-2 text-primary" />
                      Loading interviews...
                    </td>
                  </tr>
                ) : interviews.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-8 text-sm text-muted-foreground">
                      No interviews scheduled.
                    </td>
                  </tr>
                ) : (
                  interviews.map((interview: any) => {
                    const candidate = interview.application?.candidate;
                    return (
                      <tr key={interview.id} className="hover:bg-muted/10 transition-colors">
                        <td className="px-5 py-4">
                          <div className="flex flex-col">
                            <span className="font-semibold text-sm text-foreground">{candidate?.full_name}</span>
                            <span className="text-xs text-muted-foreground">{candidate?.email}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span className="text-sm font-medium text-foreground">
                            {interview.application?.job_posting?.title || "—"}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1.5 text-sm text-foreground font-medium">
                            <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                            {new Date(interview.interview_date).toLocaleString("en-US", {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit"
                            })}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          {interview.location_or_link?.startsWith("http") ? (
                            <a 
                              href={interview.location_or_link} 
                              target="_blank" 
                              rel="noreferrer" 
                              className="inline-flex items-center gap-1 text-xs text-primary hover:underline font-semibold"
                            >
                              <MapPin className="h-3.5 w-3.5" /> Meeting Link <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : (
                            <span className="text-xs text-foreground font-medium">
                              {interview.location_or_link || "—"}
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex flex-wrap gap-1">
                            {interview.interviewers?.map((interviewer: any) => (
                              <Badge key={interviewer.id} variant="secondary" className="text-[10px] py-0 px-2 font-semibold">
                                {interviewer.full_name}
                              </Badge>
                            )) || "—"}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          {getStatusBadge(interview.status)}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 text-primary hover:text-primary hover:bg-primary/10"
                              onClick={() => handleOpenFeedback(interview)}
                              title="Submit Feedback"
                            >
                              <MessageSquare className="h-4 w-4" />
                            </Button>
                            
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 text-amber-600 hover:text-amber-700 hover:bg-amber-500/10"
                              onClick={() => openTelegramModal(interview)}
                              title="Send Telegram Bot Alert"
                            >
                              <Send className="h-4 w-4" />
                            </Button>

                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 text-violet-600 hover:text-violet-700 hover:bg-violet-500/10"
                              onClick={() => openEmailModal(interview)}
                              title="Send Transactional Email"
                            >
                              <Mail className="h-4 w-4" />
                            </Button>

                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 text-foreground hover:bg-muted"
                              onClick={() => handleEditInterview(interview)}
                              title="Edit / Reschedule"
                            >
                              <FileEdit className="h-4 w-4" />
                            </Button>

                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                              onClick={() => handleDeleteClick(interview)}
                              title="Delete Appointment"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}
          {pagination.last_page > 1 && (
            <div className="flex items-center justify-between border-t border-border/40 px-5 py-4 shrink-0 bg-muted/10">
              <span className="text-xs text-muted-foreground">
                Showing page <strong className="text-foreground">{pagination.current_page}</strong> of <strong className="text-foreground">{pagination.last_page}</strong> ({pagination.total || 0} interviews total)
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
        isSaving={false}
      />

      {/* Telegram Modal */}
      <Dialog open={telegramOpen} onOpenChange={setTelegramOpen}>
        <DialogContent className="sm:max-w-md flex flex-col p-0 overflow-hidden">
          <DialogHeader className="px-6 py-5 border-b border-border/50 shrink-0 bg-muted/10">
            <DialogTitle>Send Telegram Alert</DialogTitle>
          </DialogHeader>
          <div className="px-6 py-4 space-y-4">
            <p className="text-xs text-muted-foreground">
              Candidate: <strong className="text-foreground">{selectedInterview?.application?.candidate?.full_name}</strong>
            </p>
            <div className="space-y-1.5">
              <Label htmlFor="telegram-message">Message text</Label>
              <Textarea
                id="telegram-message"
                value={telegramMessage}
                onChange={(e) => setTelegramMessage(e.target.value)}
                className="min-h-[160px] text-xs font-mono"
              />
            </div>
          </div>
          <DialogFooter className="px-6 py-4 border-t border-border/50 shrink-0 gap-2 bg-background">
            <Button variant="outline" onClick={() => setTelegramOpen(false)} disabled={sendTelegramMutation.isPending}>
              Cancel
            </Button>
            <Button onClick={submitTelegram} disabled={sendTelegramMutation.isPending || !telegramMessage}>
              {sendTelegramMutation.isPending && <RefreshCcw className="h-4 w-4 mr-2 animate-spin" />}
              Send Telegram Alert
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Email Modal */}
      <Dialog open={emailOpen} onOpenChange={setEmailOpen}>
        <DialogContent className="sm:max-w-md flex flex-col p-0 overflow-hidden">
          <DialogHeader className="px-6 py-5 border-b border-border/50 shrink-0 bg-muted/10">
            <DialogTitle>Send Email Notification</DialogTitle>
          </DialogHeader>
          <div className="px-6 py-4 space-y-4">
            <p className="text-xs text-muted-foreground">
              Candidate: <strong className="text-foreground">{selectedInterview?.application?.candidate?.full_name}</strong>
            </p>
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
                className="min-h-[180px] text-xs"
              />
            </div>
          </div>
          <DialogFooter className="px-6 py-4 border-t border-border/50 shrink-0 gap-2 bg-background">
            <Button variant="outline" onClick={() => setEmailOpen(false)} disabled={sendEmailMutation.isPending}>
              Cancel
            </Button>
            <Button onClick={submitEmail} disabled={sendEmailMutation.isPending || !emailSubject || !emailMessage}>
              {sendEmailMutation.isPending && <RefreshCcw className="h-4 w-4 mr-2 animate-spin" />}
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
            <strong className="text-foreground">"{selectedInterview?.application?.candidate?.full_name}"</strong>?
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
