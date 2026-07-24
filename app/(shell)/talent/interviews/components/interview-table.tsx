import React from "react";
import { Calendar, MapPin, ExternalLink } from "lucide-react";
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

  if (isLoading && interviews.length === 0) {
    return <TableLoading columns={8} rows={5} />;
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
            <TableHead>Candidate</TableHead>
            <TableHead>Position</TableHead>
            <TableHead>Date & Time</TableHead>
            <TableHead>Location/Link</TableHead>
            <TableHead>Interviewers</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {interviews.map((interview, index) => {
            const candidate = interview.application?.candidate;
            const absoluteIndex = (page - 1) * perPage + index + 1;
            return (
              <TableRow key={interview.id} className={isFetching ? "opacity-70 transition-opacity" : "transition-opacity"}>
                <TableCell className="font-mono text-xs text-muted-foreground">{absoluteIndex}</TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-semibold text-sm text-foreground">{candidate?.full_name}</span>
                    <span className="text-xs text-muted-foreground">{candidate?.email}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <span className="text-sm font-medium text-foreground">
                    {interview.application?.job_posting?.title || "—"}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5 text-sm text-foreground font-medium whitespace-nowrap">
                    <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                    {new Date(interview.interview_date).toLocaleString("en-US", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                  </div>
                </TableCell>
                <TableCell>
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
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {interview.interviewers?.map((interviewer: any) => (
                      <Badge key={interviewer.id} variant="secondary" className="text-[10px] py-0 px-2 font-semibold">
                        {interviewer.full_name}
                      </Badge>
                    )) || "—"}
                  </div>
                </TableCell>
                <TableCell>
                  {getStatusBadge(interview.status)}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <ActionButton 
                      actionType="message" 
                      tooltip="Submit Feedback" 
                      onClick={() => onOpenFeedback(interview)}
                      className="text-primary hover:text-primary hover:bg-primary/10"
                    />
                    <ActionButton 
                      actionType="send" 
                      tooltip="Send Telegram Bot Alert" 
                      onClick={() => onSendTelegram(interview)}
                      className="text-amber-600 hover:text-amber-700 hover:bg-amber-500/10"
                    />
                    <ActionButton 
                      actionType="mail" 
                      tooltip="Send Transactional Email" 
                      onClick={() => onSendEmail(interview)}
                      className="text-violet-600 hover:text-violet-700 hover:bg-violet-500/10"
                    />
                    <ActionButton 
                      actionType="edit" 
                      tooltip="Edit / Reschedule" 
                      onClick={() => onEdit(interview)}
                    />
                    <ActionButton 
                      actionType="delete" 
                      tooltip="Delete Appointment" 
                      onClick={() => onDelete(interview)}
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
