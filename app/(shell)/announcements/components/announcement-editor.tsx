"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  getAnnouncementAction,
  getAnnouncementStatsAction,
  publishAnnouncementAction,
  saveAnnouncementAction,
} from "@/app/actions/announcement-actions";
import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { PageHeaderComposed } from "@/components/page-header";
import { DeleteModal } from "@/components/shared/delete-modal";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { Alert } from "@/components/ui/alert";

import {
  type Announcement,
  type AnnouncementPayload,
  type AnnouncementStats,
  type AnnouncementValues,
  alertsOnSave,
  countOf,
  formatMoment,
  publishTime,
} from "../announcements";
import { type SaveKind, AnnouncementForm } from "./announcement-form";

/** Without an id it writes a new announcement. */
export default function AnnouncementEditorPage({ id }: { id?: number }) {
  return (
    <PermissionGuard permission="manage_announcements">
      {id ? <LoadedEditor id={id} /> : <Editor />}
    </PermissionGuard>
  );
}

function LoadedEditor({ id }: { id: number }) {
  const { data, error } = useQuery({
    queryKey: ["announcement-edit", id],
    queryFn: async () => {
      const res = await getAnnouncementAction(id);
      if (!res.success) throw new Error(res.error);
      return res.data!;
    },
    // The form must start with what is saved now, never with an older copy
    gcTime: 0,
  });

  if (error) return <Alert variant="destructive">{error.message}</Alert>;
  if (!data) return <Loader2 className="mx-auto my-32 size-6 animate-spin text-muted-foreground" />;
  return <Editor initial={data} />;
}

type Question =
  | { kind: "publish"; id: number; time: Date | null; stats: AnnouncementStats }
  | { kind: "save"; save: () => void; telegram: boolean };

function Editor({ initial }: { initial?: Announcement }) {
  useBreadcrumbs([
    { label: "Home", href: "/" },
    { label: "Announcements", href: "/announcements" },
    { label: initial ? "Edit" : "New" },
  ]);

  const router = useRouter();
  const queryClient = useQueryClient();
  const [record, setRecord] = useState(initial);
  // The form starts again from each saved draft, so that its files are not sent twice
  const [version, setVersion] = useState(0);
  const [saving, setSaving] = useState<SaveKind | null>(null);
  const [question, setQuestion] = useState<Question | null>(null);
  const [isQuestionOpen, setIsQuestionOpen] = useState(false);

  const ask = (next: Question) => {
    setQuestion(next);
    setIsQuestionOpen(true);
  };

  const finish = (message: string) => {
    toast.success(message);
    router.push("/announcements");
  };

  /**
   * Shows the error when one step fails. What was saved before that stays saved.
   * After `finish` the buttons stay off while the list opens, or a second press would save it twice.
   */
  const run = async (kind: SaveKind, work: () => Promise<void>) => {
    setSaving(kind);
    try {
      await work();
    } catch (err) {
      toast.error((err instanceof Error && err.message) || "Something went wrong. Please try again.");
      setSaving(null);
    } finally {
      queryClient.invalidateQueries({ queryKey: ["announcements"] });
    }
  };

  const send = async (payload: AnnouncementPayload, files: FormData) => {
    const res = await saveAnnouncementAction(payload, record?.id, files);
    if (!res.success || !res.data) throw new Error(res.error);
    return res.data;
  };

  const handleSave = (kind: SaveKind, values: AnnouncementValues, payload: AnnouncementPayload, files: FormData) => {
    if (kind === "save") {
      const save = () =>
        run(kind, async () => {
          await send(payload, files);
          finish("Announcement saved");
        });
      if (record && alertsOnSave(values, record)) ask({ kind, save, telegram: Boolean(payload.send_telegram) });
      else save();
      return;
    }

    run(kind, async () => {
      const saved = await send(payload, files);
      if (kind === "draft") return finish("Draft saved");

      setRecord(saved);
      setVersion((before) => before + 1);
      const stats = await getAnnouncementStatsAction(saved.id);
      // Reloading the page then opens the draft. Not earlier: Next.js drops requests that are still
      // running when the address changes.
      window.history.replaceState(null, "", `/announcements/${saved.id}/edit`);
      if (!stats.success || !stats.data) throw new Error(stats.error);
      if (stats.data.total_targeted === 0) throw new Error("Nobody would get this. Choose other people. It is saved as a draft.");
      setSaving(null);
      ask({ kind, id: saved.id, time: publishTime(saved), stats: stats.data });
    });
  };

  const handleConfirm = () => {
    if (question?.kind === "save") return question.save();
    if (!question) return;
    run("publish", async () => {
      const res = await publishAnnouncementAction(question.id);
      if (!res.success) throw new Error(res.error);
      finish(question.time ? "Announcement scheduled" : "Announcement published");
    });
  };

  return (
    <div>
      <PageHeaderComposed
        title={record ? "Edit Announcement" : "New Announcement"}
        description="News for employees, shown in their app."
      />
      <AnnouncementForm key={version} record={record} saving={saving} onSave={handleSave} />
      <DeleteModal
        open={isQuestionOpen}
        onOpenChange={setIsQuestionOpen}
        isDeleting={Boolean(saving)}
        onConfirm={handleConfirm}
        {...(question && describe(question, record))}
      />
    </div>
  );
}

function describe(question: Question, record?: Announcement) {
  if (question.kind === "save") {
    return {
      title: "Send the phone alert?",
      description: `Saving this sends a phone alert to everyone it is for, right away.${
        question.telegram ? " It is also posted in the Telegram group." : ""
      }`,
      confirmText: "Save and send",
    };
  }

  const { time, stats } = question;
  const people = countOf(stats.total_targeted, "employee");
  const lines = [
    time ? `It goes out on ${formatMoment(time)}.` : "They can see it right away.",
    record?.send_notification
      ? `${countOf(stats.total_push_enabled, "of them has", "of them have")} phone alerts turned on. The others see it when they open the app.`
      : "No phone alert is sent. They see it when they open the app.",
  ];
  if (record?.send_telegram) lines.push("It is also posted in the Telegram group.");
  lines.push("If you cancel, it stays saved as a draft.");

  return {
    title: `${time ? "Schedule" : "Send"} to ${people}?`,
    description: lines.map((line) => <p key={line}>{line}</p>),
    confirmText: time ? "Schedule" : "Send",
  };
}
