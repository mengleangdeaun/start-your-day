import React, { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FormSelect } from "@/components/form-select";
import { StarRating } from "@/components/shared/star-rating";
import {
  Application,
  InterviewFeedbackPayload,
  ratingLabels,
  recommendationConfig,
  toOptions,
} from "../types";

const ratingKeys = Object.keys(ratingLabels) as (keyof typeof ratingLabels)[];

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


  const averageRating = ratingKeys.reduce((sum, key) => sum + ratings[key], 0) / ratingKeys.length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90svh] flex-col gap-0 p-0 sm:max-w-xl">
        <DialogHeader className="border-b p-5 pr-12">
          <DialogTitle>Add interview feedback</DialogTitle>
          <DialogDescription>{app?.candidate?.full_name}</DialogDescription>
        </DialogHeader>

        <form data-base-ui-swipe-ignore onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5">
            <div className="space-y-1">
              {ratingKeys.map((key) => (
                <div key={key} className="flex min-h-9 flex-wrap items-center justify-between gap-x-4">
                  <span className="font-medium">{ratingLabels[key]}</span>
                  <StarRating
                    value={ratings[key]}
                    onChange={(val) => setRatings((prev) => ({ ...prev, [key]: val }))}
                  />
                </div>
              ))}
              <div className="flex min-h-10 items-center justify-between border-t pt-2">
                <span className="text-muted-foreground">Average</span>
                <span className="text-base font-semibold tabular-nums">
                  {averageRating.toFixed(2)} / 5
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Recommendation *</Label>
              <FormSelect
                options={toOptions(recommendationConfig)}
                value={recommendation}
                onValueChange={(val) => setRecommendation(val as InterviewFeedbackPayload["recommendation"])}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="feedback-comments">Comments *</Label>
              <Textarea
                id="feedback-comments"
                required
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Write detailed interview notes, pros, and cons..."
                className="min-h-28"
              />
            </div>
          </div>

          <DialogFooter className="border-t px-5 py-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving && <Loader2 className="animate-spin" />}
              Submit feedback
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
