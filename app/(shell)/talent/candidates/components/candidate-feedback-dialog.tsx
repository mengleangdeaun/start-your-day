import React, { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FormSelect } from "@/components/form-select";
import { Application, InterviewFeedbackPayload } from "../types";
import { Input } from "@/components/ui/input";

interface CandidateFeedbackDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  app: Application | null;
  onSave: (payload: InterviewFeedbackPayload) => void;
  isSaving: boolean;
}

export function CandidateFeedbackDialog({
  open,
  onOpenChange,
  app,
  onSave,
  isSaving,
}: CandidateFeedbackDialogProps) {
  // Evaluation state
  const [ratings, setRatings] = useState({
    technical_knowledge: 5.0,
    practical_skills: 5.0,
    problem_solving: 5.0,
    communication: 5.0,
    relevant_experience: 5.0,
    cultural_fit: 5.0,
    attitude_professionalism: 5.0,
  });
  const [comments, setComments] = useState("");
  const [recommendation, setRecommendation] = useState<InterviewFeedbackPayload["recommendation"]>("shortlist");

  // Reset fields on open
  useEffect(() => {
    if (open) {
      setRatings({
        technical_knowledge: 5.0,
        practical_skills: 5.0,
        problem_solving: 5.0,
        communication: 5.0,
        relevant_experience: 5.0,
        cultural_fit: 5.0,
        attitude_professionalism: 5.0,
      });
      setComments("");
      setRecommendation("shortlist");
    }
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!app) return;

    onSave({
      job_application_id: app.id,
      ratings,
      comments,
      recommendation,
    });
  };

  const handleRatingChange = (key: keyof typeof ratings, val: string) => {
    const num = Math.min(5, Math.max(0, Number(val)));
    setRatings(prev => ({ ...prev, [key]: num }));
  };

  const averageRating = Object.values(ratings).reduce((a, b) => a + b, 0) / 7;

  const recommendationOptions = [
    { value: "strong_reject", label: "Strong Reject" },
    { value: "reject", label: "Reject Candidate" },
    { value: "backup", label: "Backup" },
    { value: "maybe", label: "Maybe" },
    { value: "shortlist", label: "Shortlist for next round" },
    { value: "hire", label: "Recommend to Hire" },
    { value: "strong_hire", label: "Strong Hire" },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl flex flex-col p-0 overflow-hidden">
        <DialogHeader className="px-6 py-5 border-b border-border/50 shrink-0">
          <DialogTitle>Add Interview Evaluation</DialogTitle>
        </DialogHeader>

        <div className="bg-muted/30 px-6 py-3 flex justify-between items-center border-b border-border/50 shrink-0">
          <span className="text-xs font-bold text-muted-foreground">
            Live Evaluation Average:
          </span>
          <span className="text-sm font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-md">
            {averageRating.toFixed(2)} / 5.0
          </span>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col min-h-[400px]">
          <ScrollArea className="flex-1 px-6 py-4">
            <div className="grid grid-cols-2 gap-x-6 gap-y-4 pr-3">
              
              {/* Sliders replaced by number inputs for simplicity/consistency, or use a custom slider component if available */}
              {Object.entries({
                technical_knowledge: "Technical Knowledge",
                practical_skills: "Practical Skills",
                problem_solving: "Problem Solving",
                communication: "Communication",
                relevant_experience: "Relevant Experience",
                cultural_fit: "Cultural Fit",
                attitude_professionalism: "Attitude & Pro",
              }).map(([key, label]) => (
                <div key={key} className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <Label className="text-xs text-muted-foreground">{label} *</Label>
                    <span className="text-[10px] font-mono font-medium text-primary">Max 5.0</span>
                  </div>
                  <Input 
                    type="number" 
                    min="0" 
                    max="5" 
                    step="0.5" 
                    value={ratings[key as keyof typeof ratings]} 
                    onChange={(e) => handleRatingChange(key as keyof typeof ratings, e.target.value)}
                    required
                  />
                </div>
              ))}

              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">Recommendation *</Label>
                <FormSelect 
                  options={recommendationOptions}
                  value={recommendation}
                  onValueChange={(val) => setRecommendation(val as InterviewFeedbackPayload["recommendation"])}
                />
              </div>

              <div className="col-span-2 space-y-1.5 mt-2">
                <Label className="text-xs text-muted-foreground">Feedback Comments *</Label>
                <Textarea
                  required
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  placeholder="Write detailed interview notes, pros, and cons..."
                  className="min-h-[100px]"
                />
              </div>

            </div>
          </ScrollArea>

          <DialogFooter className="px-6 py-4 border-t border-border/50 shrink-0 gap-2 bg-background">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Submit Feedback
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}