"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BellRing, Loader2, Send, SquarePen } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  alertAgainAction,
  getAnnouncementAction,
  getAnnouncementStatsAction,
} from "@/app/actions/announcement-actions";
import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { crmDay } from "@/lib/today";
import { PageHeaderComposed } from "@/components/page-header";
import { DeleteModal } from "@/components/shared/delete-modal";
import { FileList } from "@/components/shared/file-list";
import { FileLink } from "@/components/shared/file-preview";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import {
  type Announcement,
  type AnnouncementStats,
  announcementTitle,
  announcementTypes,
  countOf,
  describeAudience,
  formatMoment,
  publishTime,
  statusBadges,
  statusOf,
} from "../announcements";
import { toShownFiles } from "./announcement-files";

export default function AnnouncementViewPage({ id }: { id: number }) {
  return (
    <PermissionGuard permission="manage_announcements">
      <AnnouncementView id={id} />
    </PermissionGuard>
  );
}

function AnnouncementView({ id }: { id: number }) {
  useBreadcrumbs([
    { label: "Home", href: "/" },
    { label: "Announcements", href: "/announcements" },
    { label: "View" },
  ]);

  const { data: announcement, error } = useQuery({
    queryKey: ["announcements", "one", id],
    queryFn: async () => {
      const res = await getAnnouncementAction(id);
      if (!res.success) throw new Error(res.error);
      return res.data!;
    },
  });
  const stats = useQuery({
    queryKey: ["announcements", "stats", id],
    queryFn: async () => {
      const res = await getAnnouncementStatsAction(id);
      if (!res.success) throw new Error(res.error);
      return res.data!;
    },
    // Employees open it all the time
    staleTime: 0,
  });

  if (error) return <Alert variant="destructive">{error.message}</Alert>;
  if (!announcement) return <Loader2 className="mx-auto my-32 size-6 animate-spin text-muted-foreground" />;

  return (
    <div>
      <PageHeaderComposed
        title={announcementTitle(announcement)}
        description="As employees see it, and who has opened it."
        actions={
          <Button variant="outline" nativeButton={false} render={<Link href={`/announcements/${id}/edit`} />}>
            <SquarePen />
            Edit
          </Button>
        }
      />
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <Message announcement={announcement} />
        <div className="min-w-0 space-y-4">
          <Details announcement={announcement} />
          {announcement.status !== "draft" && (
            <Card>
              <CardHeader>
                <CardTitle>Opened by</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {stats.error ? (
                  <Alert variant="destructive">{stats.error.message}</Alert>
                ) : stats.data ? (
                  <Readers id={id} stats={stats.data} />
                ) : (
                  <Loader2 className="mx-auto my-6 size-5 animate-spin text-muted-foreground" />
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function Message({ announcement }: { announcement: Announcement }) {
  const { type, short_description, safe_content, featured_image_url } = announcement;
  const title = announcementTitle(announcement);
  const badge = announcementTypes[type] ?? announcementTypes.info;

  return (
    <Card>
      <CardContent className="space-y-4">
        {featured_image_url && (
          <FileLink files={[{ url: featured_image_url, name: title, type: "image/*" }]} className="block w-full">
            {/* eslint-disable-next-line @next/next/no-img-element -- the photo sits on the CRM's own storage */}
            <img src={featured_image_url} alt="Main photo" className="aspect-video w-full rounded-lg bg-muted object-cover" />
          </FileLink>
        )}
        <Badge variant={badge.variant}>{badge.label}</Badge>
        <h2 className="text-xl font-semibold wrap-break-word">{title}</h2>
        {short_description && <p className="whitespace-pre-line text-muted-foreground wrap-break-word">{short_description}</p>}
        {safe_content && <div className="rich-text" dangerouslySetInnerHTML={{ __html: safe_content }} />}
        <FileList files={toShownFiles(announcement)} />
      </CardContent>
    </Card>
  );
}

function Details({ announcement }: { announcement: Announcement }) {
  const status = statusOf(announcement);
  const time = publishTime(announcement);
  const rows = [
    ["Status", <Badge key="status" variant={statusBadges[status].variant}>{statusBadges[status].label}</Badge>],
    ["For", describeAudience(announcement)],
    ["Published", status !== "draft" && time ? formatMoment(time) : "—"],
    // At noon the day is the same day in every time zone near Cambodia
    ["Last day", announcement.end_date ? formatMoment(`${crmDay(announcement.end_date)}T12:00:00+07:00`).replace(/, [^,]*$/, "") : "No last day"],
    ["Phone alert", announcement.notifications_sent_at ? `Sent ${formatMoment(announcement.notifications_sent_at)}` : announcement.send_notification ? "Not sent yet" : "Off"],
    ["Written by", announcement.created_by?.name ?? "—"],
  ] as const;

  return (
    <Card>
      <CardContent>
        <dl className="space-y-2.5">
          {rows.map(([label, value]) => (
            <div key={label} className="flex items-start justify-between gap-4">
              <dt className="shrink-0 text-muted-foreground">{label}</dt>
              <dd className="min-w-0 text-right tabular-nums wrap-break-word">{value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}

function Readers({ id, stats }: { id: number; stats: AnnouncementStats }) {
  const queryClient = useQueryClient();
  const [kind, setKind] = useState<"remind" | "resend-missing">("remind");
  const [isQuestionOpen, setIsQuestionOpen] = useState(false);

  const alertAgain = useMutation({
    mutationFn: async () => {
      const res = await alertAgainAction(id, kind);
      if (!res.success) throw new Error(res.error);
      return res.data?.sent ?? 0;
    },
    onSuccess: (sent) => {
      toast.success(`${kind === "remind" ? "Reminder sent" : "Sent"} to ${countOf(sent, "employee")}`);
      setIsQuestionOpen(false);
    },
    onError: (err) => toast.error(err.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["announcements", "stats", id] }),
  });

  const ask = (next: typeof kind) => {
    setKind(next);
    setIsQuestionOpen(true);
  };

  return (
    <>
      <p className="tabular-nums">
        <span className="text-2xl font-semibold">{stats.total_viewed.toLocaleString("en-US")}</span>{" "}
        <span className="text-muted-foreground">of {countOf(stats.total_targeted, "employee")}</span>
      </p>

      {stats.can_resend && (
        <div className="space-y-2">
          <Button
            variant="outline"
            className="w-full"
            disabled={!stats.can_remind || stats.total_remindable === 0}
            onClick={() => ask("remind")}
          >
            <BellRing />
            Remind
          </Button>
          <p className="text-xs text-muted-foreground">
            {stats.remind_available_at
              ? `You can remind again after ${formatMoment(stats.remind_available_at)}.`
              : stats.total_remindable === 0
                ? "Everyone with phone alerts turned on has opened it."
                : `Alerts ${countOf(stats.total_remindable, "employee")} who didn't open it yet.`}
          </p>
          {stats.total_missing > 0 && (
            <>
              <Button variant="outline" className="w-full" onClick={() => ask("resend-missing")}>
                <Send />
                Send to missing people
              </Button>
              <p className="text-xs text-muted-foreground">
                {`${countOf(stats.total_missing, "employee")} didn't get it, such as people who joined later.`}
              </p>
            </>
          )}
        </div>
      )}

      {stats.viewers.length === 0 ? (
        <p className="text-muted-foreground">Nobody has opened it yet.</p>
      ) : (
        // Reachable with the keyboard, to scroll it
        <ul tabIndex={0} aria-label="Opened by" className="max-h-96 divide-y overflow-y-auto">
          {stats.viewers.map(({ id: viewId, viewed_at, employee }) => (
            <li key={viewId} className="flex items-center justify-between gap-3 py-2">
              <div className="min-w-0">
                <div className="truncate font-medium">{employee?.full_name ?? "Unknown employee"}</div>
                <div className="truncate text-xs text-muted-foreground">{employee?.department?.name}</div>
              </div>
              <div className="shrink-0 text-xs text-muted-foreground tabular-nums">{formatMoment(viewed_at)}</div>
            </li>
          ))}
        </ul>
      )}

      <DeleteModal
        open={isQuestionOpen}
        onOpenChange={setIsQuestionOpen}
        isDeleting={alertAgain.isPending}
        onConfirm={() => alertAgain.mutate()}
        title={kind === "remind" ? "Send a reminder?" : "Send to missing people?"}
        description={
          kind === "remind"
            ? `${countOf(stats.total_remindable, "employee")} who didn't open it yet ${stats.total_remindable === 1 ? "gets" : "get"} a phone alert right away. You can do this once every 3 hours.`
            : `${countOf(stats.total_missing, "employee")} ${stats.total_missing === 1 ? "gets" : "get"} it now, with a phone alert.`
        }
        confirmText={kind === "remind" ? "Remind" : "Send"}
      />
    </>
  );
}
