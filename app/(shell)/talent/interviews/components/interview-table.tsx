import React from "react";
import { Calendar, ExternalLink } from "lucide-react";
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
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { interviewStatusConfig } from "../../candidates/types";

interface InterviewTableProps {
  interviews: any[];
  isLoading: boolean;
  isFetching?: boolean;
  page?: number;
  perPage?: number;
  onOpenFeedback: (interview: any) => void;
  onSendTelegram: (interview: any) => void;
  onSendEmail: (interview: any) => void;
  onEdit: (interview: any) => void;
  onDelete: (interview: any) => void;
}

export function InterviewTable({
  interviews,
  isLoading,
  isFetching,
  page = 1,
  perPage = 10,
  onOpenFeedback,
  onSendTelegram,
  onSendEmail,
  onEdit,
  onDelete,
}: InterviewTableProps) {
  const canManage = useAuth().hasPermission("manage_interviews");

  if (isLoading && interviews.length === 0) {
    return <TableLoading columns={7} rows={5} />;
  }

  if (interviews.length === 0) {
    return (
      <TableEmpty
        icon={Calendar}
        title="No interviews scheduled"
        description="There are currently no interview sessions listed matching your filter criteria."
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-12">#</TableHead>
          <TableHead>Candidate</TableHead>
          <TableHead>Position</TableHead>
          <TableHead>Date & location</TableHead>
          <TableHead>Interviewers</TableHead>
          <TableHead>Status</TableHead>
          {canManage && (
            <TableHead className={cn("text-right", stickyActionsClass)}>Actions</TableHead>
          )}
        </TableRow>
      </TableHeader>
      <TableBody>
        {interviews.map((interview, index) => {
          const candidate = interview.application?.candidate;
          const status = interviewStatusConfig[interview.status];
          const interviewers = interview.interviewers?.map((i: any) => i.full_name).join(", ");

          return (
            <TableRow key={interview.id} className={cn("tabular-nums", isFetching && "opacity-70")}>
              <TableCell className="text-muted-foreground">
                {(page - 1) * perPage + index + 1}
              </TableCell>
              <TableCell className="max-w-64">
                <div className="truncate font-medium">{candidate?.full_name}</div>
                <div className="truncate text-xs text-muted-foreground">{candidate?.email}</div>
              </TableCell>
              <TableCell
                className="max-w-44 truncate"
                title={interview.application?.job_posting?.title}
              >
                {interview.application?.job_posting?.title || "—"}
              </TableCell>
              <TableCell className="max-w-56">
                {new Date(interview.interview_date).toLocaleString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                })}
                <div
                  className="truncate text-xs text-muted-foreground"
                  title={interview.location_or_link}
                >
                  {interview.location_or_link?.startsWith("http") ? (
                    <a
                      href={interview.location_or_link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-primary underline-offset-4 hover:underline"
                    >
                      Meeting link <ExternalLink aria-hidden className="size-3.5" />
                    </a>
                  ) : (
                    interview.location_or_link
                  )}
                </div>
              </TableCell>
              <TableCell className="max-w-40 truncate" title={interviewers}>
                {interviewers || "—"}
              </TableCell>
              <TableCell>
                <Badge variant={status?.variant ?? "secondary"}>
                  {status?.label ?? interview.status}
                </Badge>
              </TableCell>
              {canManage && (
                <TableCell className={stickyActionsClass}>
                  <div className="flex items-center justify-end gap-1">
                    <ActionButton
                      actionType="message"
                      tooltip="Submit Feedback"
                      onClick={() => onOpenFeedback(interview)}
                    />
                    <ActionButton
                      actionType="send"
                      tooltip="Send Telegram Message"
                      onClick={() => onSendTelegram(interview)}
                    />
                    <ActionButton
                      actionType="mail"
                      tooltip="Send Email"
                      onClick={() => onSendEmail(interview)}
                    />
                    <ActionButton
                      actionType="edit"
                      tooltip="Edit / Reschedule"
                      onClick={() => onEdit(interview)}
                    />
                    <ActionButton
                      actionType="delete"
                      tooltip="Delete Interview"
                      onClick={() => onDelete(interview)}
                    />
                  </div>
                </TableCell>
              )}
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
