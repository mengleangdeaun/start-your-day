import {
  Briefcase,
  Building2,
  CalendarDays,
  ChartColumn,
  Clock,
  GraduationCap,
  House,
  IdCard,
  LayoutDashboard,
  Network,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { recordTypes } from "@/app/(shell)/records/records";

export interface NavItem {
  title: string;
  url: string;
  /** Any one of these is enough. They are the ones the CRM asks for on the same data. */
  permission: string[];
  /** Other words people may type to find it in the menu search */
  keywords?: string;
}

export interface NavGroup {
  title: string;
  icon: LucideIcon;
  items: NavItem[];
}

/** Above the groups. Without a permission, everyone sees it. */
export const topLinks: (Omit<NavItem, "permission"> & { icon: LucideIcon; permission?: string[] })[] = [
  { title: "Home", url: "/", icon: House, keywords: "welcome start quick menu" },
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard, permission: ["view_hr_dashboard"], keywords: "numbers" },
];

const recordKeywords: Record<string, string> = {
  "salary-movements": "pay raise",
  resignations: "leaving quit",
  terminations: "dismissed fired",
};

/** Daily work first. Pages that are set up once, such as types and policies, go in HR Settings. */
export const navGroups: NavGroup[] = [
  {
    title: "Time & Attendance",
    icon: Clock,
    items: [
      { title: "Attendance Dashboard", url: "/attendance-dashboard", permission: ["view_attendance"], keywords: "present absent today" },
      { title: "Attendance Records", url: "/attendance", permission: ["view_attendance_records", "manage_attendance_records"], keywords: "clock in out late" },
      { title: "Activity Logs", url: "/activity", permission: ["view_hr_activity_log"], keywords: "photos visits field" },
    ],
  },
  {
    title: "Reports",
    icon: ChartColumn,
    items: [
      { title: "Attendance Report", url: "/reports/attendance", permission: ["view_attendance_report", "view_action_overview_report", "view_action_report"], keywords: "action overview hours worked overtime late summary" },
    ],
  },
  {
    title: "Leave",
    icon: CalendarDays,
    items: [
      { title: "Requests", url: "/leave/requests", permission: ["manage_leave_records", "view_leave_balances"], keywords: "approve absence" },
      { title: "Balances", url: "/leave/balances", permission: ["view_leave_balances", "manage_leave_allocations"], keywords: "days left" },
      { title: "Assignments", url: "/leave/assignments", permission: ["manage_leave_allocations"], keywords: "allocations approver" },
      { title: "Day Off", url: "/leave/day-off", permission: ["manage_day_offs"], keywords: "weekend rest" },
      { title: "Day Off Requests", url: "/leave/day-off-requests", permission: ["manage_day_offs"] },
      { title: "Holidays", url: "/leave/holidays", permission: ["manage_holidays"], keywords: "public" },
    ],
  },
  {
    title: "Employee Records",
    icon: IdCard,
    items: [
      { title: "Employee List", url: "/employees/list", permission: ["view_employees", "manage_employees"], keywords: "staff people directory phone email address birthday" },
      { title: "Branch Employees", url: "/employees/branch", permission: ["manage_branch_employees", "view_employees"], keywords: "team technicians qc active" },
      ...Object.entries(recordTypes).map(([slug, { title, permission }]) => ({
        title,
        url: `/records/${slug}`,
        permission: [permission],
        keywords: recordKeywords[slug],
      })),
      { title: "Staff Notices", url: "/employees/notices", permission: ["view_employees", "manage_employees"], keywords: "good work problems" },
    ],
  },
  {
    title: "Recruitment",
    icon: Briefcase,
    items: [
      { title: "Job Postings", url: "/talent/jobs", permission: ["view_job_postings", "manage_job_postings"], keywords: "vacancies careers" },
      { title: "Candidates", url: "/talent/candidates", permission: ["view_candidates", "manage_candidates"], keywords: "applicants applications cv" },
      { title: "Interviews", url: "/talent/interviews", permission: ["view_interviews", "manage_interviews"] },
    ],
  },
  {
    title: "Training & Development",
    icon: GraduationCap,
    items: [
      { title: "Assessments", url: "/talent/assessments", permission: ["view_assessments", "assign_assessments", "manage_assessments"], keywords: "tests exams" },
      { title: "Quizzes", url: "/talent/quizzes", permission: ["view_quizzes", "manage_quizzes"], keywords: "tests exams" },
      { title: "Question Bank", url: "/talent/question-bank", permission: ["view_question_bank", "manage_question_bank"] },
      { title: "Training Resources", url: "/training/resource", permission: ["view_training_resources", "manage_training_resources"], keywords: "courses files" },
    ],
  },
  {
    title: "Company",
    icon: Building2,
    items: [
      { title: "Announcements", url: "/announcements", permission: ["manage_announcements"], keywords: "news" },
      { title: "Staff Orientation", url: "/staff-orientation", permission: ["view_staff_orientation", "manage_staff_orientation"], keywords: "onboarding" },
      { title: "Department Mission", url: "/department-mission", permission: ["view_department_mission", "manage_department_mission"] },
      { title: "Feedbacks", url: "/feedbacks", permission: ["manage_company_feedbacks"], keywords: "suggestions" },
    ],
  },
  {
    title: "Organization",
    icon: Network,
    items: [
      { title: "Org Chart", url: "/employees/org-chart", permission: ["view_employees", "manage_employees"], keywords: "managers teams" },
      { title: "Branches", url: "/organization/branches", permission: ["manage_branches"] },
      { title: "Departments", url: "/organization/departments", permission: ["manage_departments"] },
      { title: "Designations", url: "/organization/designations", permission: ["manage_designations"], keywords: "positions" },
      { title: "Sections", url: "/organization/sections", permission: ["manage_departments"] },
      { title: "Business Units", url: "/organization/business-units", permission: ["manage_branches"] },
    ],
  },
  {
    title: "HR Settings",
    icon: Settings,
    items: [
      { title: "Leave Types", url: "/leave/types", permission: ["manage_leave_types"] },
      { title: "Leave Policies", url: "/leave/policies", permission: ["manage_leave_policies"], keywords: "policy" },
      { title: "Employee Setup", url: "/settings/employee-setup", permission: ["manage_employee_config"], keywords: "login qr code phone telegram manager shift" },
      { title: "Working Shifts", url: "/settings/working-shifts", permission: ["manage_working_shifts"], keywords: "hours schedule" },
      { title: "Attendance Policies", url: "/settings/attendance-policies", permission: ["manage_attendance_policies"], keywords: "policy late" },
      { title: "Attendance Reasons", url: "/settings/attendance-reasons", permission: ["manage_attendance_policies"] },
      { title: "Branch QR Codes", url: "/settings/branch-qr", permission: ["manage_branch_qr"], keywords: "poster scan" },
      { title: "Document Types", url: "/settings/document-types", permission: ["manage_document_types"] },
      { title: "Award Types", url: "/settings/award-types", permission: ["manage_award_types"] },
      { title: "Job Categories", url: "/talent/categories", permission: ["view_job_categories", "manage_job_categories"], keywords: "category" },
      { title: "Quiz Types", url: "/talent/quiz-types", permission: ["view_quizzes", "manage_quizzes"] },
      { title: "Assessment Types", url: "/talent/assessment-types", permission: ["view_assessments", "manage_assessments"] },
    ],
  },
];

const splitWords = (text: string) => text.toLowerCase().split(/[\s&]+/).filter(Boolean);

/** Each typed word must start a word of the group, the page or its keywords. The best page comes first. */
export function searchMenu(search: string): (NavItem | (typeof topLinks)[number])[] {
  const typed = splitWords(search);
  const isMatch = (text: string) => {
    const words = splitWords(text);
    return typed.every((start) => words.some((word) => word.startsWith(start)));
  };
  const found = [
    { title: "", items: topLinks },
    ...navGroups,
  ].flatMap((group) =>
    group.items.filter((item) => isMatch(`${group.title} ${item.title} ${item.keywords ?? ""}`))
  );
  const named = found.filter((item) => isMatch(item.title));
  return [...named, ...found.filter((item) => !named.includes(item))];
}

/** The page itself, or one below it such as /talent/quizzes/[ulid] */
export const isCurrent = (url: string, pathname: string | null) =>
  pathname === url || !!pathname?.startsWith(`${url}/`);
