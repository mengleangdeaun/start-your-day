"use client";

import React, { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download, Loader2, Printer } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";

import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { PageHeaderComposed } from "@/components/page-header";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { getBranchCodesAction } from "@/app/actions/organization-actions";

export default function BranchQrPage() {
  return (
    <PermissionGuard permission="manage_branch_qr">
      <BranchQrContent />
    </PermissionGuard>
  );
}

/** The QR code with the name of the branch above it, as one picture */
function makePoster(qr: HTMLCanvasElement, name: string) {
  const poster = document.createElement("canvas");
  poster.width = qr.width;
  poster.height = qr.height + 160;
  const pen = poster.getContext("2d")!;
  // Always black on white: it is made for paper
  pen.fillStyle = "white";
  pen.fillRect(0, 0, poster.width, poster.height);
  pen.fillStyle = "black";
  pen.textAlign = "center";
  pen.font = `600 64px ${getComputedStyle(document.body).fontFamily}`;
  pen.fillText(name, poster.width / 2, 105, poster.width - 80);
  pen.drawImage(qr, 0, 160);
  return poster.toDataURL("image/png");
}

function printPicture(src: string) {
  const frame = document.createElement("iframe");
  frame.hidden = true;
  document.body.append(frame);
  const page = frame.contentDocument!;
  const picture = page.createElement("img");
  picture.style.width = "100%";
  picture.onload = () => {
    frame.contentWindow!.onafterprint = () => frame.remove();
    frame.contentWindow!.print();
  };
  picture.src = src;
  page.body.append(picture);
}

function BranchQrContent() {
  useBreadcrumbs([{ label: "Home", href: "/" }, { label: "HR Settings" }, { label: "Branch QR Codes" }]);

  const [chosen, setChosen] = useState("");
  const qrRef = useRef<HTMLCanvasElement>(null);
  const { data: branches, error } = useQuery({
    queryKey: ["branch-codes"],
    queryFn: async () => {
      const res = await getBranchCodesAction();
      if (!res.success) throw new Error(res.error);
      return res.data ?? [];
    },
  });
  const branch = branches?.find(({ id }) => String(id) === chosen) ?? branches?.[0];

  const download = () => {
    const link = document.createElement("a");
    link.href = makePoster(qrRef.current!, branch!.name);
    link.download = `QR ${branch!.name}.png`;
    link.click();
  };

  return (
    <div className="flex flex-col gap-0">
      <PageHeaderComposed
        title="Branch QR Codes"
        description="Print the code and put it on the wall. Employees scan it to clock in and out."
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
            {/* The employee app reads the branch code and nothing else. The white edge is needed to scan it. */}
            <QRCodeCanvas
              ref={qrRef}
              role="img"
              aria-label={`QR code of ${branch.name}`}
              value={branch.code}
              size={1024}
              level="H"
              marginSize={4}
              className="h-auto! w-full! rounded-lg"
            />
            <p className="text-center text-muted-foreground">Code: {branch.code}</p>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={download}>
                <Download />
                Download
              </Button>
              <Button onClick={() => printPicture(makePoster(qrRef.current!, branch.name))}>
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
