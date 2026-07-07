import React from "react";
import { Pencil, Loader2, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { ActionButton } from "@/components/shared/action-button";

interface JobTableProps {
  postings: any[];
  isLoading: boolean;
  isFetching?: boolean;
  onEdit: (job: any) => void;
  onStatusChange: (ulid: string, status: string) => void;
  isStatusChanging: boolean;
}

export function JobTable({
  postings,
  isLoading,
  isFetching,
  onEdit,
  onStatusChange,
  isStatusChanging,
}: JobTableProps) {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "published":
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-500/10 text-green-600 border border-green-500/25">Active</span>;
      case "closed":
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-destructive/10 text-destructive border border-destructive/25">Closed</span>;
      default:
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground border border-border">Draft</span>;
    }
  };

  // Only show the big loader if it's strictly the initial loading state (no postings in cache)
  if (isLoading && postings.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-muted-foreground gap-2">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span>Loading job postings...</span>
      </div>
    );
  }

  if (postings.length === 0) {
    return (
      <div className="text-center py-16 text-muted-foreground flex flex-col items-center justify-center gap-3">
        <Briefcase className="h-10 w-10 opacity-30" />
        <span>No job postings found matching search criteria.</span>
      </div>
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
            <TableHead>Job Title</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Branch</TableHead>
            <TableHead>Salary Range</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {postings.map((job: any) => (
            <TableRow key={job.id} className={isFetching ? "opacity-70 transition-opacity" : "transition-opacity"}>
              <TableCell className="font-semibold text-foreground">{job.title}</TableCell>
              <TableCell>{job.category?.name || job.job_category_id}</TableCell>
              <TableCell>{job.branch?.name || job.branch_id || "Global"}</TableCell>
              <TableCell className="font-mono text-xs">
                {job.salary_min && job.salary_max
                  ? `$${Number(job.salary_min).toLocaleString()} - $${Number(job.salary_max).toLocaleString()}`
                  : job.salary_min
                    ? `$${Number(job.salary_min).toLocaleString()}+`
                    : job.salary_range || "Undisclosed"}
              </TableCell>
              <TableCell>{getStatusBadge(job.status)}</TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-2">
                  {/* Toggle Status Buttons */}
                  {job.status === "draft" && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 text-xs"
                      onClick={() => onStatusChange(job.ulid, "published")}
                      disabled={isStatusChanging}
                    >
                      Publish
                    </Button>
                  )}
                  {job.status === "published" && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 text-xs border-destructive/35 text-destructive hover:bg-destructive/10"
                      onClick={() => onStatusChange(job.ulid, "closed")}
                      disabled={isStatusChanging}
                    >
                      Close
                    </Button>
                  )}
                  {job.status === "closed" && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 text-xs"
                      onClick={() => onStatusChange(job.ulid, "draft")}
                      disabled={isStatusChanging}
                    >
                      Republish
                    </Button>
                  )}

                  <ActionButton 
                    actionType="edit" 
                    tooltip="Edit vacancy details" 
                    onClick={() => onEdit(job)} 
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