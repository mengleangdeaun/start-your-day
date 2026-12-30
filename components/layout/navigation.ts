import {
  Briefcase,
  Building2,
  CalendarDays,
  Clock,
  GraduationCap,
  IdCard,
  LayoutDashboard,
  Network,
  Settings,
  Users,
  type LucideIcon,
} from "lucide-react";
import { recordTypes } from "@/app/(shell)/records/records";

export interface NavItem {
  title: string;
  url: string;
  /** Any one of these is enough. They are the ones the CRM asks for on the same data. */
  permission: string[];
}

export interface NavGroup {
  title: string;
  icon: LucideIcon;
  items: NavItem[];
}

export const dashboardLink = { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard };

/** Daily work first. Pages that are set up once, such as types and policies, go in HR Settings. */
export const navGroups: NavGroup[] = [
  {
    title: "Employees",
    icon: Users,
    items: [
      { title: "Org Chart", url: "/employees/org-chart", permission: ["view_employees", "manage_employees"] },
      { title: "Staff Notices", url: "/employees/notices", permission: ["view_employees", "manage_employees"] },
    ],
  },
  {
    title: "Time & Attendance",
    icon: Clock,
    items: [
      { title: "Attendance Records", url: "/attendance", permission: ["view_attendance_records", "manage_attendance_records"] },
      { title: "Activity Logs", url: "/activity", permission: ["view_hr_activity_log"] },
    ],
  },
  {
    title: "Leave",
    icon: CalendarDays,
    items: [
      { title: "Requests", url: "/leave/requests", permission: ["manage_leave_records", "view_leave_balances"] },
      { title: "Balances", url: "/leave/balances", permission: ["view_leave_balances", "manage_leave_allocations"] },
      { title: "Day Off", url: "/leave/day-off", permission: ["manage_day_offs"] },
      { title: "Day Off Requests", url: "/leave/day-off-requests", permission: ["manage_day_offs"] },
      { title: "Holidays", url: "/leave/holidays", permission: ["manage_holidays"] },
    ],
  },
  {
    title: "Employee Records",
    icon: IdCard,
    items: Object.entries(recordTypes).map(([slug, { title, permission }]) => ({
      title,
      url: `/records/${slug}`,
      permission: [permission],
    })),
  },
  {
    title: "Recruitment",
    icon: Briefcase,
    items: [
      { title: "Job Postings", url: "/talent/jobs", permission: ["view_job_postings", "manage_job_postings"] },
      { title: "Candidates", url: "/talent/candidates", permission: ["view_candidates", "manage_candidates"] },
      { title: "Interviews", url: "/talent/interviews", permission: ["view_interviews", "manage_interviews"] },
    ],
  },
  {
    title: "Training & Development",
    icon: GraduationCap,
    items: [
      { title: "Assessments", url: "/talent/assessments", permission: ["view_assessments", "assign_assessments", "manage_assessments"] },
      { title: "Quizzes", url: "/talent/quizzes", permission: ["view_quizzes", "manage_quizzes"] },
      { title: "Question Bank", url: "/talent/question-bank", permission: ["view_question_bank", "manage_question_bank"] },
      { title: "Training Resources", url: "/training/resource", permission: ["view_training_resources", "manage_training_resources"] },
    ],
  },
  {
    title: "Company",
    icon: Building2,
    items: [
      { title: "Announcements", url: "/announcements", permission: ["manage_announcements"] },
      { title: "Staff Orientation", url: "/staff-orientation", permission: ["view_staff_orientation", "manage_staff_orientation"] },
      { title: "Department Mission", url: "/department-mission", permission: ["view_department_mission", "manage_department_mission"] },
      { title: "Feedbacks", url: "/feedbacks", permission: ["manage_company_feedbacks"] },
    ],
  },
  {
    title: "Organization",
    icon: Network,
    items: [
      { title: "Branches", url: "/organization/branches", permission: ["manage_branches"] },
      { title: "Departments", url: "/organization/departments", permission: ["manage_departments"] },
      { title: "Designations", url: "/organization/designations", permission: ["manage_designations"] },
      { title: "Sections", url: "/organization/sections", permission: ["manage_departments"] },
      { title: "Business Units", url: "/organization/business-units", permission: ["manage_branches"] },
    ],
  },
  {
    title: "HR Settings",
    icon: Settings,
    items: [
      { title: "Leave Types", url: "/leave/types", permission: ["manage_leave_types"] },
      { title: "Leave Policies", url: "/leave/policies", permission: ["manage_leave_policies"] },
      { title: "Employee Setup", url: "/settings/employee-setup", permission: ["manage_employee_config"] },
      { title: "Working Shifts", url: "/settings/working-shifts", permission: ["manage_working_shifts"] },
      { title: "Attendance Policies", url: "/settings/attendance-policies", permission: ["manage_attendance_policies"] },
      { title: "Attendance Reasons", url: "/settings/attendance-reasons", permission: ["manage_attendance_policies"] },
      { title: "Branch QR Codes", url: "/settings/branch-qr", permission: ["manage_branch_qr"] },
      { title: "Document Types", url: "/settings/document-types", permission: ["manage_document_types"] },
      { title: "Award Types", url: "/settings/award-types", permission: ["manage_award_types"] },
      { title: "Job Categories", url: "/talent/categories", permission: ["view_job_categories", "manage_job_categories"] },
      { title: "Quiz Types", url: "/talent/quiz-types", permission: ["view_quizzes", "manage_quizzes"] },
      { title: "Assessment Types", url: "/talent/assessment-types", permission: ["view_assessments", "manage_assessments"] },
    ],
  },
];

/** The page itself, or one below it such as /talent/quizzes/[ulid] */
export const isCurrent = (url: string, pathname: string | null) =>
  pathname === url || !!pathname?.startsWith(`${url}/`);
