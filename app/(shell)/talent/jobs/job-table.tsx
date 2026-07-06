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

interface JobTableProps {
  postings: any[];
  isLoading: boolean;
  onEdit: (job: any) => void;
  onStatusChange: (id: number, status: string) => void;
  isStatusChanging: boolean;
}

export function JobTable({
  postings,
  isLoading,
  onEdit,
  onStatusChange,
  isStatusChanging,
}: JobTableProps) {
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-500/10 text-green-600 border border-green-500/25">Active</span>;
      case "closed":
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-destructive/10 text-destructive border border-destructive/25">Closed</span>;
      default:
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground border border-border">Draft</span>;
    }
  };

  if (isLoading) {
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
    <Table className="mt-4">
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
          <TableRow key={job.id}>
            <TableCell className="font-semibold text-foreground">{job.title}</TableCell>
            <TableCell>{job.category?.name || job.job_category_id}</TableCell>
            <TableCell>{job.branch?.name || job.branch_id || "Global"}</TableCell>
            <TableCell className="font-mono text-xs">{job.salary_range || "Undisclosed"}</TableCell>
            <TableCell>{getStatusBadge(job.status)}</TableCell>
            <TableCell className="text-right">
              <div className="flex items-center justify-end gap-2">
                {/* Toggle Status Buttons */}
                {job.status === "draft" && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 text-xs"
                    onClick={() => onStatusChange(job.id, "active")}
                    disabled={isStatusChanging}
                  >
                    Publish
                  </Button>
                )}
                {job.status === "active" && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 text-xs border-destructive/35 text-destructive hover:bg-destructive/10"
                    onClick={() => onStatusChange(job.id, "closed")}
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
                    onClick={() => onStatusChange(job.id, "draft")}
                    disabled={isStatusChanging}
                  >
                    Republish
                  </Button>
                )}

                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => onEdit(job)}
                  title="Edit vacancy details"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
