"use client";

import React, { useState } from "react";
import { format, parseISO } from "date-fns";
import { ClipboardList, Image as ImageIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { TableLoading } from "@/components/shared/table-loading";
import { TableEmpty } from "@/components/shared/table-empty";
import { ActionButton } from "@/components/shared/action-button";
import { HrActivity } from "../types";
import { ActivityStatusBadge } from "./activity-status-badge";

interface ActivityTableProps {
  activities: HrActivity[];
  isLoading: boolean;
  isFetching?: boolean;
  onReview: (activity: HrActivity) => void;
  onDelete: (activity: HrActivity) => void;
}

function ThumbnailWithFallback({
  src,
  alt,
  onClick,
  photosCount,
}: {
  src: string;
  alt: string;
  onClick: () => void;
  photosCount: number;
}) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className="w-10 h-10 border border-border/50 bg-muted/10 flex items-center justify-center text-muted-foreground cursor-pointer hover:bg-muted/20 transition-colors"
        onClick={onClick}
        title="View details"
      >
        <ImageIcon className="h-4 w-4 opacity-40" />
      </div>
    );
  }

  return (
    <div
      className="relative w-10 h-10 border border-border bg-muted/20 overflow-hidden cursor-pointer hover:opacity-80 transition-opacity"
      onClick={onClick}
    >
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-cover"
        onError={() => setHasError(true)}
      />
      {photosCount > 1 && (
        <span className="absolute bottom-0 right-0 bg-black/70 text-white text-[9px] font-bold px-1 py-0.2">
          +{photosCount - 1}
        </span>
      )}
    </div>
  );
}

export function ActivityTable({
  activities,
  isLoading,
  isFetching,
  onReview,
  onDelete,
}: ActivityTableProps) {
  const getInitials = (name?: string) => {
    if (!name) return "EMP";
    return name
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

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

  if (isLoading && activities.length === 0) {
    return <TableLoading columns={7} rows={5} />;
  }

  if (activities.length === 0) {
    return (
      <TableEmpty
        icon={ClipboardList}
        title="No activity logs found"
        description="No field activities matching your filter criteria."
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
            <TableHead>Employee</TableHead>
            <TableHead className="w-24">Photo Proof</TableHead>
            <TableHead>Activity Type & Timestamp</TableHead>
            <TableHead>Location</TableHead>
            <TableHead className="w-28">Status</TableHead>
            <TableHead className="text-right w-24">Actions</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {activities.map((activity, index) => {
            const empName = activity.employee?.full_name || "Unknown Staff";
            const empId = activity.employee?.employee_id || "—";
            const avatarUrl = activity.employee?.profile_image_url || undefined;
            const designation = activity.employee?.designation?.name || "";
            const branch = activity.employee?.branch?.name || "";

            // Photos count
            const photosCount = (activity.photo_url ? 1 : 0) + (Array.isArray(activity.attachment_urls) ? activity.attachment_urls.length : 0);

            return (
              <TableRow
                key={activity.id}
                className={isFetching ? "opacity-70 transition-opacity" : "transition-opacity"}
              >
                <TableCell className="font-mono text-muted-foreground text-xs">{index + 1}</TableCell>

                {/* Employee Info */}
                <TableCell>
                  <div className="flex items-center gap-2.5">
                    <Avatar className="h-8 w-8 border border-primary/20 shrink-0">
                      <AvatarImage src={avatarUrl} alt={empName} />
                      <AvatarFallback className="text-[11px] font-bold bg-primary/10 text-primary">
                        {getInitials(empName)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col min-w-0">
                      <span
                        className="font-semibold text-foreground text-xs truncate hover:text-primary transition-colors cursor-pointer"
                        onClick={() => onReview(activity)}
                      >
                        {empName}
                      </span>
                      <span className="text-[11px] font-mono text-muted-foreground">
                        {empId} {designation ? `• ${designation}` : ""} {branch ? `• ${branch}` : ""}
                      </span>
                    </div>
                  </div>
                </TableCell>

                {/* Photo Thumbnail with Fallback */}
                <TableCell>
                  {activity.photo_url ? (
                    <ThumbnailWithFallback
                      src={activity.photo_url}
                      alt="Proof thumbnail"
                      onClick={() => onReview(activity)}
                      photosCount={photosCount}
                    />
                  ) : (
                    <div className="w-10 h-10 border border-border/50 bg-muted/10 flex items-center justify-center text-muted-foreground">
                      <ImageIcon className="h-4 w-4 opacity-40" />
                    </div>
                  )}
                </TableCell>

                {/* Activity Type & Timestamp */}
                <TableCell>
                  <div className="flex flex-col text-xs">
                    <span className="font-semibold text-foreground">{activity.activity_type || "Field Inspection"}</span>
                    <span className="text-[11px] font-mono text-muted-foreground">{formatTimestamp(activity.submitted_at)}</span>
                  </div>
                </TableCell>

                {/* Location */}
                <TableCell className="text-xs">
                  <span className="truncate block max-w-[200px]" title={activity.location_name || undefined}>
                    {activity.location_name || "—"}
                  </span>
                </TableCell>

                {/* Status Badge */}
                <TableCell>
                  <ActivityStatusBadge status={activity.status} />
                </TableCell>

                {/* Row Actions */}
                <TableCell className="text-right whitespace-nowrap">
                  <div className="flex items-center justify-end gap-1">
                    <ActionButton
                      actionType="view"
                      tooltip="Review & flag activity"
                      onClick={() => onReview(activity)}
                    />
                    <ActionButton
                      actionType="delete"
                      tooltip="Delete activity log"
                      onClick={() => onDelete(activity)}
                    />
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
