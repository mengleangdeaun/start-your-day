"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Megaphone, Plus } from "lucide-react";
import { toast } from "sonner";

import {
  deleteAnnouncementAction,
  getAnnouncementsAction,
  showAnnouncementAction,
} from "@/app/actions/announcement-actions";
import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { cn } from "@/lib/utils";
import { PageHeaderComposed } from "@/components/page-header";
import { ActionButton } from "@/components/shared/action-button";
import { DeleteModal } from "@/components/shared/delete-modal";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { TableEmpty } from "@/components/shared/table-empty";
import { TableFilters } from "@/components/shared/table-filters";
import { TableLoading } from "@/components/shared/table-loading";
import { TablePagination } from "@/components/shared/table-pagination";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  stickyActionsClass,
} from "@/components/ui/table";

import {
  type Announcement,
  announcementTitle,
  announcementTypes,
  describeAudience,
  formatMoment,
  publishTime,
  statusBadges,
  statusOf,
  statusOptions,
} from "./announcements";

export default function AnnouncementsPage() {
  return (
    <PermissionGuard permission="manage_announcements">
      <AnnouncementsContent />
    </PermissionGuard>
  );
}

type Task = "show" | "hide" | "delete";

function AnnouncementsContent() {
  useBreadcrumbs([{ label: "Home", href: "/" }, { label: "Announcements" }]);

  const router = useRouter();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [question, setQuestion] = useState<{ task: Task; announcement: Announcement } | null>(null);
  const [isQuestionOpen, setIsQuestionOpen] = useState(false);

  const { data, isLoading, isFetching, error } = useQuery({
    queryKey: ["announcements", search, status, page, perPage],
    queryFn: async () => {
      const res = await getAnnouncementsAction({ search, status, page, per_page: perPage });
      if (!res.success) throw new Error(res.error);
      return res.data!;
    },
    placeholderData: keepPreviousData,
  });
  // Deleting the last one of a page leaves that page empty
  if (data && !isFetching && page > data.last_page) setPage(data.last_page);

  const change = useMutation({
    mutationFn: async ({ task, announcement }: { task: Task; announcement: Announcement }) => {
      const res =
        task === "delete"
          ? await deleteAnnouncementAction(announcement.id)
          : await showAnnouncementAction(announcement.id, task === "show");
      if (!res.success) throw new Error(res.error);
    },
    onSuccess: (_, { task }) => {
      toast.success({ show: "Announcement shown again", hide: "Announcement hidden", delete: "Announcement deleted" }[task]);
      setIsQuestionOpen(false);
    },
    onError: (err) => toast.error(err.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["announcements"] }),
  });

  const ask = (task: Task, announcement: Announcement) => {
    setQuestion({ task, announcement });
    setIsQuestionOpen(true);
  };

  const rows = data?.data ?? [];

  return (
    <div>
      <PageHeaderComposed
        title="Announcements"
        description="News for employees, shown in their app."
        actions={
          <Button nativeButton={false} render={<Link href="/announcements/new" />}>
            <Plus />
            New announcement
          </Button>
        }
      />

      <div className="table-container p-4">
        <TableFilters
          search={search}
          onSearchChange={(value) => { setSearch(value); setPage(1); }}
          searchPlaceholder="Search announcements..."
          hasActiveFilters={Boolean(search || status)}
          onClearFilters={() => { setSearch(""); setStatus(""); setPage(1); }}
          perPage={perPage}
          onPerPageChange={(value) => { setPerPage(value); setPage(1); }}
        >
          <div className="w-40">
            <SearchableSelect
              options={[{ value: "", label: "All statuses" }, ...statusOptions]}
              value={status}
              onChange={(value) => { setStatus(value); setPage(1); }}
              placeholder="All statuses"
            />
          </div>
        </TableFilters>

        {error ? (
          <Alert variant="destructive">{error.message}</Alert>
        ) : isLoading ? (
          <TableLoading columns={6} rows={5} />
        ) : rows.length === 0 ? (
          <TableEmpty
            icon={Megaphone}
            title="No announcements found"
            description={search || status ? "Try another search or status." : "Write the first one for your employees."}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>For</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Published</TableHead>
                <TableHead className="text-right">Opened by</TableHead>
                <TableHead className={cn("text-right", stickyActionsClass)}>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((announcement) => {
                const status = statusOf(announcement);
                const time = status === "draft" ? null : publishTime(announcement);
                const title = announcementTitle(announcement);
                const address = `/announcements/${announcement.id}`;

                return (
                  <TableRow key={announcement.id} className={cn("tabular-nums", isFetching && "opacity-70")}>
                    <TableCell className="max-w-80">
                      <Link href={address} title={title} className="block truncate font-medium underline-offset-4 hover:underline">
                        {title}
                      </Link>
                      <div className="text-xs text-muted-foreground">
                        {(announcementTypes[announcement.type] ?? announcementTypes.info).label}
                      </div>
                    </TableCell>
                    <TableCell>{describeAudience(announcement)}</TableCell>
                    <TableCell>
                      <Badge variant={statusBadges[status].variant}>{statusBadges[status].label}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{time ? formatMoment(time) : "—"}</TableCell>
                    <TableCell className="text-right">{announcement.views_count}</TableCell>
                    <TableCell className={stickyActionsClass}>
                      <div className="flex items-center justify-end gap-1">
                        <ActionButton actionType="view" onClick={() => router.push(address)} />
                        <ActionButton actionType="edit" onClick={() => router.push(`${address}/edit`)} />
                        {(status === "live" || status === "scheduled") && (
                          <ActionButton actionType="hide" onClick={() => ask("hide", announcement)} />
                        )}
                        {status === "hidden" && (
                          <ActionButton actionType="show" onClick={() => ask("show", announcement)} />
                        )}
                        <ActionButton actionType="delete" onClick={() => ask("delete", announcement)} />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}

        <TablePagination
          currentPage={data?.current_page ?? 1}
          lastPage={data?.last_page ?? 1}
          total={data?.total}
          noun="announcements"
          onPageChange={setPage}
        />
      </div>

      <DeleteModal
        open={isQuestionOpen}
        onOpenChange={setIsQuestionOpen}
        isDeleting={change.isPending}
        onConfirm={() => question && change.mutate(question)}
        {...(question && describe(question.task, question.announcement))}
      />
    </div>
  );
}

function describe(task: Task, announcement: Announcement) {
  const title = <strong className="font-medium text-foreground">{announcementTitle(announcement)}</strong>;

  if (task === "delete") {
    return {
      title: "Delete announcement",
      description: <>Delete {title}? Employees can&apos;t see it any more. This action cannot be undone.</>,
      confirmText: "Delete",
    };
  }

  const time = publishTime(announcement);
  const isWaiting = Boolean(time && time > new Date());
  if (task === "hide") {
    return {
      title: "Hide announcement",
      description: isWaiting ? (
        <>{title}{" doesn't go out until you show it again."}</>
      ) : (
        <>
          Employees can&apos;t see {title} any more.
          {announcement.send_notification && " If you show it again later, everyone gets the phone alert again."}
        </>
      ),
      confirmText: "Hide",
    };
  }
  return {
    title: "Show announcement again",
    description: isWaiting ? (
      <>{title} goes out on {formatMoment(time!)}.</>
    ) : announcement.send_notification ? (
      <>
        Everyone {title} is for gets the phone alert again, right away.
        {announcement.send_telegram && " It is also posted in the Telegram group again."} To avoid this, turn off the
        phone alert under Edit first.
      </>
    ) : (
      <>Employees can see {title} again. No phone alert is sent.</>
    ),
    confirmText: "Show again",
  };
}
