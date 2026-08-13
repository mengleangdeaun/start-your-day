import { Lock, Eye, BookOpen } from "lucide-react";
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
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

interface AssessmentTableProps {
  assessments: any[];
  isLoading: boolean;
  isFetching?: boolean;
  canViewResults: boolean;
  canManage?: boolean;
  page?: number;
  perPage?: number;
  onOpenResponses: (id: string | number) => void;
  onDelete: (assessment: any) => void;
}

export function AssessmentTable({
  assessments,
  isLoading,
  isFetching,
  canViewResults,
  canManage = false,
  page = 1,
  perPage = 10,
  onOpenResponses,
  onDelete,
}: AssessmentTableProps) {

  const formatDateTime = (dateStr?: string) => {
    if (!dateStr) return { date: "—", time: "" };
    const dateObj = new Date(dateStr);
    const date = dateObj.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
    const time = dateObj.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
    return { date, time };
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

  if (isLoading && assessments.length === 0) {
    return <TableLoading columns={9} rows={5} />;
  }

  if (assessments.length === 0) {
    return (
      <TableEmpty 
        icon={BookOpen}
        title="No assessment attempts found"
        description="There are currently no assigned quiz sessions matching your filter criteria."
      />
    );
  }

  return (
    <div className="relative mt-4">
      {isFetching && !isLoading && (
        <>
          <style>{`
            @keyframes running-light {
              0% { transform: translateX(-100%); }
              100% { transform: translateX(300%); }
            }
          `}</style>
          <div className="absolute inset-x-0 -top-[1px] z-50 h-[2px] overflow-hidden bg-primary/10 rounded-t-lg">
            <div 
              className="h-full w-1/3 bg-primary" 
              style={{ animation: "running-light 1.2s infinite ease-in-out" }} 
            />
          </div>
        </>
      )}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">#</TableHead>
            <TableHead>Employee</TableHead>
            <TableHead>Quiz Title</TableHead>
            <TableHead>Assessment Type</TableHead>
            <TableHead>Score / Grade</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Date Assigned</TableHead>
            <TableHead>Completed At</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {assessments.map((assessment, index) => {
            const emp = assessment.employee;
            const quiz = assessment.quiz;
            const absoluteIndex = (page - 1) * perPage + index + 1;
            
            const scoreVal = assessment.score;
            const maxScore = quiz?.points || 10;
            const percentage = maxScore > 0 ? Math.round(((scoreVal || 0) / maxScore) * 100) : 0;
            const passingMark = quiz?.passing_percentage || 70;
            const isPass = percentage >= passingMark;

            return (
              <TableRow key={assessment.id} className={isFetching ? "opacity-70 transition-opacity" : "transition-opacity"}>
                <TableCell className="font-mono text-xs text-muted-foreground">{absoluteIndex}</TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-semibold text-sm text-foreground">{emp?.name || emp?.full_name}</span>
                    <span className="text-[10px] text-muted-foreground">{emp?.employee_id || "EMP"}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <span className="text-sm font-medium text-foreground">{quiz?.title || "Quiz"}</span>
                </TableCell>
                <TableCell>
                  <span className="text-xs text-foreground/80 font-medium">
                    {assessment.assessment_type?.name || "—"}
                  </span>
                </TableCell>
                <TableCell>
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
                </TableCell>
                <TableCell>
                  {getStatusBadge(assessment.status)}
                </TableCell>
                <TableCell>
                  {assessment.created_at ? (
                    <div className="flex flex-col gap-0.5">
                      <span className="text-xs text-foreground font-medium">
                        {formatDateTime(assessment.created_at).date}
                      </span>
                      <span className="text-[10px] text-muted-foreground font-mono">
                        {formatDateTime(assessment.created_at).time}
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                  )}
                </TableCell>
                <TableCell>
                  {assessment.completed_at ? (
                    <div className="flex flex-col gap-0.5">
                      <span className="text-xs text-foreground font-medium">
                        {formatDateTime(assessment.completed_at).date}
                      </span>
                      <span className="text-[10px] text-muted-foreground font-mono">
                        {formatDateTime(assessment.completed_at).time}
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    {assessment.status === "completed" && (
                      <ActionButton 
                        actionType="view" 
                        tooltip={canViewResults ? "View Response Sheet" : "Results Locked (Restricted)"}
                        onClick={() => onOpenResponses(assessment.ulid)}
                        disabled={!canViewResults}
                        className="text-primary hover:text-primary hover:bg-primary/10"
                      />
                    )}
                    {canManage && (
                      <ActionButton 
                        actionType="delete" 
                        tooltip="Delete Record" 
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
    </div>
  );
}
