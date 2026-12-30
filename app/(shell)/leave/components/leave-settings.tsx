"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, Plus, RefreshCcw } from "lucide-react";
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
import { DialogFormProps, FormDialog } from "@/components/shared/form-dialog";
import { TableEmpty } from "@/components/shared/table-empty";
import { TableFilters } from "@/components/shared/table-filters";
import { TableLoading } from "@/components/shared/table-loading";
import { TablePagination } from "@/components/shared/table-pagination";

interface LeaveSettingsProps<Item, Payload> {
  title: string;
  description: string;
  /** One item in lower case: "leave type" */
  noun: string;
  queryKey: string;
  /** The columns between the name and the status */
  columns: { label: string; cell: (item: Item) => React.ReactNode }[];
  list: () => Promise<{ success: boolean; data?: Item[]; error?: string }>;
  save: (payload: Payload, id?: number) => Promise<{ success: boolean; error?: string }>;
  Form: React.ComponentType<DialogFormProps & { item: Item | null; onSave: (payload: Payload) => void }>;
}

/**
 * The page of leave types and of leave policies. Neither can be deleted here: the employee app
 * stops working for everyone who has a balance or a policy that is gone.
 */
export function LeaveSettings<
  Item extends { id: number; name: string; description?: string | null; status: boolean },
  Payload,
>({ title, description, noun, queryKey, columns, list, save, Form }: LeaveSettingsProps<Item, Payload>) {
  useBreadcrumbs([{ label: "Home", href: "/" }, { label: "HR Settings" }, { label: title }]);

  const queryClient = useQueryClient();
  const nounPlural = title.toLowerCase();

  const [isFormOpen, setIsFormOpen] = useState(false);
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

  const term = search.trim().toLowerCase();
  const items = (data ?? []).filter((item) => item.name.toLowerCase().includes(term));
  const lastPage = Math.max(1, Math.ceil(items.length / perPage));
  const firstIndex = (page - 1) * perPage;

  const saveMutation = useMutation({
    mutationFn: async (payload: Payload) => {
      const res = await save(payload, selected?.id);
      if (!res.success) throw new Error(res.error);
    },
    onSuccess: async () => {
      // The names are also on the other leave pages. Before the dialog closes, or it could be
      // opened again with the old values.
      await queryClient.invalidateQueries({
        predicate: (query) => String(query.queryKey[0]).startsWith("leave-"),
      });
      toast.success(selected ? "Changes saved" : `New ${noun} added`);
      setIsFormOpen(false);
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
            icon={CalendarDays}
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
                <TableHead>Status</TableHead>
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
                  <TableCell>
                    <Badge variant={item.status ? "success" : "secondary"}>
                      {item.status ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell className={stickyActionsClass}>
                    <div className="flex justify-end">
                      <ActionButton actionType="edit" onClick={() => openForm(item)} />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        <TablePagination
          currentPage={page}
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
    </div>
  );
}
