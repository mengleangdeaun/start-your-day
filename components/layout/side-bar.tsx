"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Users, 
  Target, 
  GraduationCap, 
  Briefcase, 
  ChevronRight, 
  ClipboardList,
  BookOpen,
  UserCheck,
  Database,
  FileQuestion,
  Calendar,
  Settings,
  LayoutDashboard,
  Clock,
  type LucideIcon
} from "lucide-react";
import logoLandscape from "@/app/assets/logo-landscape.svg";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";

interface NavItem {
  title: string;
  url: string;
  icon?: LucideIcon;
  permission?: string[];
}

// Main menu items with optional permissions
const menuItems: NavItem[] = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Attendance", url: "/attendance", icon: Clock, permission: ["view_attendance_records", "manage_attendance_records"] },
  { title: "Activity", url: "/activity", icon: ClipboardList, permission: ["view_hr_activity_log"] },
  { title: "Staff Orientation", url: "/staff-orientation", icon: Users, permission: ["view_staff_orientation", "manage_staff_orientation"] },
  { title: "Department Mission", url: "/department-mission", icon: Target, permission: ["view_department_mission", "manage_department_mission"] },
  { title: "Learning", url: "/learning", icon: GraduationCap, permission: ["view_learning", "manage_learning"] },
];

const talentMenuItems: NavItem[] = [
  { title: "Job Postings", url: "/talent/jobs", icon: Briefcase, permission: ["view_job_postings", "manage_job_postings"] },
  { title: "Candidates", url: "/talent/candidates", icon: UserCheck, permission: ["view_candidates", "manage_candidates"] },
  { title: "Interviews", url: "/talent/interviews", icon: Calendar, permission: ["view_interviews", "manage_interviews"] },
  { title: "Assessments", url: "/talent/assessments", icon: ClipboardList, permission: ["view_assessments", "assign_assessments", "manage_assessments"] },
  { title: "Question Bank", url: "/talent/question-bank", icon: Database, permission: ["view_question_bank", "manage_question_bank"] },
  { title: "Quizzes", url: "/talent/quizzes", icon: FileQuestion, permission: ["view_quizzes", "manage_quizzes"] },
];

const talentSettingsMenuItems: NavItem[] = [
  { title: "Job Category", url: "/talent/categories", permission: ["view_job_categories", "manage_job_categories"] },
  { title: "Quiz Type", url: "/talent/quiz-types", permission: ["view_quizzes", "manage_quizzes"] },
  { title: "Assessment Type", url: "/talent/assessment-types", permission: ["view_assessments", "manage_assessments"] },
];

// Training submenu items
const trainingMenuItems: NavItem[] = [
  { title: "Resources", url: "/training/resource", icon: BookOpen, permission: ["view_training_resources", "manage_training_resources"] },
];

