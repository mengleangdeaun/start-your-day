"use client";

import React, { useState, useEffect } from "react";
import { format, parseISO } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MapPin, Calendar, ExternalLink, Loader2, Check, Clock, AlertTriangle, Image as ImageIcon } from "lucide-react";
import { HrActivity, ActivityStatus } from "../types";
import { ActivityStatusBadge } from "./activity-status-badge";
import { cn } from "@/lib/utils";

interface ActivityReviewModalProps {
  activity: HrActivity | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaveStatus: (id: number, status: ActivityStatus, adminNote: string) => void;
  isSaving?: boolean;
}

function MainPhotoWithFallback({ src, alt }: { src: string; alt: string }) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError || !src) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground p-6 text-center">
        <ImageIcon className="h-10 w-10 opacity-40" />
        <span className="text-xs">Photo unavailable or failed to load</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className="w-full h-full object-contain"
      onError={() => setHasError(true)}
    />
  );
}

function ThumbnailButtonWithFallback({
  url,
  idx,
  activePhotoIdx,
  onClick,
}: {
  url: string;
  idx: number;
  activePhotoIdx: number;
  onClick: () => void;
}) {
  const [hasError, setHasError] = useState(false);

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "w-14 h-14 border overflow-hidden shrink-0 transition-all cursor-pointer flex items-center justify-center bg-muted/20",
        activePhotoIdx === idx ? "border-primary ring-1 ring-primary" : "border-border opacity-70 hover:opacity-100"
      )}
    >
      {hasError ? (
        <ImageIcon className="h-4 w-4 opacity-40 text-muted-foreground" />
      ) : (
        <img
          src={url}
          alt={`Thumbnail ${idx + 1}`}
          className="w-full h-full object-cover"
          onError={() => setHasError(true)}
        />
      )}
    </button>
  );
}

