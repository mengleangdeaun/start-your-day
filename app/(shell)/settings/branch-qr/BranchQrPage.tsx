"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download, Loader2, Printer } from "lucide-react";

import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { PageHeaderComposed } from "@/components/page-header";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { getBranchCodesAction } from "@/app/actions/organization-actions";

import { drawPoster, printPoster } from "./poster";

export default function BranchQrPage() {
  return (
    <PermissionGuard permission="manage_branch_qr">
      <BranchQrContent />
    </PermissionGuard>
  );
}

function BranchQrContent() {
  useBreadcrumbs([{ label: "Home", href: "/" }, { label: "HR Settings" }, { label: "Branch QR Codes" }]);

  const [chosen, setChosen] = useState("");
  const { data: branches, error } = useQuery({
    queryKey: ["branch-codes"],
    queryFn: async () => {
      const res = await getBranchCodesAction();
      if (!res.success) throw new Error(res.error);
      return res.data ?? [];
    },
  });
  const branch = branches?.find(({ id }) => String(id) === chosen) ?? branches?.[0];

  const { data: poster, error: posterError } = useQuery({
    queryKey: ["branch-poster", branch?.name, branch?.code],
    queryFn: () => drawPoster(branch!),
    enabled: Boolean(branch),
  });

  const download = () => {
    const link = document.createElement("a");
    link.href = poster!;
    link.download = `QR ${branch!.name}.png`;
    link.click();
  };

  return (
    <div className="flex flex-col gap-0">
      <PageHeaderComposed
        title="Branch QR Codes"
        description="Print the poster and put it on the wall. Employees scan it to clock in and out."
      />

      <div className="table-container p-4">
        {error ? (
          <Alert variant="destructive">{error.message}</Alert>
        ) : !branches ? (
          <Loader2 className="mx-auto my-20 size-6 animate-spin text-muted-foreground" />
        ) : !branch ? (
          <p className="py-10 text-center text-muted-foreground">There are no active branches.</p>
        ) : (
          <div className="mx-auto max-w-sm space-y-5 py-4">
            <div className="space-y-1.5">
              <Label htmlFor="qr-branch">Branch</Label>
              <SearchableSelect
                id="qr-branch"
                options={branches.map(({ id, name }) => ({ value: String(id), label: name }))}
                value={String(branch.id)}
                onChange={setChosen}
                allowClear={false}
              />
            </div>
            {posterError ? (
              <Alert variant="destructive">Failed to make the poster. Reload the page.</Alert>
            ) : poster ? (
              // eslint-disable-next-line @next/next/no-img-element -- made in the browser
              <img
                src={poster}
                alt={`Poster with the QR code of ${branch.name}. Code: ${branch.code}`}
                className="w-full rounded-lg border"
              />
            ) : (
              <div className="flex aspect-[210/297] items-center justify-center rounded-lg border">
                <Loader2 className="size-6 animate-spin text-muted-foreground" />
              </div>
            )}
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" disabled={!poster} onClick={download}>
                <Download />
                Download
              </Button>
              <Button disabled={!poster} onClick={() => poster && printPoster(poster)}>
                <Printer />
                Print
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
