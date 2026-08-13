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
  ChevronDown, 
  ChevronRight, 
  ClipboardList,
  BookOpen,
  UserCheck,
  Database,
  FileQuestion,
  Calendar,
  Settings,
  CircleDot,
  LayoutDashboard,
  Clock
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
} from "@/components/ui/sidebar";

// Main menu items with optional permissions
const menuItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Attendance", url: "/attendance", icon: Clock, permission: ["view_attendance_records", "view_attendance", "manage_attendance_records"] },
  { title: "Activity", url: "/activity", icon: ClipboardList, permission: ["view_hr_activity_log"] },
  { title: "Staff Orientation", url: "/staff-orientation", icon: Users, permission: ["view_staff_orientation", "manage_staff_orientation"] },
  { title: "Department Mission", url: "/department-mission", icon: Target, permission: ["view_department_mission", "manage_department_mission"] },
  { title: "Learning", url: "/learning", icon: GraduationCap, permission: ["view_learning", "manage_learning"] },
];

const talentMenuItems = [
  { title: "Job Postings", url: "/talent/jobs", icon: Briefcase, permission: ["view_job_postings", "manage_job_postings"] },
  { title: "Candidates", url: "/talent/candidates", icon: UserCheck, permission: ["view_candidates", "manage_candidates"] },
  { title: "Interviews", url: "/talent/interviews", icon: Calendar, permission: ["view_interviews", "manage_interviews"] },
  { title: "Assessments", url: "/talent/assessments", icon: ClipboardList, permission: ["view_assessments", "assign_assessments", "manage_assessments"] },
  { title: "Question Bank", url: "/talent/question-bank", icon: Database, permission: ["view_question_bank", "manage_question_bank"] },
  { title: "Quizzes", url: "/talent/quizzes", icon: FileQuestion, permission: ["view_quizzes", "manage_quizzes"] },
];

const talentSettingsMenuItems = [
  { title: "Job Category", url: "/talent/categories", icon: CircleDot, permission: ["view_job_categories", "manage_job_categories"] },
  { title: "Quiz Type", url: "/talent/quiz-types", icon: CircleDot, permission: ["view_quizzes", "manage_quizzes"] },
  { title: "Assessment Type", url: "/talent/assessment-types", icon: CircleDot, permission: ["view_assessments", "manage_assessments"] },
];

