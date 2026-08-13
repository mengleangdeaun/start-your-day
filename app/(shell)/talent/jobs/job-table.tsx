import React from "react";
import { ChevronDown, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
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
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";

interface JobTableProps {
  postings: any[];
  isLoading: boolean;
  isFetching?: boolean;
  onEdit: (job: any) => void;
  onDelete: (job: any) => void;
  onStatusChange: (ulid: string, status: string) => void;
  isStatusChanging: boolean;
}

export function JobTable({
  postings,
  isLoading,
  isFetching,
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
    return <TableLoading columns={9} rows={5} />;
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
    <div className="relative mt-4">
      {/* Running Light for background fetching indication */}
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
            <TableHead>Job Title</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Branch & Dept</TableHead>
            <TableHead>Type & Salary</TableHead>
            <TableHead>Quiz Assessment</TableHead>
            <TableHead className="w-24">Applicants</TableHead>
            <TableHead className="w-24">Status</TableHead>
            <TableHead className="w-24">Priority</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {postings.map((job: any, index: number) => {
            const val = job.status || "draft";
            return (
              <TableRow
                key={job.id || job.ulid}
                className={isFetching ? "opacity-70 transition-opacity" : "transition-opacity"}
              >
                <TableCell className="font-mono text-muted-foreground text-xs">{index + 1}</TableCell>
                <TableCell>
                  <div className="flex flex-col">
                    <span className="font-semibold text-foreground">{job.title}</span>
                    {job.slug && <span className="text-[10px] text-muted-foreground">Slug: {job.slug}</span>}
                  </div>
                </TableCell>
                <TableCell>{job.category?.name || job.job_category_id || "—"}</TableCell>
                <TableCell>
                  <div className="flex flex-col text-xs">
                    <span className="font-medium text-foreground">{job.branch?.name || "--"}</span>
                    {job.department?.name && (
                      <span className="text-[11px] text-muted-foreground">{job.department.name}</span>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col text-xs">
                    <span className="font-medium text-foreground">{formatEmploymentType(job.employment_type)}</span>
                    <span className="text-[11px] text-muted-foreground font-mono">
                      {job.salary_min && job.salary_max
                        ? `$${Number(job.salary_min).toLocaleString()} - $${Number(job.salary_max).toLocaleString()}`
                        : job.salary_min
                        ? `$${Number(job.salary_min).toLocaleString()}+`
                        : "Negotiable"}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  {job.quiz?.title ? (
                    <Badge variant="outline" className="font-medium">
                      {job.quiz.title}
                    </Badge>
                  ) : (
                    <span className="text-muted-foreground text-xs">—</span>
                  )}
                </TableCell>
                <TableCell className="font-semibold text-foreground text-xs">
                  {job.applications_count ?? 0}
                </TableCell>
                <TableCell>
                  {canManage ? (
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        disabled={isStatusChanging}
                        className={cn(
                          "inline-flex items-center justify-center border px-2 py-0.5 text-[12px] font-bold uppercase tracking-wider transition-all duration-200 outline-none cursor-pointer gap-1",
                          val === "published" && "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20",
                          val === "closed" && "bg-destructive/10 border-destructive/30 text-destructive hover:bg-destructive/20",
                          val === "draft" && "bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20"
                        )}
                      >
                        {val === "published" ? "Active" : val}
                        <ChevronDown className="h-3 w-3 opacity-70" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="w-32 z-50">
                        <DropdownMenuItem
                          onClick={() => onStatusChange(job.ulid, "draft")}
                          className="flex items-center gap-2 cursor-pointer text-xs font-semibold py-1.5 text-amber-600"
                        >
                          <span className="w-2 h-2 rounded-full bg-amber-500" />
                          Draft
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => onStatusChange(job.ulid, "published")}
                          className="flex items-center gap-2 cursor-pointer text-xs font-semibold py-1.5 text-emerald-600"
                        >
                          <span className="w-2 h-2 rounded-full bg-emerald-500" />
                          Active
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => onStatusChange(job.ulid, "closed")}
                          className="flex items-center gap-2 cursor-pointer text-xs font-semibold py-1.5 text-rose-600"
                        >
                          <span className="w-2 h-2 rounded-full bg-rose-500" />
                          Closed
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  ) : (
                    <span
                      className={cn(
                        "inline-flex items-center justify-center border px-2 py-0.5 text-[12px] font-bold uppercase tracking-wider",
                        val === "published" && "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400",
                        val === "closed" && "bg-destructive/10 border-destructive/30 text-destructive",
                        val === "draft" && "bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400"
                      )}
                    >
                      {val === "published" ? "Active" : val}
                    </span>
                  )}
                </TableCell>
                <TableCell>
                  {job.priority === 2 ? (
                    <Badge variant="destructive" className="text-[10px] uppercase font-bold">
                      High
                    </Badge>
                  ) : job.priority === 1 ? (
                    <Badge variant="secondary" className="text-[10px] uppercase font-bold bg-amber-500/10 text-amber-600 border border-amber-500/30">
                      Urgent
                    </Badge>
                  ) : (
                    <span className="text-muted-foreground text-xs">—</span>
                  )}
                </TableCell>
                 <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1.5">
                    {val === "published" && job.slug && (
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
                          tooltip="Edit vacancy details"
                          onClick={() => onEdit(job)}
                        />
                        <ActionButton
                          actionType="delete"
                          tooltip="Delete job posting"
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
    </div>
  );
}