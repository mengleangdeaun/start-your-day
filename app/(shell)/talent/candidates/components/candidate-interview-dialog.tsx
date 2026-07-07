import React, { useState, useEffect } from "react";
import { Loader2, Calendar, MapPin, Users, Notebook } from "lucide-react";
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
import { FormSelect } from "@/components/form-select";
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

  useEffect(() => {
    if (open) {
      if (interview) {
        const d = new Date(interview.interview_date);
        // Format YYYY-MM-DD for native date input
        setDate(d.toISOString().split("T")[0]);
        // Format HH:MM for native time input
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
    }
  }, [open, interview]);

  const toggleInterviewer = (id: number) => {
    setInterviewerIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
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
        <DialogHeader className="px-6 py-5 border-b border-border/50 shrink-0 bg-muted/10">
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
          <ScrollArea className="max-h-[60vh] px-6 py-4">
            <div className="space-y-5 pr-2">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" /> Date *
                  </Label>
                  <Input type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label className="flex items-center gap-1.5">
                    Time *
                  </Label>
                  <Input type="time" required value={time} onChange={(e) => setTime(e.target.value)} />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" /> Location / Meeting Link
                </Label>
                <Input 
                  placeholder="e.g. Zoom Link or Office Room A" 
                  value={location} 
                  onChange={(e) => setLocation(e.target.value)} 
                />
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5" /> Interviewers *
                </Label>
                <div className="border border-input rounded-xl p-3 max-h-40 overflow-y-auto space-y-2 bg-muted/10">
                  {employees.length === 0 ? (
                    <div className="text-xs text-muted-foreground text-center py-2">No employees found.</div>
                  ) : (
                    employees.map((emp) => (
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
                    ))
                  )}
                </div>
                {interviewerIds.length === 0 && (
                  <span className="text-[10px] text-destructive">Please select at least one interviewer.</span>
                )}
              </div>

              {interview && (
                <div className="space-y-1.5">
                  <Label>Interview Status</Label>
                  <FormSelect 
                    value={status}
                    onValueChange={(val) => setStatus(val || "scheduled")}
                    options={[
                      { value: "scheduled", label: "Scheduled" },
                      { value: "completed", label: "Completed" },
                      { value: "cancelled", label: "Cancelled" },
                    ]}
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <Label className="flex items-center gap-1.5">
                  <Notebook className="h-3.5 w-3.5" /> Interview Notes
                </Label>
                <Textarea 
                  placeholder="Add details, questions, or requirements..." 
                  value={notes} 
                  onChange={(e) => setNotes(e.target.value)} 
                  className="min-h-[80px]"
                />
              </div>

            </div>
          </ScrollArea>

          <DialogFooter className="px-6 py-4 border-t border-border/50 shrink-0 gap-2 bg-background">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving || interviewerIds.length === 0}>
              {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {interview ? "Save Changes" : "Schedule Interview"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}