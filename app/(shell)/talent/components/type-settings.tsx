"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, RefreshCcw, FolderTree, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { PageHeaderComposed } from "@/components/page-header";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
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
import { TableEmpty } from "@/components/shared/table-empty";
import { TableFilters } from "@/components/shared/table-filters";
import { TableLoading } from "@/components/shared/table-loading";
import { TablePagination } from "@/components/shared/table-pagination";

interface TypeItem {
  id: number;
  ulid: string;
  name: string;
  description?: string;
  is_active?: boolean;
}

type TypePayload = { name: string; description: string; is_active: boolean };
type ActionResult = Promise<{ success: boolean; data?: any; error?: string }>;

interface TypeSettingsProps {
  title: string;
  description: string;
  /** One item in lower case: "quiz type" */
  noun: string;
  /** "quiz types" */
  nounPlural: string;
  queryKey: string;
  managePermission: string;
  namePlaceholder: string;
  /** What an active item can be used for: "Available for new quizzes" */
  activeHint: string;
  /** Said before deleting, after "This cannot be undone" */
  deleteNote: string;
  actions: {
    list: () => ActionResult;
    create: (payload: TypePayload) => ActionResult;
    update: (ulid: string, payload: TypePayload) => ActionResult;
    remove: (ulid: string) => ActionResult;
  };
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Settings page for a simple list of names: job categories, quiz types and assessment types. */
export function TypeSettings({
  title,
  description,
  noun,
  nounPlural,
  queryKey,
  managePermission,
  namePlaceholder,
  activeHint,
  deleteNote,
  actions,
}: TypeSettingsProps) {
  useBreadcrumbs([
    { label: "Home", href: "/" },
    { label: "Talent & Growth" },
    { label: "Settings" },
    { label: title },
  ]);

  const canManage = useAuth().hasPermission(managePermission);
  const queryClient = useQueryClient();

  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selected, setSelected] = useState<TypeItem | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  const { data, isLoading, isFetching, error, refetch } = useQuery<TypeItem[]>({
    queryKey: [queryKey],
    queryFn: async () => {
      const res = await actions.list();
      if (!res.success) throw new Error(res.error);
      return res.data || [];
    },
  });

  const term = search.trim().toLowerCase();
  const items = (data ?? []).filter(
    (item) =>
      item.name.toLowerCase().includes(term) || item.description?.toLowerCase().includes(term)
  );
  const lastPage = Math.max(1, Math.ceil(items.length / perPage));
  // The last item of the last page may just have been deleted
  const currentPage = Math.min(page, lastPage);
  const firstIndex = (currentPage - 1) * perPage;

