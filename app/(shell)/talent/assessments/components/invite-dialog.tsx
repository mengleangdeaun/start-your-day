import React, { useState, useEffect } from "react";
import { Loader2, Calendar, Clipboard, Users, Layers, ShieldCheck, Clock } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { DatePicker } from "@/components/shared/date-picker";
import { TimePicker } from "@/components/shared/time-picker";
import { getAssessmentTypesAction } from "@/app/actions/talent-actions";

interface InviteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  quizzes: any[];
  employees: any[];
  branches: any[];
  departments: any[];
  onSave: (payload: any) => void;
  isSaving: boolean;
}

export function InviteDialog({
  open,
  onOpenChange,
  quizzes,
  employees,
  branches,
  departments,
  onSave,
  isSaving,
}: InviteDialogProps) {
  const [assignType, setAssignType] = useState<"individual" | "branch" | "department">("individual");
  const [quizId, setQuizId] = useState("");
  const [assessmentTypeId, setAssessmentTypeId] = useState("");
  const [selectedEmployeeIds, setSelectedEmployeeIds] = useState<number[]>([]);
  const [branchId, setBranchId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  
  // Schedule state
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduledAtDate, setScheduledAtDate] = useState("");
  const [scheduledAtTime, setScheduledAtTime] = useState("09:00");
  
  // Employee search state
  const [empSearch, setEmpSearch] = useState("");

  const { data: assessmentTypes = [] } = useQuery({
    queryKey: ["assessment-types-all"],
    queryFn: async () => {
      const res = await getAssessmentTypesAction({ all: true });
      if (!res.success) return [];
      return res.data || [];
    },
    enabled: open,
  });

  useEffect(() => {
    if (open) {
      setAssignType("individual");
      setQuizId("");
      setAssessmentTypeId("");
      setSelectedEmployeeIds([]);
      setBranchId("");
      setDepartmentId("");
      setIsScheduled(false);
      setScheduledAtDate("");
      setScheduledAtTime("09:00");
      setEmpSearch("");
    }
  }, [open]);

  const toggleEmployee = (id: number) => {
    setSelectedEmployeeIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedEmployeeIds(filteredEmployees.map(e => e.id));
    } else {
      setSelectedEmployeeIds([]);
    }
  };

  const filteredEmployees = employees.filter(emp =>
    (emp.name || emp.full_name || "").toLowerCase().includes(empSearch.toLowerCase()) ||
    (emp.employee_id || "").toLowerCase().includes(empSearch.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quizId || !assessmentTypeId) return;

    let payload: any = {
      assign_type: assignType,
      quiz_id: quizId,
      assessment_type_id: Number(assessmentTypeId),
    };

    if (assignType === "individual") {
      if (selectedEmployeeIds.length === 0) return;
      payload.employee_ids = selectedEmployeeIds;
    } else if (assignType === "branch") {
      if (!branchId) return;
      payload.branch_id = branchId;
    } else if (assignType === "department") {
      if (!departmentId) return;
      payload.department_id = departmentId;
    }

    if (isScheduled && scheduledAtDate) {
      const combinedDate = new Date(`${scheduledAtDate}T${scheduledAtTime}:00`);
      payload.scheduled_at = combinedDate.toISOString();
    }

    onSave(payload);
  };

  const quizOptions = quizzes.map((quiz) => ({
    value: quiz.id.toString(),
    label: `${quiz.title} (${quiz.questions_count || quiz.questions?.length || 0} Qs - ${quiz.difficulty || "medium"})`,
  }));

  const branchOptions = branches.map((b) => ({
    value: b.id.toString(),
    label: b.name,
  }));

  const deptOptions = departments.map((d) => ({
    value: d.id.toString(),
    label: d.name,
  }));

  const isFormValid = () => {
    if (!quizId || !assessmentTypeId) return false;
    if (assignType === "individual" && selectedEmployeeIds.length === 0) return false;
    if (assignType === "branch" && !branchId) return false;
    if (assignType === "department" && !departmentId) return false;
    if (isScheduled && !scheduledAtDate) return false;
    return true;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg flex flex-col p-0 overflow-hidden">
        <DialogHeader className="px-6 py-5 border-b shrink-0">
          <DialogTitle className="flex items-center gap-2 text-lg">
            <ShieldCheck className="h-5 w-5 text-primary" /> Assign Assessment Quiz
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col">
          <ScrollArea className="max-h-[65vh]">
            <div className="space-y-5 px-6 mb-6">
              
              {/* Quiz Selector */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                  <Clipboard className="h-3.5 w-3.5" /> Select Quiz *
                </Label>
                <SearchableSelect 
                  value={quizId} 
                  onChange={(val) => setQuizId(val || "")} 
                  options={quizOptions} 
                  placeholder="Select a quiz to assign..."
                  searchPlaceholder="Search quiz..."
                  allowClear={false}
                  className="rounded-none"
                />
              </div>

              {/* Assessment Type Selector */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                  <Clipboard className="h-3.5 w-3.5" /> Assessment Type *
                </Label>
                <SearchableSelect 
                  value={assessmentTypeId} 
                  onChange={(val) => setAssessmentTypeId(val || "")} 
                  options={assessmentTypes.map((at: any) => ({
                    value: at.id.toString(),
                    label: at.name,
                  }))} 
                  placeholder="Select assessment type context..."
                  searchPlaceholder="Search assessment type..."
                  allowClear={false}
                  className="rounded-none"
                />
              </div>

              {/* Assignment Target Scope */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-muted-foreground">Assign Target Scope *</Label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setAssignType("individual")}
                    className={`py-2 px-3 text-xs font-semibold border transition-all flex items-center justify-center gap-1.5 ${
                      assignType === "individual"
                        ? "bg-primary/10 border-primary text-primary"
                        : "border hover:bg-muted/40 text-muted-foreground"
                    }`}
                  >
                    <Users className="h-3.5 w-3.5" /> Individual
                  </button>
                  <button
                    type="button"
                    onClick={() => setAssignType("branch")}
                    className={`py-2 px-3 text-xs font-semibold border transition-all flex items-center justify-center gap-1.5 ${
                      assignType === "branch"
                        ? "bg-primary/10 border-primary text-primary"
                        : "border hover:bg-muted/40 text-muted-foreground"
                    }`}
                  >
                    <Layers className="h-3.5 w-3.5" /> Branch
                  </button>
                  <button
                    type="button"
                    onClick={() => setAssignType("department")}
                    className={`py-2 px-3 text-xs font-semibold  border transition-all flex items-center justify-center gap-1.5 ${
                      assignType === "department"
                        ? "bg-primary/10 border-primary text-primary"
                        : "border hover:bg-muted/40 text-muted-foreground"
                    }`}
                  >
                    <Layers className="h-3.5 w-3.5" /> Department
                  </button>
                </div>
              </div>

              {/* Scope specific widgets */}
              {assignType === "individual" && (
                <div className="space-y-2">
                  <Label className="text-xs font-semibold text-muted-foreground">Select Employees *</Label>
                  <div className="border border-input overflow-hidden bg-card">
                    {/* Search filter inside checkbox card */}
                    <div className="p-2 border-b border-border/50 bg-muted/10">
                      <Input
                        type="text"
                        placeholder="Search employee name or ID..."
                        value={empSearch}
                        onChange={(e) => setEmpSearch(e.target.value)}
                        className="h-8 text-xs placeholder:text-muted-foreground"
                      />
                    </div>

                    <ScrollArea className="h-44 px-3 py-2">
                      {filteredEmployees.length === 0 ? (
                        <div className="text-xs text-muted-foreground text-center py-4">No employees found.</div>
                      ) : (
                        <div className="space-y-2.5">
                          <div className="flex items-center space-x-2 pb-1 border-b border-border/30">
                            <Checkbox
                              id="select-all-emps"
                              checked={filteredEmployees.length > 0 && selectedEmployeeIds.length === filteredEmployees.length}
                              onCheckedChange={handleSelectAll}
                            />
                            <Label htmlFor="select-all-emps" className="text-xs cursor-pointer font-bold text-primary">
                              Select All Filtered ({filteredEmployees.length})
                            </Label>
                          </div>
                          {filteredEmployees.map((emp) => (
                            <div key={emp.id} className="flex items-center space-x-2">
                              <Checkbox
                                id={`invite-emp-${emp.id}`}
                                checked={selectedEmployeeIds.includes(emp.id)}
                                onCheckedChange={() => toggleEmployee(emp.id)}
                              />
                              <Label htmlFor={`invite-emp-${emp.id}`} className="text-xs cursor-pointer font-medium flex justify-between w-full pr-2">
                                <span>{emp.name || emp.full_name}</span>
                                <span className="text-muted-foreground text-[10px]">{emp.employee_id || "EMP"}</span>
                              </Label>
                            </div>
                          ))}
                        </div>
                      )}
                    </ScrollArea>
                  </div>
                  {selectedEmployeeIds.length > 0 && (
                    <span className="text-[10px] text-primary font-semibold">
                      Selected {selectedEmployeeIds.length} employee(s)
                    </span>
                  )}
                </div>
              )}

              {assignType === "branch" && (
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground">Select Branch *</Label>
                  <SearchableSelect
                    value={branchId}
                    onChange={(val) => setBranchId(val || "")}
                    options={branchOptions}
                    placeholder="Select target branch..."
                    searchPlaceholder="Search branch..."
                    allowClear={false}
                    className="rounded-none"
                  />
                </div>
              )}

              {assignType === "department" && (
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground">Select Department *</Label>
                  <SearchableSelect
                    value={departmentId}
                    onChange={(val) => setDepartmentId(val || "")}
                    options={deptOptions}
                    placeholder="Select target department..."
                    searchPlaceholder="Search department..."
                    allowClear={false}
                    className="rounded-none"
                  />
                </div>
              )}

              {/* Scheduling Widget */}
              <div className="space-y-3 pt-2 border-t border-border/50">
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="is-scheduled-checkbox" 
                    checked={isScheduled} 
                    onCheckedChange={(checked) => setIsScheduled(!!checked)}
                  />
                  <Label htmlFor="is-scheduled-checkbox" className="text-xs font-semibold cursor-pointer text-foreground">
                    Schedule for Future Release
                  </Label>
                </div>

                {isScheduled && (
                  <div className="grid grid-cols-2 gap-3 pl-6 animate-in fade-in slide-in-from-top-1 duration-150">
                    <div className="space-y-1">
                      <Label className="text-[10px] font-semibold text-muted-foreground flex items-center gap-1">
                        <Calendar className="h-3 w-3" /> Date *
                      </Label>
                      <DatePicker
                        value={scheduledAtDate}
                        onChange={(val) => setScheduledAtDate(val)}
                        minDate={new Date()}
                        placeholder="Select date..."
                        className="h-8 text-xs rounded-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[10px] font-semibold text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" /> Time *
                      </Label>
                      <TimePicker
                        value={scheduledAtTime}
                        onChange={(val) => setScheduledAtTime(val)}
                        className="h-8 text-xs rounded-none"
                      />
                    </div>
                  </div>
                )}
              </div>

            </div>
          </ScrollArea>

          <DialogFooter className="px-6 py-4 border-t shrink-0 gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving || !isFormValid()}>
              {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {isScheduled ? "Schedule Assignment" : "Assign Now"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
