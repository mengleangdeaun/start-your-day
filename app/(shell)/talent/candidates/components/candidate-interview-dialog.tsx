"use client";

import React, { useState, useEffect } from "react";
import { format } from "date-fns";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { DatePicker } from "@/components/shared/date-picker";
import { TimePicker } from "@/components/shared/time-picker";
import { Application, InterviewPayload, interviewStatusConfig, toOptions } from "../types";

interface CandidateInterviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  app: Application | null;
  interview: any | null; // The interview being edited, if any
  employees: any[]; // Active employees for the interviewer list
  onSave: (payload: InterviewPayload & { candidateUlid: string }) => void;
  isSaving: boolean;
}

const interviewerRowClass =
  "flex min-h-9 cursor-pointer items-center gap-2.5 rounded-lg px-2 hover:bg-accent pointer-coarse:min-h-11";

export function CandidateInterviewDialog({
  open,
  onOpenChange,
  app,
  interview,
  employees,
  onSave,
  isSaving,
}: CandidateInterviewDialogProps) {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("10:00");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState("scheduled");
  const [interviewerIds, setInterviewerIds] = useState<number[]>([]);
  const [interviewerSearch, setInterviewerSearch] = useState("");

  useEffect(() => {
    if (open) {
      if (interview) {
        const d = new Date(interview.interview_date);
        setDate(format(d, "yyyy-MM-dd"));
        setTime(format(d, "HH:mm"));
        setLocation(interview.location_or_link || "");
        setNotes(interview.notes || "");
        setStatus(interview.status || "scheduled");
        setInterviewerIds(interview.interviewers?.map((i: any) => i.id) || []);
      } else {
        setDate("");
        setTime("10:00");
        setLocation("");
        setNotes("");
        setStatus("scheduled");
        setInterviewerIds([]);
      }
      setInterviewerSearch("");
    }
  }, [open, interview]);

  const filteredEmployees = employees.filter((emp) => {
    const name = (emp.name || emp.full_name || "").toLowerCase();
    const search = interviewerSearch.toLowerCase();
    return name.includes(search);
  });

  const toggleInterviewer = (id: number) => {
    setInterviewerIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSelectAllInterviewers = (checked: boolean) => {
    if (checked) {
      const allIds = filteredEmployees.map((e) => e.id);
      setInterviewerIds(Array.from(new Set([...interviewerIds, ...allIds])));
    } else {
      const filteredSet = new Set(filteredEmployees.map((e) => e.id));
      setInterviewerIds(interviewerIds.filter((id) => !filteredSet.has(id)));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!app || !date || interviewerIds.length === 0) return;

    // Combine date and time into ISO string
    const combinedDate = new Date(`${date}T${time}:00`);

    onSave({
      ulid: interview?.ulid,
      job_application_id: app.id,
      candidateUlid: app.ulid,
      interview_date: combinedDate.toISOString(),
      location_or_link: location,
      notes,
      interviewer_ids: interviewerIds,
      status: interview ? status : "scheduled",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90svh] flex-col gap-0 p-0">
        <DialogHeader className="border-b p-5 pr-12">
          <DialogTitle>{interview ? "Edit interview" : "Schedule interview"}</DialogTitle>
          {app && <DialogDescription>{app.candidate?.full_name}</DialogDescription>}
        </DialogHeader>

        <form data-base-ui-swipe-ignore onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Date *</Label>
                <DatePicker value={date} onChange={setDate} placeholder="Select date..." />
              </div>
              <div className="space-y-1.5">
                <Label>Time *</Label>
                <TimePicker value={time} onChange={setTime} />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="interview-location">Location or meeting link</Label>
              <Input
                id="interview-location"
                placeholder="e.g. Zoom link or office room A"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="interviewer-search">Interviewers *</Label>
              <Input
                id="interviewer-search"
                placeholder="Search by name..."
                value={interviewerSearch}
                onChange={(e) => setInterviewerSearch(e.target.value)}
              />
              <div className="h-44 overflow-y-auto rounded-lg bg-muted p-1">
                {filteredEmployees.length === 0 ? (
                  <p className="py-6 text-center text-muted-foreground">No interviewers found.</p>
                ) : (
                  <>
                    <label className={interviewerRowClass}>
                      <Checkbox
                        checked={filteredEmployees.every((emp) => interviewerIds.includes(emp.id))}
                        onCheckedChange={handleSelectAllInterviewers}
                      />
                      <span className="font-medium">Select all ({filteredEmployees.length})</span>
                    </label>
                    {filteredEmployees.map((emp) => (
                      <label key={emp.id} className={interviewerRowClass}>
                        <Checkbox
                          checked={interviewerIds.includes(emp.id)}
                          onCheckedChange={() => toggleInterviewer(emp.id)}
                        />
                        {emp.name || emp.full_name}
                      </label>
                    ))}
                  </>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {interviewerIds.length > 0
                  ? `${interviewerIds.length} selected`
                  : "Choose at least one interviewer."}
              </p>
            </div>

            {interview && (
              <div className="space-y-1.5">
                <Label htmlFor="interview-status">Status</Label>
                <SearchableSelect
                  id="interview-status"
                  value={status}
                  onChange={(val) => setStatus(val || "scheduled")}
                  options={toOptions(interviewStatusConfig)}
                  allowClear={false}
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="interview-notes">Notes</Label>
              <Textarea
                id="interview-notes"
                placeholder="Add details, questions, or requirements..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="min-h-20"
              />
            </div>
          </div>

          <DialogFooter className="border-t px-5 py-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving || !date || interviewerIds.length === 0}>
              {isSaving && <Loader2 className="animate-spin" />}
              {interview ? "Save changes" : "Schedule interview"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
