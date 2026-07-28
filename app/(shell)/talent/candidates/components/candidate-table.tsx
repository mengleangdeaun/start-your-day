import React from "react";
import { Users, FileText, ClipboardCheck, MessageSquare } from "lucide-react";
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
import { Application, statusConfig } from "../types";
import { cn } from "@/lib/utils";

interface CandidateTableProps {
  candidates: Application[];
  isLoading: boolean;
  isFetching?: boolean;
  page?: number;
  perPage?: number;
  onViewProfile: (app: Application) => void;
  onViewQuiz: (app: Application) => void;
  onOpenFeedback: (app: Application) => void;
  onDelete: (app: Application) => void;
}

export function CandidateTable({
  candidates,
  isLoading,
  isFetching,
  page = 1,
  perPage = 10,
  onViewProfile,
  onViewQuiz,
  onOpenFeedback,
  onDelete,
}: CandidateTableProps) {
  
  const getStatusBadge = (status: string) => {
    const config = statusConfig[status] || { label: status, className: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300" };
    return (
      <span className={cn("inline-flex items-center px-2 py-0.5 text-xs font-semibold", config.className)}>
        {config.label}
      </span>
    );
  };

  if (isLoading && candidates.length === 0) {
    return <TableLoading columns={9} rows={5} />;
  }

  if (candidates.length === 0) {
    return (
      <TableEmpty 
        icon={Users}
        title="No candidates found"
        description="We couldn't find any job applications matching your current search or filter criteria."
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
          <div className="absolute inset-x-0 -top-[1px] z-50 h-[2px] overflow-hidden bg-primary/10">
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
            <TableHead>Candidate</TableHead>
            <TableHead>Job Posting</TableHead>
            <TableHead>Exp (Yrs)</TableHead>
            <TableHead>Salary (Cur / Exp)</TableHead>
            <TableHead className="text-center">Quiz Score</TableHead>
            <TableHead>Applied Date</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {candidates.map((app, index) => {
            const absoluteIndex = (page - 1) * perPage + index + 1;
            const appliedDate = app.created_at
              ? new Date(app.created_at).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })
              : "—";

            const exp = app.candidate?.years_experience ?? (app as any).years_experience;
            const curSalary = app.candidate?.current_salary ?? (app as any).current_salary;
            const expSalary = app.candidate?.expected_salary ?? (app as any).expected_salary;

            const expDisplay = exp !== undefined && exp !== null && exp !== "" ? `${exp} Yrs` : "—";
            const curDisplay = curSalary !== undefined && curSalary !== null && curSalary !== "" ? `$${Number(curSalary).toLocaleString()}` : "—";
            const expSalaryDisplay = expSalary !== undefined && expSalary !== null && expSalary !== "" ? `$${Number(expSalary).toLocaleString()}` : "—";
            const salaryDisplay = (curDisplay === "—" && expSalaryDisplay === "—") ? "—" : `${curDisplay} / ${expSalaryDisplay}`;

            return (
              <TableRow key={app.id} className={isFetching ? "opacity-70 transition-opacity" : "transition-opacity"}>
                <TableCell className="font-mono text-xs text-muted-foreground">{absoluteIndex}</TableCell>
                <TableCell>
                  <div className="font-semibold text-foreground">{app.candidate?.full_name}</div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">
                    {app.candidate?.email} | {app.candidate?.phone}
                  </div>
                </TableCell>
                <TableCell className="max-w-[200px] truncate" title={app.job_posting?.title}>
                  {app.job_posting?.title || "N/A"}
                </TableCell>
                <TableCell className="font-mono text-xs">
                  {expDisplay}
                </TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">
                  {salaryDisplay}
                </TableCell>
                <TableCell className="text-center font-mono text-xs">
                  {app.status === 'test_in_progress' ? (
                    <span className="text-muted-foreground italic">Testing...</span>
                  ) : app.status === 'applied' ? (
                    <span className="text-muted-foreground/40">—</span>
                  ) : (
                    <span className="font-bold text-foreground">Completed</span>
                  )}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                  {appliedDate}
                </TableCell>
                <TableCell>{getStatusBadge(app.status)}</TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <ActionButton 
                      actionType="view" 
                      tooltip="Candidate Profile" 
                      onClick={() => onViewProfile(app)} 
                      className="text-primary hover:text-primary hover:bg-primary/10"
                    />
                    {app.status !== 'applied' && (
                      <ActionButton 
                        actionType="info" 
                        tooltip="Quiz Results" 
                        onClick={() => onViewQuiz(app)} 
                        className="text-purple-600 hover:text-purple-700 hover:bg-purple-500/10"
                      />
                    )}
                    <ActionButton 
                      actionType="edit" 
                      tooltip="Add Interview Feedback" 
                      onClick={() => onOpenFeedback(app)} 
                      className="text-amber-600 hover:text-amber-700 hover:bg-amber-500/10"
                    />
                    <ActionButton 
                      actionType="delete" 
                      tooltip="Delete Application" 
                      onClick={() => onDelete(app)} 
                    />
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