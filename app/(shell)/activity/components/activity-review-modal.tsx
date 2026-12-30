"use client";

import React, { useState } from "react";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { EmployeeAvatar } from "@/components/shared/employee-avatar";
import { FilePreview } from "@/components/shared/file-preview";
import {
  HrActivity,
  ActivityStatus,
  activityStatusOptions,
  formatSubmittedAt,
  getPhotos,
} from "../types";
import { ActivityPhoto } from "./activity-photo";

interface ActivityReviewModalProps {
  activity: HrActivity | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaveStatus: (id: number, status: ActivityStatus, adminNote: string) => void;
  isSaving?: boolean;
}

export function ActivityReviewModal({
  activity,
  open,
  onOpenChange,
  onSaveStatus,
  isSaving = false,
}: ActivityReviewModalProps) {
  if (!activity) return null;

  const { employee } = activity;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90svh] flex-col gap-0 p-0 sm:max-w-4xl">
        <DialogHeader className="flex-row items-center gap-3 border-b p-5 pr-12">
          <EmployeeAvatar name={employee?.full_name} src={employee?.profile_image_url} size="lg" />
          <div className="min-w-0">
            <DialogTitle>{employee?.full_name || "Unknown employee"}</DialogTitle>
            <DialogDescription>
              {[employee?.employee_id, employee?.designation?.name, employee?.branch?.name]
                .filter(Boolean)
                .join(" · ")}
            </DialogDescription>
          </div>
        </DialogHeader>
        <ReviewForm
          activity={activity}
          onSaveStatus={onSaveStatus}
          onCancel={() => onOpenChange(false)}
          isSaving={isSaving}
        />
      </DialogContent>
    </Dialog>
  );
}

/** Lives inside the dialog, so it starts from `activity` each time the dialog opens. */
function ReviewForm({
  activity,
  onSaveStatus,
  onCancel,
  isSaving,
}: {
  activity: HrActivity;
  onSaveStatus: ActivityReviewModalProps["onSaveStatus"];
  onCancel: () => void;
  isSaving: boolean;
}) {
  const [status, setStatus] = useState<ActivityStatus>(activity.status || "submitted");
  const [adminNote, setAdminNote] = useState(activity.admin_note || "");
  const [photoIndex, setPhotoIndex] = useState(0);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const photos = getPhotos(activity);
  const { latitude, longitude } = activity;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveStatus(activity.id, status, adminNote);
  };

  return (
    <form data-base-ui-swipe-ignore onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
      <div className="grid min-h-0 flex-1 content-start gap-5 overflow-y-auto p-5 md:grid-cols-2">
        <div className="min-w-0 space-y-3">
          <button
            type="button"
            disabled={photos.length === 0}
            onClick={() => setIsPreviewOpen(true)}
            aria-label={photos.length ? `View photo ${photoIndex + 1} of ${photos.length}` : "No photo"}
            className="block h-72 w-full cursor-zoom-in overflow-hidden rounded-lg bg-muted disabled:cursor-default"
          >
            <ActivityPhoto src={photos[photoIndex]} alt="" className="object-contain" />
          </button>
          <FilePreview
            files={photos.map((url, index) => ({ url, name: `Photo ${index + 1}`, type: "image/*" }))}
            index={isPreviewOpen ? photoIndex : null}
            onChange={(index) => {
              if (index !== null) setPhotoIndex(index);
              setIsPreviewOpen(index !== null);
            }}
          />
          {photos.length > 1 && (
            <div className="flex gap-2 overflow-x-auto p-1">
              {photos.map((url, index) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => setPhotoIndex(index)}
                  aria-label={`Show photo ${index + 1}`}
                  aria-pressed={index === photoIndex}
                  className="size-14 shrink-0 overflow-hidden rounded-lg bg-muted aria-pressed:ring-2 aria-pressed:ring-primary"
                >
                  <ActivityPhoto src={url} alt="" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="min-w-0 space-y-5">
          <dl className="space-y-3">
            <div className="space-y-0.5">
              <dt className="text-xs text-muted-foreground">Activity</dt>
              <dd className="font-medium">{activity.activity_type || "—"}</dd>
            </div>
            <div className="space-y-0.5">
              <dt className="text-xs text-muted-foreground">Submitted</dt>
              <dd className="font-medium tabular-nums">
                {formatSubmittedAt(activity.submitted_at)}
              </dd>
            </div>
            <div className="space-y-0.5">
              <dt className="text-xs text-muted-foreground">Location</dt>
              <dd className="font-medium wrap-break-word">
                {activity.location_name || "—"}
                {latitude && longitude && (
                  <a
                    href={`https://www.google.com/maps?q=${latitude},${longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    className="block w-fit text-primary underline-offset-4 hover:underline"
                  >
                    View on map
                  </a>
                )}
              </dd>
            </div>
            {activity.comment && (
              <div className="space-y-0.5">
                <dt className="text-xs text-muted-foreground">Employee&apos;s note</dt>
                <dd className="whitespace-pre-wrap wrap-break-word">{activity.comment}</dd>
              </div>
            )}
          </dl>

          <fieldset className="space-y-1.5">
            <legend className="mb-1.5 font-medium">Review status</legend>
            <div className="flex h-9 rounded-lg bg-secondary p-1 pointer-coarse:h-11">
              {activityStatusOptions.map((option) => (
                <label
                  key={option.value}
                  className="flex flex-1 cursor-pointer items-center justify-center rounded-sm font-medium text-muted-foreground transition-colors duration-120 hover:text-foreground has-checked:bg-card has-checked:text-foreground has-focus-visible:outline-2 has-focus-visible:outline-ring dark:has-checked:bg-secondary-hover"
                >
                  <input
                    type="radio"
                    name="review-status"
                    value={option.value}
                    checked={status === option.value}
                    onChange={() => setStatus(option.value)}
                    className="sr-only"
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="space-y-1.5">
            <Label htmlFor="admin-note">Internal note</Label>
            <Textarea
              id="admin-note"
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              maxLength={2000}
              placeholder="Notes about this review"
              className="min-h-24"
            />
          </div>
        </div>
      </div>

      <DialogFooter className="border-t px-5 py-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSaving}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving && <Loader2 className="animate-spin" />}
          Save review
        </Button>
      </DialogFooter>
    </form>
  );
}
