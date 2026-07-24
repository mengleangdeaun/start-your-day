"use client";

import React, { useState } from "react";
import { 
  RefreshCcw, 
  Plus, 
  Trash2, 
  Calendar, 
  Lock, 
  Eye, 
  CheckCircle,
  HelpCircle,
  Clock,
  ShieldAlert
} from "lucide-react";
import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { PageHeaderComposed } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DeleteModal } from "@/components/shared/delete-modal";
import { useAuth } from "@/hooks/use-auth";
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
import { InviteDialog } from "./components/invite-dialog";
import { ResponsesDialog } from "./components/responses-dialog";

// Hooks
import {
  useAssessments,
  useActiveEmployeesCompact,
  useBranches,
  useDepartments,
  useQuizzes,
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
    page,
    per_page: perPage,
  });

  const { data: employees = [] } = useActiveEmployeesCompact();
  const { data: branches = [] } = useBranches();
  const { data: departments = [] } = useDepartments();
  const { data: quizzes = [] } = useQuizzes();

  const { data: detailsData, isLoading: isDetailsLoading } = useAssessmentDetails(
    responsesOpen ? selectedAssessmentId : null
  );

  const assessments = assessmentsData?.data || [];
  const pagination = assessmentsData || { current_page: 1, last_page: 1, total: 0 };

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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "in_progress":
        return <Badge className="bg-sky-500/10 text-sky-600 hover:bg-sky-500/20 border-sky-500/20 font-medium">In Progress</Badge>;
      case "completed":
        return <Badge className="bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 border-emerald-500/20 font-medium">Completed</Badge>;
      case "timed_out":
        return <Badge className="bg-rose-500/10 text-rose-600 hover:bg-rose-500/20 border-rose-500/20 font-medium">Timed Out</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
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
          hasActiveFilters={search !== "" || statusFilter !== "ALL" || quizFilter !== "ALL"}
          onClearFilters={handleClearFilters}
          perPage={perPage}
          onPerPageChange={(val) => { setPerPage(val); setPage(1); }}
        >
          <div className="w-[160px]">
            <Select value={statusFilter} onValueChange={(val) => { setStatusFilter(val || "ALL"); setPage(1); }}>
              <SelectTrigger className="h-9 w-full">
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent align="end">
                <SelectItem value="ALL">All Statuses</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="timed_out">Timed Out</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="w-[180px]">
            <Select value={quizFilter} onValueChange={(val) => { setQuizFilter(val || "ALL"); setPage(1); }}>
              <SelectTrigger className="h-9 w-full">
                <SelectValue placeholder="All Quizzes" />
              </SelectTrigger>
              <SelectContent align="end">
                <SelectItem value="ALL">All Quizzes</SelectItem>
                {quizzes.map((q: any) => (
                  <SelectItem key={q.id} value={q.id.toString()}>
                    {q.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </TableFilters>

        {/* LIST TABLE */}
        <div className="border border-border/60 overflow-hidden bg-background">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-muted/30 border-b border-border/50">
                  <th className="px-5 py-3.5 text-xs font-semibold text-muted-foreground">Employee</th>
                  <th className="px-5 py-3.5 text-xs font-semibold text-muted-foreground">Quiz Title</th>
                  <th className="px-5 py-3.5 text-xs font-semibold text-muted-foreground">Score / Grade</th>
                  <th className="px-5 py-3.5 text-xs font-semibold text-muted-foreground">Status</th>
                  <th className="px-5 py-3.5 text-xs font-semibold text-muted-foreground">Date Assigned</th>
                  <th className="px-5 py-3.5 text-xs font-semibold text-muted-foreground">Completed At</th>
                  <th className="px-5 py-3.5 text-xs font-semibold text-muted-foreground text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="text-center py-8 text-sm text-muted-foreground">
                      <RefreshCcw className="h-5 w-5 animate-spin mx-auto mb-2 text-primary" />
                      Loading assessments...
                    </td>
                  </tr>
                ) : assessments.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-8 text-sm text-muted-foreground">
                      No assessment attempts found.
                    </td>
                  </tr>
                ) : (
                  assessments.map((assessment: any) => {
                    const emp = assessment.employee;
                    const quiz = assessment.quiz;
                    
                    const scoreVal = assessment.score;
                    const maxScore = quiz?.points || 10;
                    const percentage = maxScore > 0 ? Math.round(((scoreVal || 0) / maxScore) * 100) : 0;
                    const passingMark = quiz?.passing_percentage || 70;
                    const isPass = percentage >= passingMark;

                    return (
                      <tr key={assessment.id} className="hover:bg-muted/10 transition-colors">
                        <td className="px-5 py-4">
                          <div className="flex flex-col">
                            <span className="font-semibold text-sm text-foreground">{emp?.name || emp?.full_name}</span>
                            <span className="text-[10px] text-muted-foreground">{emp?.employee_id || "EMP"}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span className="text-sm font-medium text-foreground">{quiz?.title || "Quiz"}</span>
                        </td>
                        <td className="px-5 py-4">
                          {assessment.status !== "completed" ? (
                            <span className="text-xs text-muted-foreground">—</span>
                          ) : !canViewResults ? (
                            <div className="flex items-center gap-1 text-xs text-muted-foreground select-none">
                              <Lock className="h-3.5 w-3.5 text-muted-foreground/80" /> Restricted
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm font-bold text-foreground">
                                {scoreVal ?? 0} / {maxScore}
                              </span>
                              <Badge 
                                className={`text-[9px] py-0 px-1 font-bold ${
                                  isPass 
                                    ? "bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 border-emerald-500/20" 
                                    : "bg-rose-500/10 text-rose-600 hover:bg-rose-500/20 border-rose-500/20"
                                }`}
                              >
                                {isPass ? "PASS" : "FAIL"}
                              </Badge>
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          {getStatusBadge(assessment.status)}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                            {assessment.created_at ? new Date(assessment.created_at).toLocaleDateString() : "—"}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                            {assessment.completed_at ? new Date(assessment.completed_at).toLocaleDateString() : "—"}
                          </div>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {assessment.status === "completed" && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-primary hover:bg-primary/10"
                                disabled={!canViewResults}
                                onClick={() => handleOpenResponses(assessment.ulid)}
                                title={canViewResults ? "View Response Sheet" : "Results Locked (Restricted)"}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            )}

                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                              onClick={() => handleDeleteClick(assessment)}
                              title="Delete Record"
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