export function ActivityReviewModal({
  activity,
  open,
  onOpenChange,
  onSaveStatus,
  isSaving = false,
}: ActivityReviewModalProps) {
  const [selectedStatus, setSelectedStatus] = useState<ActivityStatus>("submitted");
  const [adminNote, setAdminNote] = useState("");
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  useEffect(() => {
    if (activity) {
      setSelectedStatus(activity.status || "submitted");
      setAdminNote(activity.admin_note || "");
      setActivePhotoIdx(0);
    }
  }, [activity]);

  if (!activity) return null;

  const empName = activity.employee?.full_name || "Employee";
  const empId = activity.employee?.employee_id || "-";
  const designation = activity.employee?.designation?.name || "";
  const branch = activity.employee?.branch?.name || "";

  const formatTimestamp = (isoString?: string | null) => {
    if (!isoString) return "—";
    try {
      const date = parseISO(isoString);
      if (isNaN(date.getTime())) return isoString;
      return format(date, "MMM dd, yyyy • h:mm a");
    } catch {
      return isoString;
    }
  };

  // Combine photo_url and attachment_urls into a single gallery list
  const photos: string[] = [];
  if (activity.photo_url) photos.push(activity.photo_url);
  if (Array.isArray(activity.attachment_urls)) {
    activity.attachment_urls.forEach((url) => {
      if (url && !photos.includes(url)) photos.push(url);
    });
  }

  const activePhotoUrl = photos[activePhotoIdx] || photos[0] || "";

  const hasLocation = activity.latitude && activity.longitude;
  const mapsUrl = hasLocation
    ? `https://www.google.com/maps?q=${activity.latitude},${activity.longitude}`
    : null;

  const getInitials = (name?: string) => {
    if (!name) return "EMP";
    return name
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  const handleSave = () => {
    onSaveStatus(activity.id, selectedStatus, adminNote);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl! w-full max-h-[90vh] overflow-y-auto p-6">
        {/* Header */}
        <DialogHeader className="space-y-3 pb-4 border-b border-border">
          <div className="flex items-center gap-4">
            <Avatar className="h-10 w-10 border border-primary/20 shrink-0">
              <AvatarImage src={activity.employee?.profile_image_url || undefined} alt={empName} />
              <AvatarFallback className="font-bold text-xs bg-primary/10 text-primary">
                {getInitials(empName)}
              </AvatarFallback>
            </Avatar>

            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <DialogTitle className="text-base font-semibold text-foreground">
                  {empName}
                </DialogTitle>
                <ActivityStatusBadge status={activity.status} />
              </div>
              <DialogDescription className="text-xs font-mono text-muted-foreground flex flex-wrap items-center gap-2 mt-0.5">
                <span>{empId}</span>
                {designation && (
                  <>
                    <span>•</span>
                    <span>{designation}</span>
                  </>
                )}
                {branch && (
                  <>
                    <span>•</span>
                    <span>{branch}</span>
                  </>
                )}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* 2-Column Main Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {/* Left Column: Photo Proof Gallery & Submission Details */}
          <div className="space-y-4">
            {/* Photo Viewer */}
            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Photo Proof ({photos.length})
              </h4>
              <div className="relative w-full h-64 border border-border bg-muted/20 overflow-hidden flex items-center justify-center">
                <MainPhotoWithFallback src={activePhotoUrl} alt="Activity proof photo" />
              </div>

              {/* Thumbnails switcher */}
              {photos.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {photos.map((url, idx) => (
                    <ThumbnailButtonWithFallback
                      key={idx}
                      url={url}
                      idx={idx}
                      activePhotoIdx={activePhotoIdx}
                      onClick={() => setActivePhotoIdx(idx)}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Submission Metadata & Comment */}
            <div className="space-y-2 pt-2 border-t border-border/50">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Activity Type:</span>
                <span className="font-semibold text-foreground">{activity.activity_type || "General Field Activity"}</span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  Submitted At:
                </span>
                <span className="font-mono text-foreground">{formatTimestamp(activity.submitted_at)}</span>
              </div>

              {/* Location details */}
              <div className="text-xs space-y-1">
                <span className="text-muted-foreground flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-primary" />
                  Location:
                </span>
                <p className="font-medium text-foreground pl-4">
                  {activity.location_name || "Standard office location"}
                </p>
                {mapsUrl && (
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline pl-4 mt-0.5"
                  >
                    View on Google Maps
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>

              {/* Employee comment */}
              {activity.comment && (
                <div className="p-3 border border-border bg-muted/20 text-xs space-y-1">
                  <span className="font-semibold text-muted-foreground uppercase text-[10px]">Employee Note:</span>
                  <p className="text-foreground">{activity.comment}</p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Review Status Selector & Admin Note */}
          <div className="space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Administrative Review
              </h4>

              {/* Status Selector Buttons */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-foreground">Review Status</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedStatus("submitted")}
                    className={cn(
                      "flex items-center justify-center gap-1.5 p-2 text-xs font-semibold border cursor-pointer transition-all",
                      selectedStatus === "submitted"
                        ? "bg-blue-500/10 border-blue-500 text-blue-600 dark:text-blue-400"
                        : "border-border text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Clock className="h-3.5 w-3.5" />
                    Submitted
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedStatus("reviewed")}
                    className={cn(
                      "flex items-center justify-center gap-1.5 p-2 text-xs font-semibold border cursor-pointer transition-all",
                      selectedStatus === "reviewed"
                        ? "bg-emerald-500/10 border-emerald-500 text-emerald-600 dark:text-emerald-400"
                        : "border-border text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Check className="h-3.5 w-3.5" />
                    Reviewed
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedStatus("flagged")}
                    className={cn(
                      "flex items-center justify-center gap-1.5 p-2 text-xs font-semibold border cursor-pointer transition-all",
                      selectedStatus === "flagged"
                        ? "bg-rose-500/10 border-rose-500 text-rose-600 dark:text-rose-400"
                        : "border-border text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Flagged
                  </button>
                </div>
              </div>

              {/* Admin Note Textarea */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-foreground">Internal Admin Note</label>
                <Textarea
                  placeholder="Attach review remarks or notes..."
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  rows={6}
                  className="text-xs"
                />
              </div>
            </div>

            {/* Dialog Footer Actions */}
            <DialogFooter className="gap-2 pt-4 border-t border-border">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSaving}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleSave}
                disabled={isSaving}
                className="text-xs"
              >
                {isSaving && <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />}
                Save Status
              </Button>
            </DialogFooter>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
