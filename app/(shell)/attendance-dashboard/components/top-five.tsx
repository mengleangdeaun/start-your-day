"use client";

import React, { useState } from "react";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmployeeAvatar } from "@/components/shared/employee-avatar";
import { SearchableSelect } from "@/components/shared/searchable-select";

import { type BoardKey, type PeriodSummary, boards, formatScore } from "../attendance-dashboard";

export function TopFive({ summary }: { summary?: PeriodSummary }) {
  const [board, setBoard] = useState<BoardKey>("performance");
  const people = summary?.boards[board] ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Top five</CardTitle>
        <CardDescription>
          {board === "performance"
            ? "100 points for each day present, minus 1 for each minute late"
            : "All the time in this period together"}
        </CardDescription>
        <CardAction>
          <div className="w-44">
            <SearchableSelect
              options={boards.map(({ key, label }) => ({ value: key, label }))}
              value={board}
              onChange={(value) => setBoard(value as BoardKey)}
              allowClear={false}
            />
          </div>
        </CardAction>
      </CardHeader>
      <CardContent>
        {!summary ? (
          <div className="space-y-3">
            {boards.slice(0, 5).map(({ key }) => (
              <Skeleton key={key} className="h-10" />
            ))}
          </div>
        ) : people.length === 0 ? (
          <p className="py-12 text-center text-muted-foreground">Nobody in this period.</p>
        ) : (
          <ol className="divide-y">
            {people.map((person, index) => (
              <li key={person.employee_id} className="flex items-center gap-3 py-2.5 tabular-nums">
                <span className="w-4 text-muted-foreground">{index + 1}</span>
                <EmployeeAvatar name={person.full_name} src={person.profile_image_url} />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium">{person.full_name}</div>
                  <div className="truncate text-xs text-muted-foreground">
                    {person.employee_id}, came on {person.present_days} {person.present_days === 1 ? "day" : "days"}
                  </div>
                </div>
                <span className="shrink-0 font-medium">{formatScore(board, person.score)}</span>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
