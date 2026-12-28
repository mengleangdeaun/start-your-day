import React, { useState } from "react";
import { startOfDay } from "date-fns";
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
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { DatePicker } from "@/components/shared/date-picker";
import { TimePicker } from "@/components/shared/time-picker";

interface InviteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  quizzes: any[];
  assessmentTypes: any[];
  employees: any[];
  branches: any[];
  departments: any[];
  onSave: (payload: any) => void;
  isSaving: boolean;
}

export function InviteDialog({ open, onOpenChange, ...formProps }: InviteDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90svh] flex-col gap-0 p-0 sm:max-w-lg">
        <DialogHeader className="border-b p-5 pr-12">
          <DialogTitle>Send assessment</DialogTitle>
          <DialogDescription>Choose a quiz and the employees who should take it.</DialogDescription>
        </DialogHeader>
        <InviteForm {...formProps} onCancel={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

const rowClass =
  "flex min-h-9 cursor-pointer items-center gap-2.5 rounded-lg px-2 hover:bg-accent pointer-coarse:min-h-11";

const toOptions = (items: any[]) =>
  items.map((item) => ({ value: String(item.id), label: item.name }));

/** Lives inside the dialog, so it starts empty each time the dialog opens. */
function InviteForm({
  quizzes,
  assessmentTypes,
  employees,
  branches,
  departments,
  onSave,
  isSaving,
  onCancel,
}: Omit<InviteDialogProps, "open" | "onOpenChange"> & { onCancel: () => void }) {
  const [assignType, setAssignType] = useState<"individual" | "branch" | "department">("individual");
  const [quizId, setQuizId] = useState("");
  const [assessmentTypeId, setAssessmentTypeId] = useState("");
  const [employeeIds, setEmployeeIds] = useState<number[]>([]);
  const [branchId, setBranchId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [isScheduled, setIsScheduled] = useState(false);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("09:00");
  const [employeeSearch, setEmployeeSearch] = useState("");

  const term = employeeSearch.trim().toLowerCase();
  const filteredEmployees = employees.filter(
    (emp) =>
      (emp.name || emp.full_name || "").toLowerCase().includes(term) ||
      (emp.employee_id || "").toLowerCase().includes(term)
  );

  const toggleEmployee = (id: number) => {
    setEmployeeIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Only touches the employees in the list, so a selection from an earlier search is kept
  const handleSelectAll = (checked: boolean) => {
    const shown = filteredEmployees.map((emp) => emp.id);
    setEmployeeIds((prev) => [
      ...prev.filter((id) => !shown.includes(id)),
      ...(checked ? shown : []),
    ]);
  };

  const hasTarget = {
    individual: employeeIds.length > 0,
    branch: !!branchId,
    department: !!departmentId,
  }[assignType];
  const isValid = quizId && assessmentTypeId && hasTarget && (!isScheduled || date);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;

    onSave({
      assign_type: assignType,
      quiz_id: quizId,
      assessment_type_id: Number(assessmentTypeId),
      ...(assignType === "individual" && { employee_ids: employeeIds }),
      ...(assignType === "branch" && { branch_id: branchId }),
      ...(assignType === "department" && { department_id: departmentId }),
      ...(isScheduled && { scheduled_at: new Date(`${date}T${time}:00`).toISOString() }),
    });
  };

  return (
    <form data-base-ui-swipe-ignore onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5">
        <div className="space-y-1.5">
          <Label htmlFor="invite-quiz">Quiz *</Label>
          <SearchableSelect
            id="invite-quiz"
            value={quizId}
            onChange={setQuizId}
            options={quizzes
              .filter((quiz) => quiz.is_active !== false)
              .map((quiz) => ({
                value: String(quiz.id),
                label: `${quiz.title} (${quiz.questions_count ?? 0} questions)`,
              }))}
            placeholder="Select a quiz"
            searchPlaceholder="Search quizzes..."
            allowClear={false}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="invite-type">Assessment type *</Label>
          <SearchableSelect
            id="invite-type"
            value={assessmentTypeId}
            onChange={setAssessmentTypeId}
            options={toOptions(assessmentTypes.filter((type) => type.is_active !== false))}
            placeholder="Select a type"
            searchPlaceholder="Search types..."
            allowClear={false}
          />
        </div>

        <Tabs value={assignType} onValueChange={setAssignType} className="gap-3">
          <div className="space-y-1.5">
            <p className="font-medium">Send to *</p>
            <TabsList className="w-full" aria-label="Send to">
              <TabsTrigger value="individual">Employees</TabsTrigger>
              <TabsTrigger value="branch">Branch</TabsTrigger>
              <TabsTrigger value="department">Department</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="individual" className="space-y-1.5">
            <Input
              aria-label="Search employees"
              placeholder="Search by name or ID..."
              value={employeeSearch}
              onChange={(e) => setEmployeeSearch(e.target.value)}
            />
            <div className="h-44 overflow-y-auto rounded-lg bg-muted p-1">
              {filteredEmployees.length === 0 ? (
                <p className="py-6 text-center text-muted-foreground">No employees found.</p>
              ) : (
                <>
                  <label className={rowClass}>
                    <Checkbox
                      checked={filteredEmployees.every((emp) => employeeIds.includes(emp.id))}
                      onCheckedChange={handleSelectAll}
                    />
                    <span className="font-medium">Select all ({filteredEmployees.length})</span>
                  </label>
                  {filteredEmployees.map((emp) => (
                    <label key={emp.id} className={rowClass}>
                      <Checkbox
                        checked={employeeIds.includes(emp.id)}
                        onCheckedChange={() => toggleEmployee(emp.id)}
                      />
                      <span className="min-w-0 flex-1 truncate">{emp.name || emp.full_name}</span>
                      <span className="text-xs text-muted-foreground">{emp.employee_id}</span>
                    </label>
                  ))}
                </>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {employeeIds.length > 0
                ? `${employeeIds.length} selected`
                : "Choose at least one employee."}
            </p>
          </TabsContent>

          <TabsContent value="branch">
            <SearchableSelect
              value={branchId}
              onChange={setBranchId}
              options={toOptions(branches)}
              placeholder="Select a branch"
              searchPlaceholder="Search branches..."
              allowClear={false}
            />
          </TabsContent>

          <TabsContent value="department">
            <SearchableSelect
              value={departmentId}
              onChange={setDepartmentId}
              options={toOptions(departments)}
              placeholder="Select a department"
              searchPlaceholder="Search departments..."
              allowClear={false}
            />
          </TabsContent>
        </Tabs>

        <div className="space-y-3">
          <label className="flex min-h-9 cursor-pointer items-center gap-2.5 pointer-coarse:min-h-11">
            <Checkbox checked={isScheduled} onCheckedChange={setIsScheduled} />
            <span className="font-medium">Send later</span>
          </label>
          {isScheduled && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Date *</Label>
                <DatePicker
                  value={date}
                  onChange={setDate}
                  minDate={startOfDay(new Date())}
                  placeholder="Select date..."
                />
              </div>
              <div className="space-y-1.5">
                <Label>Time *</Label>
                <TimePicker value={time} onChange={setTime} />
              </div>
            </div>
          )}
        </div>
      </div>

      <DialogFooter className="border-t px-5 py-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSaving}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSaving || !isValid}>
          {isSaving && <Loader2 className="animate-spin" />}
          {isScheduled ? "Schedule" : "Send now"}
        </Button>
      </DialogFooter>
    </form>
  );
}
