import React from "react";
import { Users } from "lucide-react";
import { ActionButton } from "@/components/shared/action-button";
import { TableLoading } from "@/components/shared/table-loading";
import { TableEmpty } from "@/components/shared/table-empty";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  stickyActionsClass,
} from "@/components/ui/table";
import { Application, statusConfig } from "../types";
import { useAuth } from "@/hooks/use-auth";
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

const isBlank = (value: unknown) => value === undefined || value === null || value === "";
const formatMoney = (value: unknown) => `$${Number(value).toLocaleString()}`;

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
  const { hasPermission } = useAuth();

  if (isLoading && candidates.length === 0) {
    return <TableLoading columns={7} rows={5} />;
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
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-12">#</TableHead>
          <TableHead>Candidate</TableHead>
          <TableHead>Job posting</TableHead>
          <TableHead>Experience</TableHead>
          <TableHead>Salary</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className={cn("text-right", stickyActionsClass)}>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {candidates.map((app, index) => {
          const experience = app.candidate?.years_experience ?? (app as any).years_experience;
          const currentSalary = app.candidate?.current_salary ?? (app as any).current_salary;
          const expectedSalary = app.candidate?.expected_salary ?? (app as any).expected_salary;
          const status = statusConfig[app.status];

          return (
            <TableRow key={app.id} className={cn("tabular-nums", isFetching && "opacity-70")}>
              <TableCell className="text-muted-foreground">
                {(page - 1) * perPage + index + 1}
              </TableCell>
              <TableCell className="max-w-72">
                <div className="truncate font-medium">{app.candidate?.full_name}</div>
                <div className="truncate text-xs text-muted-foreground">
                  {[app.candidate?.email, app.candidate?.phone].filter(Boolean).join(" · ")}
                </div>
              </TableCell>
              <TableCell className="max-w-60" title={app.job_posting?.title}>
                <div className="truncate">{app.job_posting?.title || "—"}</div>
                {app.created_at && (
                  <div className="text-xs text-muted-foreground">
                    Applied{" "}
                    {new Date(app.created_at).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </div>
                )}
              </TableCell>
              <TableCell>{isBlank(experience) ? "—" : `${experience} ${Number(experience) === 1 ? "yr" : "yrs"}`}</TableCell>
              <TableCell>
                <div>{isBlank(expectedSalary) ? "—" : `Expects ${formatMoney(expectedSalary)}`}</div>
                {!isBlank(currentSalary) && (
                  <div className="text-xs text-muted-foreground">Now {formatMoney(currentSalary)}</div>
                )}
              </TableCell>
              <TableCell>
                <Badge variant={status?.variant ?? "secondary"}>{status?.label ?? app.status}</Badge>
              </TableCell>
              <TableCell className={stickyActionsClass}>
                <div className="flex items-center justify-end gap-1">
                  <ActionButton
                    actionType="view"
                    tooltip="Candidate Profile"
                    onClick={() => onViewProfile(app)}
                  />
                  {app.status !== "applied" && (
                    <ActionButton
                      actionType="info"
                      tooltip="Quiz Results"
                      onClick={() => onViewQuiz(app)}
                    />
                  )}
                  {hasPermission("manage_interviews") && (
                    <ActionButton
                      actionType="message"
                      tooltip="Add Interview Feedback"
                      onClick={() => onOpenFeedback(app)}
                    />
                  )}
                  {hasPermission("manage_candidates") && (
                    <ActionButton
                      actionType="delete"
                      tooltip="Delete Application"
                      onClick={() => onDelete(app)}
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
