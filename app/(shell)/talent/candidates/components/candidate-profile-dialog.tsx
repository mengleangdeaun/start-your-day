import React, { useState } from "react";
import { FileText, Star, Calendar, MapPin, Notebook, ArrowDownToLine, Loader2, Maximize2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ActionButton } from "@/components/shared/action-button";
import { FormSelect } from "@/components/form-select";
import { PdfPreview } from "@/components/shared/pdf-preview";
import { Application } from "../types";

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

  if (!app && !isLoading) return null;

  const profile = app?.candidate;
  const cvCandidateId = app?.candidate_id || app?.candidate?.id || app?.id;
  const cvUrl = profile?.cv_url || (cvCandidateId
    ? `/api/talent/candidates/${cvCandidateId}/cv?candidate_id=${cvCandidateId}`
    : "");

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
                
                {/* COL 1: Meta Profile */}
                <div className="space-y-4">
                  <div className="bg-background border b p-5">
                    <div className="space-y-1 mb-4">
                      <h3 className="text-xl font-bold text-foreground">{profile?.full_name}</h3>
                      <p className="text-xs text-muted-foreground">{profile?.email}</p>
                      <p className="text-xs text-muted-foreground">{profile?.phone}</p>
                    </div>

                    <div className="space-y-2.5 text-xs text-muted-foreground pt-4 border-t border-border/50">
                      <p><strong className="text-foreground">Applying For:</strong> {app.job_posting?.title}</p>
                      <p><strong className="text-foreground">Experience:</strong> {profile?.years_experience ? `${profile.years_experience} Years` : 'N/A'}</p>
                      <p><strong className="text-foreground">Salary (Cur/Exp):</strong> ${profile?.current_salary || 0} / ${profile?.expected_salary || 0}</p>
                      <p><strong className="text-foreground">Source:</strong> {profile?.how_heard_about || 'N/A'}</p>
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

                  {/* Inline CV Viewer */}
                  {profile?.cv_url && cvUrl && (
                    <div className="bg-background border border-border p-4 h-[400px] flex flex-col">
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                          <FileText className="h-4 w-4 text-primary" /> CV / Resume
                        </p>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setPdfPreviewOpen(true)}
                            className="text-[10px] text-primary hover:underline flex items-center cursor-pointer"
                          >
                            <Maximize2 className="h-3 w-3 mr-1" /> Expand
                          </button>
                          <a 
                            href={cvUrl}
                            download={`${profile?.full_name}_CV.pdf`}
                            className="text-[10px] text-primary hover:underline flex items-center"
                          >
                            <ArrowDownToLine className="h-3 w-3 mr-1" /> Download
                          </a>
                        </div>
                      </div>
                      <div className="flex-1 border overflow-hidden bg-muted/20 relative">
                        <iframe 
                          src={`${cvUrl}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`} 
                          scrolling="no"
                          className="w-[calc(100%+14px)]! -mr-[14px]! h-full border-0" 
                        />
                      </div>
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
      {cvUrl && (
        <PdfPreview
          open={pdfPreviewOpen}
          onOpenChange={setPdfPreviewOpen}
          pdfUrl={cvUrl}
          title={`${profile?.full_name || "Candidate"} — CV / Resume`}
          downloadFileName={`${profile?.full_name || "Candidate"}_CV.pdf`}
        />
      )}
    </>
  );
}