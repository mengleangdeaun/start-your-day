"use client";

import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { type PeriodSummary, hourRows, statusRows, weekdays } from "../attendance-dashboard";

const views = [
  { value: "in", label: "Clock in", note: "How many times people clocked in, per hour" },
  { value: "out", label: "Clock out", note: "How many times people clocked out, per hour" },
  { value: "status", label: "Status", note: "How many times each status was given. A stronger colour means more, row by row" },
];

/** The colour only helps to see the busy times: the number is in each cell. */
export function WeekdayTable({ summary }: { summary?: PeriodSummary }) {
  const [view, setView] = useState("in");
  const { label, note } = views.find(({ value }) => value === view)!;
  const rows = !summary
    ? []
    : view === "status"
      ? statusRows(summary.statuses)
      : hourRows(view === "in" ? summary.clock_in : summary.clock_out);
  // Absent happens far more often than the rest, so each status has its own scale
  const most = view === "status" ? 0 : Math.max(...rows.flatMap(({ counts }) => counts));

  return (
    <Card>
      <CardHeader>
        <CardTitle>By weekday</CardTitle>
        <CardDescription>{note}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Tabs value={view} onValueChange={(value) => setView(String(value))}>
          <TabsList>
            {views.map(({ value, label }) => (
              <TabsTrigger key={value} value={value}>
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        {!summary ? (
          <Skeleton className="h-72" />
        ) : rows.length === 0 ? (
          <p className="py-12 text-center text-muted-foreground">Nothing in this period.</p>
        ) : (
          <table className="w-full table-fixed border-separate border-spacing-0.5 text-center text-xs tabular-nums">
            <caption className="sr-only">
              {label}: {note}
            </caption>
            <thead>
              <tr>
                <td className="w-16 sm:w-20" />
                {weekdays.map((day) => (
                  <th key={day} scope="col" abbr={day} className="pb-1 font-medium text-muted-foreground">
                    {day.slice(0, 3)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ label, counts }) => (
                <tr key={label}>
                  <th scope="row" className="pr-2 text-left font-normal text-muted-foreground">
                    {label}
                  </th>
                  {counts.map((count, index) => (
                    <td
                      key={weekdays[index]}
                      className="h-7 rounded-sm bg-muted"
                      style={
                        count
                          ? { backgroundColor: `color-mix(in srgb, var(--info) ${8 + (count / (most || Math.max(...counts))) * 37}%, transparent)` }
                          : undefined
                      }
                    >
                      {count || <span className="sr-only">0</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </CardContent>
    </Card>
  );
}