/** Opens and closes the list under a menu group. */
function NavCollapse({ open, children }: { open: boolean; children: React.ReactNode }) {
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeInOut" }}
          className="overflow-hidden"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function NavChevron({ open }: { open: boolean }) {
  return (
    <ChevronRight className={cn("ml-auto text-muted-foreground transition-transform duration-120", open && "rotate-90")} />
  );
}

function SubLinks({ items, pathname }: { items: NavItem[]; pathname: string | null }) {
  return items.map((item) => (
    <SidebarMenuSubItem key={item.title}>
      <SidebarMenuSubButton
        isActive={pathname === item.url}
        render={
          <Link href={item.url as any}>
            {item.icon && <item.icon />}
            <span>{item.title}</span>
          </Link>
        }
      />
    </SidebarMenuSubItem>
  ));
}

export function AppSidebar() {
  const pathname = usePathname();
  const { hasPermission } = useAuth();
  
  // Talent & Growth State
  const isTalentActive = pathname?.startsWith("/talent") || false;
  const [isTalentOpen, setIsTalentOpen] = useState(isTalentActive);

  // Settings State under Talent & Growth
  const isSettingsActive = pathname === "/talent/categories" || pathname === "/talent/quiz-types" || pathname === "/talent/assessment-types";
  const [isSettingsOpen, setIsSettingsOpen] = useState(isSettingsActive);

  // Training State
  const isTrainingActive = pathname?.startsWith("/training") || false;
  const [isTrainingOpen, setIsTrainingOpen] = useState(isTrainingActive);

  // Auto-expand groups if navigating to any of their sub-pages
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    if (isTalentActive) setIsTalentOpen(true);
    if (isTrainingActive) setIsTrainingOpen(true);
    if (isSettingsActive) setIsSettingsOpen(true);
  }

  // Filter items according to permissions
  const visibleMenuItems = menuItems.filter(
    (item) => !item.permission || hasPermission(item.permission)
  );

  const visibleTalentMenuItems = talentMenuItems.filter(
    (item) => !item.permission || hasPermission(item.permission)
  );

  const visibleTalentSettingsMenuItems = talentSettingsMenuItems.filter(
    (item) => !item.permission || hasPermission(item.permission)
  );

  const visibleTrainingMenuItems = trainingMenuItems.filter(
    (item) => !item.permission || hasPermission(item.permission)
  );

  const hasTalentAccess = visibleTalentMenuItems.length > 0 || visibleTalentSettingsMenuItems.length > 0;
  const hasTrainingAccess = visibleTrainingMenuItems.length > 0;

  return (
    <Sidebar>
      <SidebarHeader className="h-16 items-center justify-center border-b px-6">
        <Image src={logoLandscape} alt="SCC Group" className="h-9 w-auto select-none" priority />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {visibleMenuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    isActive={pathname?.startsWith(item.url)}
                    render={
                      <Link href={item.url as any}>
                        {item.icon && <item.icon />}
                        <span>{item.title}</span>
                      </Link>
                    }
                  />
                </SidebarMenuItem>
              ))}

              {/* A closed group is highlighted when the current page is inside it */}
              {hasTalentAccess && (
                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={isTalentActive && !isTalentOpen}
                    aria-expanded={isTalentOpen}
                    onClick={() => setIsTalentOpen(!isTalentOpen)}
                  >
                    <Briefcase />
                    <span>Talent & Growth</span>
                    <NavChevron open={isTalentOpen} />
                  </SidebarMenuButton>
                  <NavCollapse open={isTalentOpen}>
                    <SidebarMenuSub>
                      <SubLinks items={visibleTalentMenuItems} pathname={pathname} />

                      {visibleTalentSettingsMenuItems.length > 0 && (
                        <SidebarMenuSubItem>
                          <SidebarMenuSubButton
                            isActive={isSettingsActive && !isSettingsOpen}
                            aria-expanded={isSettingsOpen}
                            onClick={() => setIsSettingsOpen(!isSettingsOpen)}
                            className="w-full"
                            render={<button type="button" />}
                          >
                            <Settings />
                            <span>Settings</span>
                            <NavChevron open={isSettingsOpen} />
                          </SidebarMenuSubButton>
                          <NavCollapse open={isSettingsOpen}>
                            <SidebarMenuSub>
                              <SubLinks items={visibleTalentSettingsMenuItems} pathname={pathname} />
                            </SidebarMenuSub>
                          </NavCollapse>
                        </SidebarMenuSubItem>
                      )}
                    </SidebarMenuSub>
                  </NavCollapse>
                </SidebarMenuItem>
              )}

              {hasTrainingAccess && (
                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={isTrainingActive && !isTrainingOpen}
                    aria-expanded={isTrainingOpen}
                    onClick={() => setIsTrainingOpen(!isTrainingOpen)}
                  >
                    <GraduationCap />
                    <span>Training</span>
                    <NavChevron open={isTrainingOpen} />
                  </SidebarMenuButton>
                  <NavCollapse open={isTrainingOpen}>
                    <SidebarMenuSub>
                      <SubLinks items={visibleTrainingMenuItems} pathname={pathname} />
                    </SidebarMenuSub>
                  </NavCollapse>
                </SidebarMenuItem>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
