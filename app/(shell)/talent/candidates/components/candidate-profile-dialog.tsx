import React, { useState, useEffect } from "react";
import { FileText, Star, Calendar, MapPin, Notebook, ArrowDownToLine, Loader2, Maximize2, AlertCircle, Globe, Send, Link2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { buttonVariants } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ActionButton } from "@/components/shared/action-button";
import { FormSelect } from "@/components/form-select";
import { PdfPreview } from "@/components/shared/pdf-preview";
import { Application } from "../types";
import { cn } from "@/lib/utils";

interface CandidateProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  app: Application | null;
  isLoading: boolean;
  onStatusChange: (ulid: string, status: string) => void;
  onScheduleInterview: (app: Application, interview?: any) => void;
  onAddFeedback: (app: Application) => void;
  onDeleteInterview: (ulid: string) => void;
}

export function CandidateProfileDialog({
  open,
  onOpenChange,
  app,
  isLoading,
  onStatusChange,
  onScheduleInterview,
  onAddFeedback,
  onDeleteInterview,
}: CandidateProfileDialogProps) {
  const [pdfPreviewOpen, setPdfPreviewOpen] = useState(false);
  const [cvBlobUrl, setCvBlobUrl] = useState<string | null>(null);
  const [isDocFileType, setIsDocFileType] = useState(false);
  const [cvError, setCvError] = useState(false);

  const profile = app?.candidate;
  const cvCandidateId = app?.candidate_id || app?.candidate?.id || app?.id;
  const rawCvUrl = profile?.cv_url || "";
  const candidateName = profile?.full_name || "Candidate";
  const hasCv = Boolean(rawCvUrl || cvCandidateId);

  // Pass candidate name and cv_url as query params so proxy sets correct CandidateName_CV.pdf/docx filename
  const cvUrl = cvCandidateId
    ? `/api/talent/candidates/${cvCandidateId}/cv?candidate_id=${cvCandidateId}&name=${encodeURIComponent(candidateName)}&cv_url=${encodeURIComponent(rawCvUrl)}`
    : (rawCvUrl ? `/api/talent/candidates/preview/cv?name=${encodeURIComponent(candidateName)}&cv_url=${encodeURIComponent(rawCvUrl)}` : "");

  // Derived loading state to avoid calling setState synchronously within an effect body (React 19 pattern)
  const isCvLoading = Boolean(open && cvUrl && hasCv && !cvBlobUrl && !cvError);

  // Load PDF / Document as in-memory Blob to prevent browser auto-downloads when embedding in iframe
  useEffect(() => {
    let active = true;
    let createdUrl: string | null = null;

    if (open && cvUrl && hasCv) {
      fetch(cvUrl)
        .then((res) => {
          if (!res.ok) {
            if (active) setCvError(true);
            return null;
          }
          const contentType = (res.headers.get("content-type") || "").toLowerCase();
          const isDoc =
            contentType.includes("word") ||
            contentType.includes("officedocument") ||
            contentType.includes("msword") ||
            rawCvUrl.toLowerCase().endsWith(".doc") ||
            rawCvUrl.toLowerCase().endsWith(".docx");

          if (isDoc && active) {
            setIsDocFileType(true);
          }
          return res.blob();
        })
        .then((blob) => {
          if (!active || !blob) return;
          const isDoc =
            blob.type.includes("word") ||
            blob.type.includes("officedocument") ||
            blob.type.includes("msword") ||
            rawCvUrl.toLowerCase().endsWith(".doc") ||
            rawCvUrl.toLowerCase().endsWith(".docx");

          if (isDoc) {
            setIsDocFileType(true);
          }

          const pdfBlob = new Blob([blob], {
            type: isDoc ? blob.type : "application/pdf",
          });

          createdUrl = URL.createObjectURL(pdfBlob);
          setCvBlobUrl(createdUrl);
        })
        .catch((err) => {
          if (!active) return;
          console.warn("CV loading warning:", err);
          setCvError(true);
        });
    } else {
      setCvBlobUrl(null);
      setIsDocFileType(false);
      setCvError(false);
    }

    return () => {
      active = false;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [open, cvUrl, hasCv, rawCvUrl]);

  if (!app && !isLoading) return null;

  const downloadFileName = `${candidateName}_CV.${isDocFileType ? "docx" : "pdf"}`;

  const renderStars = (value: number) => {
    return (
      <span className="flex items-center gap-0.5">
        <Star className="h-3 w-3 text-amber-500 fill-amber-500" />
        <span className="ml-1">{value}/5</span>
      </span>
    );
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-6xl w-[95vw] h-[90vh] flex flex-col p-0 overflow-hidden">
          <DialogHeader className="px-6 py-5 border-b shrink-0">
            <DialogTitle>Candidate Detailed Application</DialogTitle>
          </DialogHeader>

          {isLoading || !app ? (
            <div className="flex-1 flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <ScrollArea className="flex-1 overflow-y-auto">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-4">
                
                {/* COL 1: Meta Profile & Inline CV Viewer */}
                <div className="space-y-4">
                  <div className="bg-background border p-5">
                    <div className="space-y-1 mb-4">
                      <h3 className="text-xl font-bold text-foreground">{profile?.full_name}</h3>
                      <p className="text-xs text-muted-foreground">{profile?.email}</p>
                      <p className="text-xs text-muted-foreground">{profile?.phone}</p>
                    </div>

                    <div className="space-y-2.5 text-xs text-muted-foreground pt-4 border-t border-border/50">
                      <p><strong className="text-foreground">Applying For:</strong> {app.job_posting?.title || "N/A"}</p>
                      <p><strong className="text-foreground">Applied Date:</strong> {app.created_at ? new Date(app.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "N/A"}</p>
                      {profile?.age && <p><strong className="text-foreground">Age:</strong> {profile.age} Years</p>}
                      {profile?.current_address && <p><strong className="text-foreground">Current Address:</strong> {profile.current_address}</p>}
                      {(profile?.current_position || profile?.current_company) && (
                        <p><strong className="text-foreground">Current Job:</strong> {profile.current_position || "—"} {profile.current_company ? `(${profile.current_company})` : ""}</p>
                      )}
                      <p><strong className="text-foreground">Experience:</strong> {profile?.years_experience ? `${profile.years_experience} Years` : "N/A"}</p>
                      <p>
                        <strong className="text-foreground">Salary (Cur/Exp):</strong>{" "}
                        {profile?.current_salary ? `$${Number(profile.current_salary).toLocaleString()}` : "—"} /{" "}
                        {profile?.expected_salary ? `$${Number(profile.expected_salary).toLocaleString()}` : "—"}
                      </p>
                      <p><strong className="text-foreground">Source:</strong> {profile?.how_heard_about || "N/A"}</p>
                      <p><strong className="text-foreground">Available Start Date:</strong> {profile?.available_start_date ? new Date(profile.available_start_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : (profile?.available_start_date || "N/A")}</p>
                    </div>

                    <div className="pt-4 mt-4 border-t border-border/50 space-y-2">
                      <p className="text-xs font-semibold text-foreground">Social Links & Networks</p>
                      {Boolean(profile?.facebook || profile?.telegram || profile?.linkedin || profile?.tiktok || profile?.portfolio || profile?.other_links) ? (
                        <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-xs">
                          {profile?.facebook && (
                            <a
                              href={profile.facebook.startsWith("http") ? profile.facebook : `https://${profile.facebook}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-primary font-medium hover:underline inline-flex items-center gap-1"
                            >
                              <Globe className="h-3.5 w-3.5" /> Facebook
                            </a>
                          )}
                          {profile?.linkedin && (
                            <a
                              href={profile.linkedin.startsWith("http") ? profile.linkedin : `https://${profile.linkedin}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-primary font-medium hover:underline inline-flex items-center gap-1"
                            >
                              <Globe className="h-3.5 w-3.5" /> LinkedIn
                            </a>
                          )}
                          {profile?.telegram && (
                            <a
                              href={profile.telegram.startsWith("http") ? profile.telegram : `https://t.me/${profile.telegram.replace("@", "")}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-primary font-medium hover:underline inline-flex items-center gap-1"
                            >
                              <Send className="h-3.5 w-3.5" /> Telegram
                            </a>
                          )}
                          {profile?.tiktok && (
                            <a
                              href={profile.tiktok.startsWith("http") ? profile.tiktok : `https://${profile.tiktok}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-primary font-medium hover:underline inline-flex items-center gap-1"
                            >
                              <Globe className="h-3.5 w-3.5" /> TikTok
                            </a>
                          )}
                          {profile?.portfolio && (
                            <a
                              href={profile.portfolio.startsWith("http") ? profile.portfolio : `https://${profile.portfolio}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-primary font-medium hover:underline inline-flex items-center gap-1"
                            >
                              <Link2 className="h-3.5 w-3.5" /> Portfolio
                            </a>
                          )}
                          {profile?.other_links && (
                            <a
                              href={profile.other_links.startsWith("http") ? profile.other_links : `https://${profile.other_links}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-primary font-medium hover:underline inline-flex items-center gap-1"
                            >
                              <Link2 className="h-3.5 w-3.5" /> Other Link
                            </a>
                          )}
                        </div>
                      ) : (
                        <p className="text-xs text-muted-foreground italic">No social accounts linked.</p>
                      )}
                    </div>

                    <div className="pt-4 mt-4 border-t border-border/50 space-y-2">
                      <p className="text-xs font-semibold text-foreground">Pipeline Status</p>
                      <FormSelect
                        value={app.status}
                        onValueChange={(val) => val && onStatusChange(app.ulid, val)}
                        options={[
                          { value: "applied", label: "Applied" },
                          { value: "test_in_progress", label: "Quiz Testing" },
                          { value: "test_completed", label: "Quiz Completed" },
                          { value: "interviewing", label: "Interviewing" },
                          { value: "shortlisted", label: "Shortlisted" },
                          { value: "rejected", label: "Rejected" },
                          { value: "hired", label: "Hired" },
                        ]}
                      />
                    </div>
                  </div>

                  {/* Inline CV Viewer Box */}
                  {hasCv && cvUrl && (
                    <div className="bg-background border border-border p-4 h-[400px] flex flex-col">
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                          <FileText className="h-4 w-4 text-primary" /> CV / Resume
                        </p>
                        <div className="flex items-center gap-2">
                          {!isDocFileType && (
                            <button
                              type="button"
                              onClick={() => setPdfPreviewOpen(true)}
                              className="text-[10px] text-primary hover:underline flex items-center cursor-pointer"
                            >
                              <Maximize2 className="h-3 w-3 mr-1" /> Expand
                            </button>
                          )}
                          <a 
                            href={cvUrl}
                            download={downloadFileName}
                            className="text-[10px] text-primary hover:underline flex items-center"
                          >
                            <ArrowDownToLine className="h-3 w-3 mr-1" /> Download
                          </a>
                        </div>
                      </div>

                      {/* Content Area */}
                      {isCvLoading ? (
                        <div className="flex-1 flex flex-col items-center justify-center bg-muted/20 border text-center space-y-2">
                          <Loader2 className="h-6 w-6 animate-spin text-primary" />
                          <span className="text-xs text-muted-foreground">Loading document...</span>
                        </div>
                      ) : cvError ? (
                        <div className="flex-1 flex flex-col items-center justify-center p-4 bg-muted/20 border text-center space-y-2">
                          <AlertCircle className="h-6 w-6 text-destructive" />
                          <p className="text-xs font-semibold text-foreground">CV File Unavailable</p>
                          <a
                            href={cvUrl}
                            download={downloadFileName}
                            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "text-xs cursor-pointer")}
                          >
                            <ArrowDownToLine className="h-3.5 w-3.5 mr-1" /> Download File Directly
                          </a>
                        </div>
                      ) : isDocFileType ? (
                        <div className="flex-1 flex flex-col items-center justify-center p-6 bg-muted/20 border text-center space-y-3">
                          <img src="/vector/DOC.svg" alt="Word Document" className="h-12 w-12 object-contain" />
                          <div className="space-y-1">
                            <p className="text-xs font-bold text-foreground">Word Resume (.doc/.docx)</p>
                            <p className="text-[11px] text-muted-foreground leading-relaxed">
                              Word documents cannot be displayed inline in browser frames.
                            </p>
                          </div>
                          <a
                            href={cvUrl}
                            download={downloadFileName}
                            className={cn(buttonVariants({ variant: "default", size: "sm" }), "text-xs cursor-pointer")}
                          >
                            <ArrowDownToLine className="h-3.5 w-3.5 mr-1" /> Download Document
                          </a>
                        </div>
                      ) : (
                        <div className="flex-1 border overflow-hidden bg-muted/20 relative">
                          {cvBlobUrl && (
                            <iframe 
                              src={`${cvBlobUrl}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`} 
                              scrolling="no"
                              className="w-[calc(100%+14px)]! -mr-[14px]! h-full border-0" 
                            />
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* COL 2 & 3: Details, Interviews & Feedback */}
                <div className="lg:col-span-2 space-y-6">
                  
                  {/* Cover Letter */}
                  {profile?.cover_letter && (
                    <div className="bg-background border p-5">
                      <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-3">Cover Letter</h4>
                      <p className="text-sm text-foreground whitespace-pre-line bg-card p-4 border">
                        {profile.cover_letter}
                      </p>
                    </div>
                  )}

                  {/* Interviews Log */}
                  <div className="bg-background border p-5 ">
                    <div className="flex items-center justify-between mb-4 border-b border-border/50 pb-3">
                      <h4 className="text-xs font-semibold uppercase text-muted-foreground">Interview Schedules</h4>
                      <button 
                        onClick={() => onScheduleInterview(app)}
                        className="text-xs font-semibold text-primary hover:underline bg-primary/10 px-3 py-1.5 cursor-pointer"
                      >
                        + Schedule Interview
                      </button>
                    </div>

                    {app.interviews && app.interviews.length > 0 ? (
                      <div className="space-y-3">
                        {app.interviews.map((int: any) => (
                          <div key={int.id} className="bg-card border p-2 text-xs space-y-2.5">
                            <div className="flex items-center justify-between border-b border-border/80 pb-2">
                              <div className="flex items-center gap-2">
                                <span className="flex items-center gap-1.5 font-bold text-foreground">
                                  <Calendar className="h-3.5 w-3.5 text-primary" />
                                  {new Date(int.interview_date).toLocaleString()}
                                </span>
                                <span className="px-2 py-0.5  bg-background border text-[10px] font-bold uppercase">
                                  {int.status}
                                </span>
                              </div>
                              <div className="flex items-center gap-1">
                                <ActionButton actionType="edit" onClick={() => onScheduleInterview(app, int)} />
                                <ActionButton actionType="delete" onClick={() => onDeleteInterview(int.ulid)} />
                              </div>
                            </div>
                            
                            <div className="flex items-start gap-1">
                              <span className="font-semibold text-muted-foreground">Interviewers:</span>
                              <span className="font-bold text-foreground">
                                {int.interviewers?.map((i: any) => i.full_name || i.name).join(', ') || 'Unassigned'}
                              </span>
                            </div>
                            
                            <div className="flex items-center gap-1.5 text-muted-foreground">
                              <MapPin className="h-3.5 w-3.5" />
                              <span>{int.location_or_link || 'Online / Not Specified'}</span>
                            </div>

                            {int.notes && (
                              <div className="flex items-start gap-1.5 text-muted-foreground pt-1.5 border-t border-border/30">
                                <Notebook className="h-3.5 w-3.5 mt-0.5" />
                                <p className="italic">{int.notes}</p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground">No interviews scheduled yet.</p>
                    )}
                  </div>

                  {/* Feedback Logs */}
                  <div className="bg-background border p-5">
                    <div className="flex items-center justify-between mb-4 border-b border-border/50 pb-3">
                      <h4 className="text-xs font-semibold uppercase text-muted-foreground">Interview Feedbacks</h4>
                      <button 
                        onClick={() => onAddFeedback(app)}
                        className="text-xs font-semibold text-primary hover:underline bg-primary/10 px-3 py-1.5 cursor-pointer"
                      >
                        + Add Feedback
                      </button>
                    </div>

                    {app.feedbacks && app.feedbacks.length > 0 ? (
                      <div className="space-y-3">
                        {app.feedbacks.map((f: any, fIdx: number) => (
                          <div key={fIdx} className="bg-card border p-2 text-xs space-y-3">
                            <div className="flex justify-between items-center border-b border-border/80 pb-2">
                              <span className="font-bold text-foreground">Reviewer: {f.interviewer?.full_name || 'System'}</span>
                              <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-background border">
                                {f.recommendation?.replace('_', ' ')}
                              </span>
                            </div>
                            
                            {f.ratings && (
                              <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-2 text-muted-foreground">
                                {f.ratings.technical_knowledge !== undefined && <span className="flex items-center gap-1.5">Tech Knowledge: {renderStars(f.ratings.technical_knowledge)}</span>}
                                {f.ratings.practical_skills !== undefined && <span className="flex items-center gap-1.5">Practical: {renderStars(f.ratings.practical_skills)}</span>}
                                {f.ratings.problem_solving !== undefined && <span className="flex items-center gap-1.5">Problem Solving: {renderStars(f.ratings.problem_solving)}</span>}
                                {f.ratings.communication !== undefined && <span className="flex items-center gap-1.5">Communication: {renderStars(f.ratings.communication)}</span>}
                                {f.ratings.cultural_fit !== undefined && <span className="flex items-center gap-1.5">Culture Fit: {renderStars(f.ratings.cultural_fit)}</span>}
                                {f.ratings.attitude_professionalism !== undefined && <span className="flex items-center gap-1.5">Attitude: {renderStars(f.ratings.attitude_professionalism)}</span>}
                              </div>
                            )}
                            
                            <p className="text-foreground italic pt-2 border-t border-border/30">"{f.comments}"</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground">No interview feedback logged yet.</p>
                    )}
                  </div>

                </div>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>

      {/* Shared Reusable PDF Preview Modal */}
      {cvBlobUrl && !isDocFileType && (
        <PdfPreview
          open={pdfPreviewOpen}
          onOpenChange={setPdfPreviewOpen}
          pdfUrl={cvBlobUrl}
          title={`${candidateName} — CV / Resume`}
          downloadFileName={downloadFileName}
        />
      )}
    </>
  );
}