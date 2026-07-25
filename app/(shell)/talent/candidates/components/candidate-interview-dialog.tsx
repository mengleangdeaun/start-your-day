"use client";

import React, { useState, useEffect } from "react";
import { Loader2, Calendar, MapPin, Users, Notebook, Clock } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { DatePicker } from "@/components/shared/date-picker";
import { TimePicker } from "@/components/shared/time-picker";
import { Application, InterviewPayload } from "../types";

interface CandidateInterviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  app: Application | null;
  interview: any | null; // The interview being edited, if any
  employees: any[]; // Active employees for the interviewer list
  onSave: (payload: InterviewPayload & { candidateUlid: string }) => void;
  isSaving: boolean;
}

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
        setDate(d.toISOString().split("T")[0]);
        setTime(d.toTimeString().slice(0, 5));
        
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
      <DialogContent className="sm:max-w-md flex flex-col p-0 overflow-hidden">
        <DialogHeader className="px-6 py-5 border-b shrink-0 bg-muted/10">
          <DialogTitle>
            {interview ? "Reschedule / Manage Interview" : "Schedule Interview"}
          </DialogTitle>
          {app && (
            <p className="text-xs text-muted-foreground mt-1">
              Candidate: <strong className="text-foreground">{app.candidate?.full_name}</strong>
            </p>
          )}
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col">
          <ScrollArea className="max-h-[60vh]">
            <div className="space-y-5 px-6 mb-6">
              
              {/* Date & Time Picker */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" /> Date *
                  </Label>
                  <DatePicker
                    value={date}
                    onChange={(val) => setDate(val)}
                    placeholder="Select date..."
                    className="h-8 text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> Time *
                  </Label>
                  <TimePicker
                    value={time}
                    onChange={(val) => setTime(val)}
                    className="h-8 text-xs rounded-none"
                  />
                </div>
              </div>

              {/* Location / Meeting Link */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" /> Location / Meeting Link
                </Label>
                <Input 
                  placeholder="e.g. Zoom Link or Office Room A" 
                  value={location} 
                  onChange={(e) => setLocation(e.target.value)} 
                  className="h-8 text-xs rounded-none"
                />
              </div>

              {/* Interviewers Select Widget (Scope-specific layout) */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" /> Interviewers *
                </Label>

                <div className="border border-input overflow-hidden bg-card rounded-none">
                  {/* Search filter inside card */}
                  <div className="p-2 border-b border-border/50 bg-muted/10">
                    <Input
                      type="text"
                      placeholder="Search interviewer name..."
                      value={interviewerSearch}
                      onChange={(e) => setInterviewerSearch(e.target.value)}
                      className="h-8 text-xs placeholder:text-muted-foreground rounded-none"
                    />
                  </div>

                  <ScrollArea className="h-44 px-3 py-2">
                    {filteredEmployees.length === 0 ? (
                      <div className="text-xs text-muted-foreground text-center py-4">No interviewers found.</div>
                    ) : (
                      <div className="space-y-2.5">
                        <div className="flex items-center space-x-2 pb-1.5 border-b border-border/30">
                          <Checkbox
                            id="select-all-interviewers"
                            checked={filteredEmployees.length > 0 && interviewerIds.length === filteredEmployees.length}
                            onCheckedChange={handleSelectAllInterviewers}
                          />
                          <Label htmlFor="select-all-interviewers" className="text-xs cursor-pointer font-bold text-primary">
                            Select All ({filteredEmployees.length})
                          </Label>
                        </div>

                        {filteredEmployees.map((emp) => (
                          <div key={emp.id} className="flex items-center space-x-2">
                            <Checkbox 
                              id={`emp-${emp.id}`} 
                              checked={interviewerIds.includes(emp.id)}
                              onCheckedChange={() => toggleInterviewer(emp.id)}
                            />
                            <Label htmlFor={`emp-${emp.id}`} className="text-xs cursor-pointer font-medium">
                              {emp.name || emp.full_name}
                            </Label>
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </div>

                {interviewerIds.length > 0 ? (
                  <span className="text-[10px] text-primary font-semibold">
                    Selected {interviewerIds.length} interviewer(s)
                  </span>
                ) : (
                  <span className="text-[10px] text-destructive">Please select at least one interviewer.</span>
                )}
              </div>

              {/* Interview Status (Reschedule mode) */}
              {interview && (
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground">Interview Status</Label>
                  <SearchableSelect 
                    value={status}
                    onChange={(val) => setStatus(val || "scheduled")}
                    options={[
                      { value: "scheduled", label: "Scheduled" },
                      { value: "completed", label: "Completed" },
                      { value: "cancelled", label: "Cancelled" },
                    ]}
                    allowClear={false}
                    className="rounded-none"
                  />
                </div>
              )}

              {/* Interview Notes */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                  <Notebook className="h-3.5 w-3.5" /> Interview Notes
                </Label>
                <Textarea 
                  placeholder="Add details, questions, or requirements..." 
                  value={notes} 
                  onChange={(e) => setNotes(e.target.value)} 
                  className="min-h-[80px] text-xs rounded-none"
                />
              </div>

            </div>
          </ScrollArea>

          <DialogFooter className="px-6 py-4 border-t shrink-0 gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving} className="rounded-none">
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving || interviewerIds.length === 0} className="rounded-none">
              {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {interview ? "Save Changes" : "Schedule Interview"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default CandidateInterviewDialog;