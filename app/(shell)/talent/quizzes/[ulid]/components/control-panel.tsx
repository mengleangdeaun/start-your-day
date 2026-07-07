"use client";

import React from "react";
import Link from "next/link";
import { Loader2, Save, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ControlPanelProps {
  questionsCount: number;
  totalPoints: number;
  handleSave: () => void;
  saving: boolean;
}

export function ControlPanel({
  questionsCount,
  totalPoints,
  handleSave,
  saving,
}: ControlPanelProps) {
  return (
    <div className="bg-background border border-border/60 p-5 space-y-5 shadow-xs">
      <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
        Control Panel
      </h2>

      {/* Setup Stats Grid */}
      <div className="grid grid-cols-2 gap-4 bg-muted/20 border border-border/50 p-4 text-center">
        <div>
          <div className="text-2xl font-black text-foreground">{questionsCount}</div>
          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">
            Questions
          </div>
        </div>
        <div className="border-l border-border/50">
          <div className="text-2xl font-black text-foreground">{totalPoints}</div>
          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-1">
            Total Points
          </div>
        </div>
      </div>

      {/* Operations */}
      <div className="flex flex-col gap-2.5 pt-1">
        <Button
          onClick={handleSave}
          disabled={saving}
          className="w-full gap-2 h-10 font-semibold shadow-xs"
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" /> Save Quiz Setup
            </>
          )}
        </Button>

        <Link href="/talent/quizzes" className="w-full">
          <Button variant="outline" className="w-full font-semibold text-xs h-10 gap-1.5">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Quizzes List
          </Button>
        </Link>
      </div>
    </div>
  );
}