  const saveMutation = useMutation({
    mutationFn: async (payload: TypePayload) => {
      const res = selected
        ? await actions.update(selected.ulid, payload)
        : await actions.create(payload);
      if (!res.success) throw new Error(res.error);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKey] });
      toast.success(`${capitalize(noun)} ${selected ? "updated" : "created"}.`);
      setFormOpen(false);
    },
    onError: (err) => {
      toast.error(err.message || `Failed to save the ${noun}.`);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (ulid: string) => {
      const res = await actions.remove(ulid);
      if (!res.success) throw new Error(res.error);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKey] });
      toast.success(`${capitalize(noun)} deleted.`);
      setDeleteOpen(false);
    },
    onError: (err) => {
      toast.error(err.message || `Failed to delete the ${noun}.`);
    },
  });

  const openForm = (item: TypeItem | null) => {
    setSelected(item);
    setFormOpen(true);
  };

  const openDelete = (item: TypeItem) => {
    setSelected(item);
    setDeleteOpen(true);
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
            {canManage && (
              <Button onClick={() => openForm(null)}>
                <Plus />
                Add {noun}
              </Button>
            )}
          </>
        }
      />

      <div className="table-container p-4">
        <TableFilters
          search={search}
          onSearchChange={(val) => { setSearch(val); setPage(1); }}
          searchPlaceholder={`Search ${nounPlural}...`}
          hasActiveFilters={search !== ""}
          onClearFilters={() => { setSearch(""); setPage(1); }}
          perPage={perPage}
          onPerPageChange={(val) => { setPerPage(val); setPage(1); }}
        />

        {isLoading ? (
          <TableLoading columns={5} rows={5} />
        ) : error ? (
          <Alert variant="destructive">
            {error.message || `The ${nounPlural} could not be loaded.`}
          </Alert>
        ) : items.length === 0 ? (
          <TableEmpty
            icon={FolderTree}
            title={`No ${nounPlural} found`}
            description={term ? "Nothing matches your search." : undefined}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">#</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Status</TableHead>
                {canManage && (
                  <TableHead className={cn("text-right", stickyActionsClass)}>Actions</TableHead>
                )}
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.slice(firstIndex, firstIndex + perPage).map((item, index) => {
                const isActive = item.is_active !== false;
                return (
                  <TableRow
                    key={item.ulid || item.id}
                    className={cn("tabular-nums", isFetching && "opacity-70")}
                  >
                    <TableCell className="text-muted-foreground">
                      {firstIndex + index + 1}
                    </TableCell>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell
                      className="max-w-96 truncate text-muted-foreground"
                      title={item.description}
                    >
                      {item.description || "—"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={isActive ? "success" : "secondary"}>
                        {isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    {canManage && (
                      <TableCell className={stickyActionsClass}>
                        <div className="flex items-center justify-end gap-1">
                          <ActionButton
                            actionType="edit"
                            tooltip={`Edit ${noun}`}
                            onClick={() => openForm(item)}
                          />
                          <ActionButton
                            actionType="delete"
                            tooltip={`Delete ${noun}`}
                            onClick={() => openDelete(item)}
                          />
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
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

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selected ? "Edit" : "Add"} {noun}
            </DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          <TypeForm
            item={selected}
            submitLabel={selected ? "Save changes" : `Add ${noun}`}
            namePlaceholder={namePlaceholder}
            activeHint={activeHint}
            onSave={saveMutation.mutate}
            onCancel={() => setFormOpen(false)}
            isSaving={saveMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      <DeleteModal
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Delete ${noun}`}
        description={
          <>
            Are you sure you want to delete{" "}
            <strong className="font-medium text-foreground">{selected?.name}</strong>? This cannot
            be undone. {deleteNote}
          </>
        }
        isDeleting={deleteMutation.isPending}
        onConfirm={() => selected && deleteMutation.mutate(selected.ulid)}
        confirmText={`Delete ${noun}`}
      />
    </div>
  );
}

/** Lives inside the dialog, so it starts from `item` each time the dialog opens. */
function TypeForm({
  item,
  submitLabel,
  namePlaceholder,
  activeHint,
  onSave,
  onCancel,
  isSaving,
}: {
  item: TypeItem | null;
  submitLabel: string;
  namePlaceholder: string;
  activeHint: string;
  onSave: (payload: TypePayload) => void;
  onCancel: () => void;
  isSaving: boolean;
}) {
  const [name, setName] = useState(item?.name ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [isActive, setIsActive] = useState(item?.is_active !== false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // An empty description is sent too, otherwise the CRM keeps the old one
    onSave({ name: name.trim(), description: description.trim(), is_active: isActive });
  };

  return (
    <form data-base-ui-swipe-ignore onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="type-name">Name *</Label>
        <Input
          id="type-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={namePlaceholder}
          maxLength={255}
          required
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="type-description">Description</Label>
        <Textarea
          id="type-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      <label className="flex min-h-9 cursor-pointer items-center gap-2.5 pointer-coarse:min-h-11">
        <Checkbox checked={isActive} onCheckedChange={setIsActive} />
        <span>
          <span className="font-medium">Active</span>
          <span className="block text-xs text-muted-foreground">{activeHint}</span>
        </span>
      </label>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSaving}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSaving || !name.trim()}>
          {isSaving && <Loader2 className="animate-spin" />}
          {submitLabel}
        </Button>
      </DialogFooter>
    </form>
  );
}
