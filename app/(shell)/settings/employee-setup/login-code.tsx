"use client";

import React from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Copy, Download, FileDown, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { downloadFile } from "@/lib/download-csv";
import { getLoginLinkAction } from "@/app/actions/employee-setup-actions";

import type { EmployeeSetup } from "./employee-setup";
import { drawLoginQr, loginFileName, makeLoginPdf } from "./login-sheet";

export async function downloadLoginPdf(employee: EmployeeSetup) {
  const res = await getLoginLinkAction(employee.ulid);
  if (!res.success) throw new Error(res.error);
  downloadFile(loginFileName(employee, "pdf"), await makeLoginPdf(employee, res.data!));
}

/** The login QR code of one employee, for inside a FormDialog */
export function LoginCode({ employee }: { employee: EmployeeSetup }) {
  const { data, error } = useQuery({
    queryKey: ["login-code", employee.ulid],
    queryFn: async () => {
      const res = await getLoginLinkAction(employee.ulid);
      if (!res.success) throw new Error(res.error);
      const link = res.data!;
      return { link, picture: (await drawLoginQr(link)).toDataURL("image/png") };
    },
    // The code works like a password, so it isn't kept after the window closes
    gcTime: 0,
    retry: false,
  });
  const pdf = useMutation({
    mutationFn: async () => downloadFile(loginFileName(employee, "pdf"), await makeLoginPdf(employee, data!.link)),
    onError: () => toast.error("Failed to make the PDF"),
  });

  const copy = () =>
    navigator.clipboard.writeText(data!.link).then(
      () => toast.success("Link copied"),
      () => toast.error("Failed to copy the link")
    );
  const savePicture = async () =>
    downloadFile(loginFileName(employee, "png"), await (await fetch(data!.picture)).blob());

  return (
    <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
      {error ? (
        <Alert variant="destructive">{error.message}</Alert>
      ) : data ? (
        // eslint-disable-next-line @next/next/no-img-element -- made in the browser
        <img
          src={data.picture}
          alt={`Login QR code of ${employee.full_name}`}
          className="mx-auto w-full max-w-72 rounded-lg border"
        />
      ) : (
        <div className="mx-auto flex aspect-square w-full max-w-72 items-center justify-center rounded-lg border">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      )}
      {data && ["localhost", "127.0.0.1"].includes(new URL(data.link).hostname) && (
        <Alert variant="destructive">This is a test link. It only works on this computer, not on phones.</Alert>
      )}
      <Alert>
        Anyone who scans this code can sign in as {employee.full_name}. Give it only to them.
      </Alert>
      <div className="grid gap-2 sm:grid-cols-3">
        <Button variant="outline" disabled={!data} onClick={copy}>
          <Copy />
          Copy link
        </Button>
        <Button variant="outline" disabled={!data} onClick={savePicture}>
          <Download />
          Picture
        </Button>
        <Button disabled={!data || pdf.isPending} onClick={() => pdf.mutate()}>
          {pdf.isPending ? <Loader2 className="animate-spin" /> : <FileDown />}
          PDF
        </Button>
      </div>
    </div>
  );
}
