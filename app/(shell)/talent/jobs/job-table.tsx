import React from "react";
import { format, parseISO } from "date-fns";
import { Briefcase, Check, ChevronDown } from "lucide-react";
import { Badge, badgeVariants } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  stickyActionsClass,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { ActionButton } from "@/components/shared/action-button";
import { TableLoading } from "@/components/shared/table-loading";
import { TableEmpty } from "@/components/shared/table-empty";
import { toast } from "sonner";
import { crmDay, isPastDay } from "@/lib/today";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";

/** `variant` is the Badge variant. */
export const jobStatuses: Record<
  string,
  { label: string; variant: "secondary" | "success" | "destructive" }
> = {
  draft: { label: "Draft", variant: "secondary" },
  published: { label: "Published", variant: "success" },
  closed: { label: "Closed", variant: "destructive" },
};

function formatSalary(min?: string | number, max?: string | number) {
  if (!min) return "Negotiable";
  const from = `$${Number(min).toLocaleString()}`;
  return max ? `${from} – $${Number(max).toLocaleString()}` : `${from}+`;
}

interface JobTableProps {
  postings: any[];
  isLoading: boolean;
  isFetching?: boolean;
  page: number;
  perPage: number;
  onEdit: (job: any) => void;
  onDelete: (job: any) => void;
  onStatusChange: (ulid: string, status: string) => void;
  isStatusChanging: boolean;
}

export function JobTable({
  postings,
  isLoading,
  isFetching,
  page,
  perPage,
  onEdit,
  onDelete,
  onStatusChange,
  isStatusChanging,
}: JobTableProps) {
  const { hasPermission } = useAuth();
  const canManage = hasPermission("manage_job_postings");

  const getJobLink = (slug: string) => {
    if (typeof window === "undefined") return "";
    const origin = window.location.origin;
    return `${origin}/careers/${slug}`;
  };

  const handleCopyLink = (job: any) => {
    const url = getJobLink(job.slug);
    if (!url) return;
    navigator.clipboard
      .writeText(url)
      .then(() => {
        toast.success("Job link copied to clipboard!");
      })
      .catch(() => {
        toast.error("Failed to copy link.");
      });
  };

  const formatEmploymentType = (type: string) => {
    if (!type) return "—";
    return type.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());
  };

  if (isLoading && postings.length === 0) {
    return <TableLoading columns={10} rows={5} />;
  }

  if (postings.length === 0) {
    return (
      <TableEmpty
        icon={Briefcase}
        title="No job postings found"
        description="No job vacancies matching your filter criteria."
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-12">#</TableHead>
          <TableHead>Job title</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>Branch & department</TableHead>
          <TableHead>Type & salary</TableHead>
          <TableHead>Quiz</TableHead>
          <TableHead className="text-right">Applicants</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Priority</TableHead>
          <TableHead className={cn("text-right", stickyActionsClass)}>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {postings.map((job: any, index: number) => {
          const statusKey = job.status || "draft";
          const status = jobStatuses[statusKey] ?? { label: statusKey, variant: "secondary" };

          return (
            <TableRow
              key={job.id || job.ulid}
              className={cn("tabular-nums", isFetching && "opacity-70")}
            >
              <TableCell className="text-muted-foreground">
                {(page - 1) * perPage + index + 1}
              </TableCell>
              <TableCell className="max-w-64">
                <div className="truncate font-medium" title={job.title}>
                  {job.title}
                </div>
                {job.slug && (
                  <div className="truncate text-xs text-muted-foreground" title={job.slug}>
                    {job.slug}
                  </div>
                )}
              </TableCell>
              <TableCell>{job.category?.name || job.job_category_id || "—"}</TableCell>
              <TableCell>
                <div>{job.branch?.name || "All branches"}</div>
                {job.department?.name && (
                  <div className="text-xs text-muted-foreground">{job.department.name}</div>
                )}
              </TableCell>
              <TableCell>
                <div>{formatEmploymentType(job.employment_type)}</div>
                <div className="text-xs text-muted-foreground">
                  {formatSalary(job.salary_min, job.salary_max)}
                </div>
              </TableCell>
              <TableCell className="max-w-44 truncate" title={job.quiz?.title}>
                {job.quiz?.title || "—"}
              </TableCell>
              <TableCell className="text-right">{job.applications_count ?? 0}</TableCell>
              <TableCell>
                {canManage ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      disabled={isStatusChanging}
                      aria-label={`Status: ${status.label}. Change status`}
                      className={cn(
                        badgeVariants({ variant: status.variant }),
                        "cursor-pointer disabled:opacity-50"
                      )}
                    >
                      {status.label}
                      <ChevronDown />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                      {Object.entries(jobStatuses).map(([value, { label }]) => (
                        <DropdownMenuItem
                          key={value}
                          onClick={() => onStatusChange(job.ulid, value)}
                        >
                          <Check className={cn(value !== statusKey && "invisible")} />
                          {label}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Badge variant={status.variant}>{status.label}</Badge>
                )}
                {/* The careers page hides it after its expiry date, whatever the status is */}
                {statusKey !== "closed" && isPastDay(job.expiry_date) && (
                  <div className="mt-1">
                    <Badge variant="warning">
                      Expired {format(parseISO(crmDay(job.expiry_date)), "MMM d, yyyy")}
                    </Badge>
                  </div>
                )}
              </TableCell>
              <TableCell>
                {job.priority === 2 ? (
                  <Badge variant="destructive">High</Badge>
                ) : job.priority === 1 ? (
                  <Badge variant="warning">Urgent</Badge>
                ) : (
                  <span className="text-muted-foreground">Normal</span>
                )}
              </TableCell>
              <TableCell className={stickyActionsClass}>
                <div className="flex items-center justify-end gap-1">
                  {statusKey === "published" && job.slug && (
                    <ActionButton
                      actionType="link"
                      tooltip="Copy Job Link"
                      onClick={() => handleCopyLink(job)}
                    />
                  )}
                  {canManage && (
                    <>
                      <ActionButton
                        actionType="edit"
                        tooltip="Edit Job Posting"
                        onClick={() => onEdit(job)}
                      />
                      <ActionButton
                        actionType="delete"
                        tooltip="Delete Job Posting"
                        onClick={() => onDelete(job)}
                      />
                    </>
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
