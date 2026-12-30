"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, RefreshCcw, Settings } from "lucide-react";
import { toast } from "sonner";

import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { cn } from "@/lib/utils";
import { PageHeaderComposed } from "@/components/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  stickyActionsClass,
} from "@/components/ui/table";
import { ActionButton } from "@/components/shared/action-button";
import { DeleteModal } from "@/components/shared/delete-modal";
import { DialogFormProps, FormDialog } from "@/components/shared/form-dialog";
import { TableEmpty } from "@/components/shared/table-empty";
import { TableFilters } from "@/components/shared/table-filters";
import { TableLoading } from "@/components/shared/table-loading";
import { TablePagination } from "@/components/shared/table-pagination";

interface SettingsPageProps<Item, Payload> {
  /** Its group in the menu */
  group?: string;
  title: string;
  description: string;
  /** One item in lower case: "leave type". The title is used for more than one. */
  noun: string;
  queryKey: string;
  /** The columns between the name and the status */
  columns: { label: string; cell: (item: Item) => React.ReactNode }[];
  list: () => Promise<{ success: boolean; data?: Item[]; error?: string }>;
  save: (payload: Payload, id?: number) => Promise<{ success: boolean; error?: string }>;
  /** Leave out where the CRM would also delete or change what uses the item: people can make it inactive instead */
  remove?: (id: number) => Promise<{ success: boolean; error?: string }>;
  /** What happens to the things that use it */
  deleteNote?: string;
  Form: React.ComponentType<DialogFormProps & { item: Item | null; onSave: (payload: Payload) => void }>;
}

/** A page of things that are set up once: a short list that is loaded whole, with a form to add and edit. */
export function SettingsPage<
  Item extends { id: number; name: string; description?: string | null; status?: boolean },
  Payload,
>({ group = "HR Settings", title, description, noun, queryKey, columns, list, save, remove, deleteNote, Form }: SettingsPageProps<Item, Payload>) {
  useBreadcrumbs([{ label: "Home", href: "/" }, { label: group }, { label: title }]);

  const queryClient = useQueryClient();
  const nounPlural = title.toLowerCase();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selected, setSelected] = useState<Item | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  const { data, isLoading, isFetching, error, refetch } = useQuery<Item[]>({
    queryKey: [queryKey],
    queryFn: async () => {
      const res = await list();
      if (!res.success) throw new Error(res.error);
      return res.data ?? [];
    },
  });

  const hasStatus = data?.some((item) => item.status !== undefined);
  const term = search.trim().toLowerCase();
  const items = (data ?? []).filter((item) => item.name.toLowerCase().includes(term));
  const lastPage = Math.max(1, Math.ceil(items.length / perPage));
  // The last item of the last page may just have been deleted
  const currentPage = Math.min(page, lastPage);
  const firstIndex = (currentPage - 1) * perPage;

  const saveMutation = useMutation({
    mutationFn: async (payload: Payload) => {
      const res = await save(payload, selected?.id);
      if (!res.success) throw new Error(res.error);
    },
    onSuccess: async () => {
      // Everything, because other pages show the names too: they load again when they are opened.
      // Before the dialog closes, or it could be opened again with the old values.
      await queryClient.invalidateQueries();
      toast.success(selected ? "Changes saved" : `New ${noun} added`);
      setIsFormOpen(false);
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await remove!(id);
      if (!res.success) throw new Error(res.error);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries();
      toast.success("Deleted");
      setIsDeleteOpen(false);
    },
    onError: (err) => toast.error(err.message),
  });

  const openForm = (item: Item | null) => {
    setSelected(item);
    setIsFormOpen(true);
  };

  return (
    <div className="flex flex-col gap-0">
      <PageHeaderComposed
        title={title}
        description={description}
        actions={
          <>
            <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
              <RefreshCcw className={isFetching ? "animate-spin" : undefined} />
              Refresh
            </Button>
            <Button onClick={() => openForm(null)}>
              <Plus />
              Add {noun}
            </Button>
          </>
        }
      />

      <div className="table-container p-4">
        <TableFilters
          search={search}
          onSearchChange={(value) => { setSearch(value); setPage(1); }}
          searchPlaceholder={`Search ${nounPlural}...`}
          hasActiveFilters={search !== ""}
          onClearFilters={() => { setSearch(""); setPage(1); }}
          perPage={perPage}
          onPerPageChange={(value) => { setPerPage(value); setPage(1); }}
        />

        {error ? (
          <Alert variant="destructive">{error.message}</Alert>
        ) : isLoading ? (
          <TableLoading columns={columns.length + 4} rows={5} />
        ) : items.length === 0 ? (
          <TableEmpty
            icon={Settings}
            title={`No ${nounPlural} found`}
            description={term ? "Nothing matches your search." : undefined}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">#</TableHead>
                <TableHead>Name</TableHead>
                {columns.map(({ label }) => (
                  <TableHead key={label}>{label}</TableHead>
                ))}
                {hasStatus && <TableHead>Status</TableHead>}
                <TableHead className={cn("text-right", stickyActionsClass)}>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.slice(firstIndex, firstIndex + perPage).map((item, index) => (
                <TableRow key={item.id} className={cn("tabular-nums", isFetching && "opacity-70")}>
                  <TableCell className="text-muted-foreground">{firstIndex + index + 1}</TableCell>
                  <TableCell className="max-w-72">
                    <div className="truncate font-medium" title={item.name}>
                      {item.name}
                    </div>
                    {item.description && (
                      <div className="truncate text-xs text-muted-foreground" title={item.description}>
                        {item.description}
                      </div>
                    )}
                  </TableCell>
                  {columns.map(({ label, cell }) => (
                    <TableCell key={label}>{cell(item)}</TableCell>
                  ))}
                  {hasStatus && (
                    <TableCell>
                      <Badge variant={item.status ? "success" : "secondary"}>
                        {item.status ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                  )}
                  <TableCell className={stickyActionsClass}>
                    <div className="flex justify-end gap-1">
                      <ActionButton
                        actionType="edit"
                        aria-label={`Edit ${item.name}`}
                        onClick={() => openForm(item)}
                      />
                      {remove && (
                        <ActionButton
                          actionType="delete"
                          aria-label={`Delete ${item.name}`}
                          onClick={() => {
                            setSelected(item);
                            setIsDeleteOpen(true);
                          }}
                        />
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        <TablePagination
          currentPage={currentPage}
          lastPage={lastPage}
          total={items.length}
          noun={nounPlural}
          onPageChange={setPage}
        />
      </div>

      <FormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        title={`${selected ? "Edit" : "Add"} ${noun}`}
        description={selected?.name ?? description}
      >
        <Form
          item={selected}
          onSave={saveMutation.mutate}
          submitLabel={selected ? "Save changes" : `Add ${noun}`}
          onCancel={() => setIsFormOpen(false)}
          isSaving={saveMutation.isPending}
        />
      </FormDialog>

      {remove && (
        <DeleteModal
          open={isDeleteOpen}
          onOpenChange={setIsDeleteOpen}
          title={`Delete ${noun}`}
          description={
            <>
              Are you sure you want to delete{" "}
              <strong className="font-medium text-foreground">{selected?.name}</strong>? This cannot be undone.{" "}
              {deleteNote}
            </>
          }
          onConfirm={() => selected && deleteMutation.mutate(selected.id)}
          isDeleting={deleteMutation.isPending}
        />
      )}
    </div>
  );
}
