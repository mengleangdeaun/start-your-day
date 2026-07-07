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
import { Application } from "../types";

interface CandidateTableProps {
  candidates: Application[];
  isLoading: boolean;
  isFetching?: boolean;
  onViewProfile: (app: Application) => void;
  onViewQuiz: (app: Application) => void;
  onOpenFeedback: (app: Application) => void;
  onDelete: (app: Application) => void;
}

export function CandidateTable({
  candidates,
  isLoading,
  isFetching,
  onViewProfile,
  onViewQuiz,
  onOpenFeedback,
  onDelete,
}: CandidateTableProps) {
  
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "hired":
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-green-500/10 text-green-600 border border-green-500/25">Hired</span>;
      case "shortlisted":
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-pink-500/10 text-pink-600 border border-pink-500/25">Shortlisted</span>;
      case "rejected":
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-destructive/10 text-destructive border border-destructive/25">Rejected</span>;
      case "interviewing":
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-600 border border-amber-500/25">Interviewing</span>;
      case "test_in_progress":
      case "test_completed":
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-purple-500/10 text-purple-600 border border-purple-500/25">Quiz Active</span>;
      case "applied":
      default:
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-blue-500/10 text-blue-600 border border-blue-500/25">Applied</span>;
    }
  };

  if (isLoading && candidates.length === 0) {
    return <TableLoading columns={6} rows={5} />;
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
            <TableHead>Candidate</TableHead>
            <TableHead>Job Posting</TableHead>
            <TableHead>Exp (Yrs)</TableHead>
            <TableHead>Salary (Cur / Exp)</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {candidates.map((app) => (
            <TableRow key={app.id} className={isFetching ? "opacity-70 transition-opacity" : "transition-opacity"}>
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
                {app.candidate?.years_experience ?? "-"}
              </TableCell>
              <TableCell className="font-mono text-xs text-muted-foreground">
                {app.candidate?.current_salary ? `$${Number(app.candidate.current_salary).toLocaleString()}` : "-"} / 
                {app.candidate?.expected_salary ? ` $${Number(app.candidate.expected_salary).toLocaleString()}` : " -"}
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
          ))}
        </TableBody>
      </Table>
    </div>
  );
}