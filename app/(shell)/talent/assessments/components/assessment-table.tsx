import { Lock, BookOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ActionButton } from "@/components/shared/action-button";
import { TableLoading } from "@/components/shared/table-loading";
import { TableEmpty } from "@/components/shared/table-empty";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  stickyActionsClass,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

/** `variant` is the Badge variant. */
export const assessmentStatuses: Record<
  string,
  { label: string; variant: "info" | "warning" | "success" | "destructive" }
> = {
  in_progress: { label: "In progress", variant: "info" },
  pending_review: { label: "Needs grading", variant: "warning" },
  completed: { label: "Completed", variant: "success" },
  timed_out: { label: "Timed out", variant: "destructive" },
};

/** The CRM decides the result, against the quiz as it was when the employee took it. */
export function PassBadge({ passed }: { passed?: boolean | null }) {
  if (passed == null) return null;
  return <Badge variant={passed ? "success" : "destructive"}>{passed ? "Passed" : "Failed"}</Badge>;
}

interface AssessmentTableProps {
  assessments: any[];
  isLoading: boolean;
  isFetching?: boolean;
  canViewResults: boolean;
  canGrade: boolean;
  canManage: boolean;
  page: number;
  perPage: number;
  onOpenResponses: (id: string | number) => void;
  onDelete: (assessment: any) => void;
}

export function DateTime({ value }: { value?: string | null }) {
  if (!value) return <span className="text-muted-foreground">—</span>;
  const date = new Date(value);
  return (
    <>
      <div>
        {date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
      </div>
      <div className="text-xs text-muted-foreground">
        {date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
      </div>
    </>
  );
}

export function AssessmentTable({
  assessments,
  isLoading,
  isFetching,
  canViewResults,
  canGrade,
  canManage,
  page,
  perPage,
  onOpenResponses,
  onDelete,
}: AssessmentTableProps) {
  if (isLoading && assessments.length === 0) {
    return <TableLoading columns={8} rows={5} />;
  }

  if (assessments.length === 0) {
    return (
      <TableEmpty
        icon={BookOpen}
        title="No assessments found"
        description="No assigned quizzes match your filters."
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-12">#</TableHead>
          <TableHead>Employee</TableHead>
          <TableHead>Quiz</TableHead>
          <TableHead>Score</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Assigned</TableHead>
          <TableHead>Completed</TableHead>
          <TableHead className={cn("text-right", stickyActionsClass)}>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {assessments.map((assessment, index) => {
          const { employee, quiz } = assessment;
          const quizTitle = assessment.snapshot_title || quiz?.title || "—";
          const status = assessmentStatuses[assessment.status] ?? {
            label: assessment.status,
            variant: "info",
          };
          const isSubmitted = assessment.status !== "in_progress";
          const needsGrading = canGrade && assessment.status === "pending_review";

          return (
            <TableRow
              key={assessment.id}
              className={cn("tabular-nums", isFetching && "opacity-70")}
            >
              <TableCell className="text-muted-foreground">
                {(page - 1) * perPage + index + 1}
              </TableCell>
              <TableCell>
                <div className="font-medium">{employee?.name || employee?.full_name || "—"}</div>
                {employee?.employee_id && (
                  <div className="text-xs text-muted-foreground">{employee.employee_id}</div>
                )}
              </TableCell>
              <TableCell className="max-w-64">
                <div className="truncate" title={quizTitle}>
                  {quizTitle}
                </div>
                {assessment.assessment_type?.name && (
                  <div className="truncate text-xs text-muted-foreground">
                    {assessment.assessment_type.name}
                  </div>
                )}
              </TableCell>
              <TableCell>
                {!isSubmitted || assessment.score == null ? (
                  <span className="text-muted-foreground">—</span>
                ) : !canViewResults ? (
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <Lock className="size-3.5" />
                    Restricted
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    {assessment.score} / {assessment.max_score ?? quiz?.points ?? 0}
                    <PassBadge passed={assessment.is_passed} />
                  </span>
                )}
              </TableCell>
              <TableCell>
                <Badge variant={status.variant}>{status.label}</Badge>
              </TableCell>
              <TableCell>
                <DateTime value={assessment.created_at} />
              </TableCell>
              <TableCell>
                <DateTime value={assessment.completed_at} />
              </TableCell>
              <TableCell className={stickyActionsClass}>
                <div className="flex items-center justify-end gap-1">
                  {isSubmitted && (
                    <ActionButton
                      actionType={needsGrading ? "edit" : "view"}
                      tooltip={
                        !canViewResults
                          ? "You cannot view results"
                          : needsGrading
                            ? "Grade answers"
                            : "View answers"
                      }
                      onClick={() => onOpenResponses(assessment.ulid)}
                      disabled={!canViewResults}
                    />
                  )}
                  {canManage && (
                    <ActionButton
                      actionType="delete"
                      tooltip="Delete assessment"
                      onClick={() => onDelete(assessment)}
                    />
                  )}
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
