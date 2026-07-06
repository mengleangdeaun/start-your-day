"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Users, Eye, ArrowDownToLine, Check, X, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { PageHeaderComposed } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";

import {
  getCandidatesAction,
  updateCandidateStatusAction,
  getJobPostingsAction,
} from "@/app/actions/talent-actions";

export default function CandidatesPage() {
  useBreadcrumbs([
    { label: "Home", href: "/" },
    { label: "Talent & Growth" },
    { label: "Candidates" },
  ]);

  const queryClient = useQueryClient();

  // Search & Filter state
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [jobFilter, setJobFilter] = useState("");

  // Drawer details state
  const [selectedCandidate, setSelectedCandidate] = useState<any | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Queries
  const { data: candidatesResult, isLoading: isCandidatesLoading } = useQuery({
    queryKey: ["candidates", search, statusFilter, jobFilter],
    queryFn: async () => {
      const res = await getCandidatesAction({
        search,
        status: statusFilter,
        job_posting_id: jobFilter,
      });
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
  });

  const { data: jobs = [] } = useQuery({
    queryKey: ["job-postings"],
    queryFn: async () => {
      const res = await getJobPostingsAction();
      if (!res.success) return [];
      const listings = res.data?.data || res.data || [];
      return Array.isArray(listings) ? listings : [];
    },
  });

  const candidates = candidatesResult?.data || candidatesResult || [];

  // Mutation: Update Application Status
  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      const res = await updateCandidateStatusAction(id, status);
      if (!res.success) throw new Error(res.error);
      return res.data;
    },
    onSuccess: (data: any, variables: any) => {
      queryClient.invalidateQueries({ queryKey: ["candidates"] });
      toast.success(`Candidate status updated to ${variables.status}!`);
      
      // Update local state if drawer is open
      if (selectedCandidate && selectedCandidate.id === variables.id) {
        setSelectedCandidate({ ...selectedCandidate, status: variables.status });
      }
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to update candidate status");
    },
  });

  const handleOpenDrawer = (candidate: any) => {
    setSelectedCandidate(candidate);
    setDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setSelectedCandidate(null);
  };

  const getStatusBadge = (status: string) => {
    const s = status.toLowerCase();
    switch (s) {
      case "hired":
      case "accepted":
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-500/10 text-green-600 border border-green-500/25">Hired</span>;
      case "shortlisted":
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-500/10 text-amber-600 border border-amber-500/25">Shortlisted</span>;
      case "rejected":
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-destructive/10 text-destructive border border-destructive/25">Rejected</span>;
      case "applied":
      default:
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-500/10 text-blue-600 border border-blue-500/25">Applied</span>;
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeaderComposed
        title="Candidate Tracking"
        description="Monitor and manage job applicants through the recruitment pipeline."
      />

      {/* Filters Toolbar */}
      <div className="flex flex-wrap gap-3 items-center bg-muted/20 p-4 rounded-2xl border border-border/40">
        <div className="flex-1 min-w-[200px]">
          <Input
            placeholder="Search by candidate name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-background h-9 border-border/60"
          />
        </div>
        <div className="w-[150px]">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full h-9 rounded-xl border border-border/60 bg-background px-3 text-xs outline-hidden focus:ring-1 focus:ring-primary"
          >
            <option value="">All Statuses</option>
            <option value="applied">Applied</option>
            <option value="shortlisted">Shortlisted</option>
            <option value="rejected">Rejected</option>
            <option value="hired">Hired</option>
          </select>
        </div>
        <div className="w-[180px]">
          <select
            value={jobFilter}
            onChange={(e) => setJobFilter(e.target.value)}
            className="w-full h-9 rounded-xl border border-border/60 bg-background px-3 text-xs outline-hidden focus:ring-1 focus:ring-primary"
          >
            <option value="">All Jobs</option>
            {jobs.map((j: any) => (
              <option key={j.id} value={j.id}>
                {j.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Candidates List */}
      <Card>
        <CardContent className="p-0">
          {isCandidatesLoading ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground gap-2">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span>Loading applications...</span>
            </div>
          ) : candidates.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground flex flex-col items-center justify-center gap-3">
              <Users className="h-10 w-10 opacity-30" />
              <span>No job candidates found.</span>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Candidate Name</TableHead>
                  <TableHead>Applied For</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {candidates.map((candidate: any) => (
                  <TableRow key={candidate.id}>
                    <TableCell className="font-semibold text-foreground">{candidate.name}</TableCell>
                    <TableCell>{candidate.job_posting?.title || candidate.job_posting_id}</TableCell>
                    <TableCell className="text-xs">{candidate.email}</TableCell>
                    <TableCell className="text-xs font-mono">{candidate.phone || "N/A"}</TableCell>
                    <TableCell>{getStatusBadge(candidate.status)}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-lg"
                        onClick={() => handleOpenDrawer(candidate)}
                        title="Review profile and resume"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* CANDIDATE DETAIL DRAWER & INLINE PDF VIEWER */}
      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent className="sm:max-w-2xl w-[650px] flex flex-col h-full">
          {selectedCandidate && (
            <>
              <SheetHeader className="pb-4 border-b border-border/50 shrink-0">
                <div className="flex items-center justify-between">
                  <SheetTitle className="text-xl font-bold">{selectedCandidate.name}</SheetTitle>
                  <div className="mr-6">{getStatusBadge(selectedCandidate.status)}</div>
                </div>
                <SheetDescription className="text-xs">
                  Applying for: <strong className="text-foreground">{selectedCandidate.job_posting?.title || "Vacancy"}</strong>
                </SheetDescription>
              </SheetHeader>

              {/* Drawer Scrollable Content */}
              <div className="flex-1 overflow-y-auto no-scrollbar py-4 space-y-5 pr-1">
                {/* Profile Meta info */}
                <div className="grid grid-cols-2 gap-4 bg-muted/20 p-4 rounded-2xl border border-border/40 text-xs">
                  <div>
                    <span className="text-muted-foreground block">Email Address</span>
                    <span className="font-medium text-foreground">{selectedCandidate.email}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block">Phone Number</span>
                    <span className="font-medium text-foreground">{selectedCandidate.phone || "N/A"}</span>
                  </div>
                </div>

                {/* Cover Letter / Notes */}
                {selectedCandidate.cover_letter && (
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-foreground">Cover Letter / Notes</Label>
                    <p className="text-xs text-muted-foreground bg-muted/10 p-3.5 rounded-xl border border-border/50 leading-relaxed whitespace-pre-line">
                      {selectedCandidate.cover_letter}
                    </p>
                  </div>
                )}

                {/* Inline PDF CV Viewer */}
                <div className="space-y-2 flex-1 flex flex-col">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-semibold text-foreground">Curriculum Vitae (CV)</Label>
                    <a
                      href={`/api/talent/candidates/${selectedCandidate.id}/cv`}
                      download={`${selectedCandidate.name.replace(/\s+/g, "_")}_CV.pdf`}
                      className="inline-flex items-center text-xs font-medium text-primary hover:underline"
                    >
                      <ArrowDownToLine className="h-3 w-3 mr-1" />
                      Download PDF
                    </a>
                  </div>
                  
                  {/* Authenticated PDF Frame */}
                  <div className="relative border rounded-2xl overflow-hidden aspect-4/5 w-full bg-muted/10 flex items-center justify-center group shadow-xs">
                    <iframe
                      src={`/api/talent/candidates/${selectedCandidate.id}/cv#toolbar=0`}
                      className="w-full h-full border-0 absolute inset-0"
                      title="Candidate CV Resume"
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons Footer */}
              <SheetFooter className="pt-4 border-t border-border/50 shrink-0 gap-2">
                <div className="flex items-center gap-2 w-full sm:justify-end">
                  {selectedCandidate.status !== "rejected" && (
                    <Button
                      variant="outline"
                      className="border-destructive/35 text-destructive hover:bg-destructive/10"
                      onClick={() => statusMutation.mutate({ id: selectedCandidate.id, status: "rejected" })}
                      disabled={statusMutation.isPending}
                    >
                      <X className="h-4 w-4 mr-2" />
                      Reject Application
                    </Button>
                  )}
                  {selectedCandidate.status === "applied" && (
                    <Button
                      variant="outline"
                      className="border-amber-500/35 text-amber-600 hover:bg-amber-500/10"
                      onClick={() => statusMutation.mutate({ id: selectedCandidate.id, status: "shortlisted" })}
                      disabled={statusMutation.isPending}
                    >
                      Shortlist
                    </Button>
                  )}
                  {selectedCandidate.status !== "hired" && selectedCandidate.status !== "accepted" && (
                    <Button
                      onClick={() => statusMutation.mutate({ id: selectedCandidate.id, status: "hired" })}
                      disabled={statusMutation.isPending}
                    >
                      <Check className="h-4 w-4 mr-2" />
                      Hire Candidate
                    </Button>
                  )}
                  <Button variant="ghost" onClick={handleCloseDrawer}>
                    Close
                  </Button>
                </div>
              </SheetFooter>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
