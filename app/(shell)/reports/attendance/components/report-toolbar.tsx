"use client";

import React, { useState } from "react";
import { Download, Loader2, RefreshCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { downloadCsv } from "@/lib/download-csv";
import { formatPeriod, type Period } from "../report";

interface ExportButtonProps {
  label?: string;
  /** Without the dates and ".csv" */
  filename: string;
  period: Period;
  getCsv: () => Promise<{ success: boolean; csvText?: string; error?: string }>;
  disabled?: boolean;
}

export function ExportButton({ label = "Export CSV", filename, period, getCsv, disabled }: ExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const res = await getCsv();
      if (!res.success || !res.csvText) throw new Error(res.error);
      const days = [...new Set([period.start_date, period.end_date])].join("_to_");
      downloadCsv(`${filename}_${days}.csv`, res.csvText);
      toast.success("Report exported");
    } catch (error) {
      toast.error((error instanceof Error && error.message) || "Failed to export the report");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Button variant="outline" onClick={handleExport} disabled={disabled || isExporting}>
      {isExporting ? <Loader2 className="animate-spin" /> : <Download />}
      {label}
    </Button>
  );
}

interface ReportToolbarProps {
  period: Period;
  isFetching: boolean;
  onRefresh: () => void;
  /** Export buttons */
  children: React.ReactNode;
}

/** On phones the date field is in the Filters window, so the dates are written here as well. */
export function ReportToolbar({ period, isFetching, onRefresh, children }: ReportToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
      <p className="font-medium tabular-nums">{formatPeriod(period)}</p>
      <div className="flex flex-wrap gap-2">
        {children}
        <Button variant="outline" onClick={onRefresh} disabled={isFetching}>
          <RefreshCcw className={isFetching ? "animate-spin" : undefined} />
          Refresh
        </Button>
      </div>
    </div>
  );
}