// Training submenu items
const trainingMenuItems = [
  { title: "Resources", url: "/training/resource", icon: BookOpen, permission: ["view_training_resources", "manage_training_resources"] },
];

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
      <SidebarHeader className="h-14 border-b border-sidebar-border px-6 flex flex-row items-center justify-center gap-2">
        <Image src={logoLandscape} alt="SCC Group Logo" className="h-9 w-auto select-none" priority />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {visibleMenuItems.map((item) => {
                const isActive = pathname === item.url || (item.url !== "/" && pathname?.startsWith(item.url));
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      isActive={isActive}
                      className={cn(isActive && "bg-primary/10 data-active:bg-primary/10")}
                      render={
                        <Link href={item.url as any} className="flex items-center gap-2 w-full">
                          <item.icon className={cn("h-4 w-4 shrink-0 transition-colors", isActive ? "text-primary" : "text-muted-foreground")} />
                          <span className={cn("font-medium", isActive && "text-primary font-bold")}>{item.title}</span>
                        </Link>
                      }
                    />
                  </SidebarMenuItem>
                );
              })}

              {/* Collapsible Talent & Growth Group */}
              {hasTalentAccess && (
                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={isTalentActive}
                    onClick={() => setIsTalentOpen(!isTalentOpen)}
                    className={cn("w-full flex items-center justify-between cursor-pointer", isTalentActive && "bg-primary/10 data-active:bg-primary/10")}
                    render={
                      <button type="button" className="w-full flex items-center justify-between text-left">
                        <div className="flex items-center gap-2">
                          <Briefcase className={cn("h-4 w-4 shrink-0 transition-colors", isTalentActive ? "text-primary" : "text-muted-foreground")} />
                          <span className={cn("font-medium", isTalentActive && "text-primary font-bold")}>Talent & Growth</span>
                        </div>
                        {isTalentOpen ? (
                          <ChevronDown className={cn("h-3.5 w-3.5 ml-auto transition-transform", isTalentActive ? "text-primary opacity-100" : "opacity-60")} />
                        ) : (
                          <ChevronRight className={cn("h-3.5 w-3.5 ml-auto transition-transform", isTalentActive ? "text-primary opacity-100" : "opacity-60")} />
                        )}
                      </button>
                    }
                  />
                  <AnimatePresence initial={false}>
                    {isTalentOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: "easeInOut" }}
                        className="overflow-hidden space-y-1 mt-1 mb-1 ml-2 pl-3 border-l border-sidebar-primary"
                      >
                        {visibleTalentMenuItems.map((subItem) => {
                          const isSubActive = pathname === subItem.url;
                          return (
                            <Link
                              key={subItem.title}
                              href={subItem.url as any}
                              className={cn(
                                "flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium transition-colors",
                                isSubActive
                                  ? "bg-primary/10 text-primary font-bold"
                                  : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                              )}
                            >
                              <subItem.icon className={cn("h-3.5 w-3.5 shrink-0 transition-colors", isSubActive ? "text-primary font-bold" : "text-muted-foreground")} />
                              <span className={cn(isSubActive && "text-primary font-bold")}>{subItem.title}</span>
                            </Link>
                          );
                        })}

                        {/* Collapsible Settings Submenu */}
                        {visibleTalentSettingsMenuItems.length > 0 && (
                          <div className="w-full flex flex-col">
                            <button
                              type="button"
                              onClick={() => setIsSettingsOpen(!isSettingsOpen)}
                              className={cn(
                                "w-full flex items-center justify-between px-3 py-2 text-[13px] font-medium transition-colors",
                                isSettingsActive
                                  ? "text-primary font-bold bg-primary/10"
                                  : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                              )}
                            >
                              <div className="flex items-center gap-2.5">
                                <Settings className={cn("h-3.5 w-3.5 shrink-0 transition-colors", isSettingsActive ? "text-primary font-bold" : "text-muted-foreground")} />
                                <span className={cn(isSettingsActive && "text-primary font-bold")}>Settings</span>
                              </div>
                              {isSettingsOpen ? (
                                <ChevronDown className={cn("h-3 w-3 ml-auto", isSettingsActive ? "text-primary opacity-100" : "opacity-60")} />
                              ) : (
                                <ChevronRight className={cn("h-3 w-3 ml-auto", isSettingsActive ? "text-primary opacity-100" : "opacity-60")} />
                              )}
                            </button>
                            <AnimatePresence initial={false}>
                              {isSettingsOpen && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.15, ease: "easeInOut" }}
                                  className="overflow-hidden space-y-1 mt-0.5 ml-2 pl-3 border-l border-sidebar-border/50"
                                >
                                  {visibleTalentSettingsMenuItems.map((setSubItem) => {
                                    const isSetSubActive = pathname === setSubItem.url;
                                    return (
                                      <Link
                                        key={setSubItem.title}
                                        href={setSubItem.url as any}
                                        className={cn(
                                          "flex items-center gap-2 px-3 py-1.5 text-[12px] font-medium transition-colors",
                                          isSetSubActive
                                            ? "text-primary font-bold bg-primary/10"
                                            : "text-muted-foreground hover:text-foreground"
                                        )}
                                      >
                                        <setSubItem.icon className={cn("h-3 w-3 shrink-0 transition-colors", isSetSubActive ? "text-primary opacity-100 font-bold" : "opacity-70")} />
                                        <span className={cn(isSetSubActive && "text-primary font-bold")}>{setSubItem.title}</span>
                                      </Link>
                                    );
                                  })}
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </SidebarMenuItem>
              )}

              {/* Collapsible Training Group */}
              {hasTrainingAccess && (
                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={isTrainingActive}
                    onClick={() => setIsTrainingOpen(!isTrainingOpen)}
                    className={cn("w-full flex items-center justify-between cursor-pointer", isTrainingActive && "bg-primary/10 data-active:bg-primary/10")}
                    render={
                      <button type="button" className="w-full flex items-center justify-between text-left">
                        <div className="flex items-center gap-2">
                          <GraduationCap className={cn("h-4 w-4 shrink-0 transition-colors", isTrainingActive ? "text-primary" : "text-muted-foreground")} />
                          <span className={cn("font-medium", isTrainingActive && "text-primary font-bold")}>Training</span>
                        </div>
                        {isTrainingOpen ? (
                          <ChevronDown className={cn("h-3.5 w-3.5 ml-auto transition-transform", isTrainingActive ? "text-primary opacity-100" : "opacity-60")} />
                        ) : (
                          <ChevronRight className={cn("h-3.5 w-3.5 ml-auto transition-transform", isTrainingActive ? "text-primary opacity-100" : "opacity-60")} />
                        )}
                      </button>
                    }
                  />
                  <AnimatePresence initial={false}>
                    {isTrainingOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: "easeInOut" }}
                        className="overflow-hidden space-y-1 mt-1 mb-1 ml-2 pl-2 border-l border-sidebar-primary"
                      >
                        {visibleTrainingMenuItems.map((subItem) => {
                          const isSubActive = pathname === subItem.url;
                          return (
                            <Link
                              key={subItem.title}
                              href={subItem.url as any}
                              className={cn(
                                "flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium transition-colors",
                                isSubActive
                                  ? "bg-primary/10 text-primary font-bold"
                                  : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                              )}
                            >
                              <subItem.icon className={cn("h-3.5 w-3.5 shrink-0 transition-colors", isSubActive ? "text-primary font-bold" : "text-muted-foreground")} />
                              <span className={cn(isSubActive && "text-primary font-bold")}>{subItem.title}</span>
                            </Link>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </SidebarMenuItem>
              )}

            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}