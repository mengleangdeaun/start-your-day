/** An assessment that goes out later */
export interface ScheduledAssessment {
  id: number;
  quiz: string;
  type: string;
  assign_type: "individual" | "branch" | "department";
  /** The name of the branch or department */
  group: string;
  /** How many employees were chosen one by one */
  employees_count: number;
  scheduled_at: string;
  status: string;
}

export interface ScheduledPerson {
  id: number;
  full_name: string;
  employee_id: string;
  branch: string;
  department: string;
  profile_image_url: string | null;
}

export function sendsTo({ assign_type, group, employees_count }: ScheduledAssessment) {
  if (assign_type === "individual") {
    return { name: `${employees_count} ${employees_count === 1 ? "employee" : "employees"}`, kind: "" };
  }
  return { name: group || "—", kind: assign_type === "branch" ? "Branch" : "Department" };
}
