"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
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
  Dot,
  CircleDot
} from "lucide-react";
import logoLandscape from "@/app/assets/logo-landscape.svg";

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

// Main menu items
const menuItems = [
  { title: "Staff Orientation", url: "/staff-orientation", icon: Users },
  { title: "Department Mission", url: "/department-mission", icon: Target },
  { title: "Learning", url: "/learning", icon: GraduationCap },
];

const talentMenuItems = [
  { title: "Job Postings", url: "/talent/jobs", icon: Briefcase },
  { title: "Candidates", url: "/talent/candidates", icon: UserCheck },
  { title: "Interviews", url: "/talent/interviews", icon: Calendar },
  { title: "Assessments", url: "/talent/assessments", icon: ClipboardList },
  { title: "Question Bank", url: "/talent/question-bank", icon: Database },
  { title: "Quizzes", url: "/talent/quizzes", icon: FileQuestion },
];

const talentSettingsMenuItems = [
  { title: "Job Category", url: "/talent/categories", icon: CircleDot },
  { title: "Quiz Type", url: "/talent/quiz-types", icon: CircleDot },
  { title: "Assessment Type", url: "/talent/assessment-types", icon: CircleDot },
];

// Training submenu items
const trainingMenuItems = [
  { title: "Resources", url: "/training/resource", icon: BookOpen },
];

export function AppSidebar() {
  const pathname = usePathname();
  
  // Talent & Growth State
  const isTalentActive = pathname?.startsWith("/talent") || false;
  const [isTalentOpen, setIsTalentOpen] = useState(isTalentActive);

  // Settings State under Talent & Growth
  const isSettingsActive = pathname === "/talent/categories" || pathname === "/talent/quiz-types" || pathname === "/talent/assessment-types";
  const [isSettingsOpen, setIsSettingsOpen] = useState(isSettingsActive);

  // Training State
  const isTrainingActive = pathname?.startsWith("/training") || false;
  const [isTrainingOpen, setIsTrainingOpen] = useState(isTrainingActive);

  // Auto-expand groups if navigating to any of their sub-pages (adjusted during render to avoid cascading useEffect warnings)
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    if (isTalentActive) setIsTalentOpen(true);
    if (isTrainingActive) setIsTrainingOpen(true);
    if (isSettingsActive) setIsSettingsOpen(true);
  }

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
              {menuItems.map((item) => {
                const isActive = pathname === item.url || (item.url !== "/" && pathname?.startsWith(item.url));
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      isActive={isActive}
                      render={
                        <Link href={item.url as any}>
                          <item.icon className="h-4 w-4 shrink-0" />
                          <span>{item.title}</span>
                        </Link>
                      }
                    />
                  </SidebarMenuItem>
                );
              })}

              {/* Collapsible Talent & Growth Group */}
              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={isTalentActive}
                  onClick={() => setIsTalentOpen(!isTalentOpen)}
                  className="w-full flex items-center justify-between cursor-pointer"
                  render={
                    <button type="button" className="w-full flex items-center justify-between text-left">
                      <div className="flex items-center gap-2">
                        <Briefcase className="h-4 w-4 shrink-0" />
                        <span>Talent & Growth</span>
                      </div>
                      {isTalentOpen ? (
                        <ChevronDown className="h-3.5 w-3.5 opacity-60 ml-auto transition-transform" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5 opacity-60 ml-auto transition-transform" />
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
                      {talentMenuItems.map((subItem) => {
                        const isSubActive = pathname === subItem.url;
                        return (
                          <Link
                            key={subItem.title}
                            href={subItem.url as any}
                            className={`flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium transition-colors ${
                              isSubActive
                                ? "bg-sidebar-accent text-sidebar-accent-foreground font-semibold"
                                : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                            }`}
                          >
                            <subItem.icon className="h-3.5 w-3.5 shrink-0" />
                            <span>{subItem.title}</span>
                          </Link>
                        );
                      })}

                      {/* Collapsible Settings Submenu */}
                      <div className="w-full flex flex-col">
                        <button
                          type="button"
                          onClick={() => setIsSettingsOpen(!isSettingsOpen)}
                          className={`w-full flex items-center justify-between px-3 py-2 text-[13px] font-medium transition-colors text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground ${
                            isSettingsActive ? "text-foreground font-semibold bg-sidebar-accent/30" : ""
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <Settings className="h-3.5 w-3.5 shrink-0" />
                            <span>Settings</span>
                          </div>
                          {isSettingsOpen ? (
                            <ChevronDown className="h-3 w-3 opacity-60 ml-auto" />
                          ) : (
                            <ChevronRight className="h-3 w-3 opacity-60 ml-auto" />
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
                              {talentSettingsMenuItems.map((setSubItem) => {
                                const isSetSubActive = pathname === setSubItem.url;
                                return (
                                  <Link
                                    key={setSubItem.title}
                                    href={setSubItem.url as any}
                                    className={`flex items-center gap-2 px-3 py-1.5 text-[12px] font-medium transition-colors ${
                                      isSetSubActive
                                        ? "text-primary font-semibold"
                                        : "text-muted-foreground hover:text-foreground"
                                    }`}
                                  >
                                    <setSubItem.icon className="h-3 w-3 shrink-0 opacity-70" />
                                    <span>{setSubItem.title}</span>
                                  </Link>
                                );
                              })}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </SidebarMenuItem>

              {/* Collapsible Training Group */}
              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={isTrainingActive}
                  onClick={() => setIsTrainingOpen(!isTrainingOpen)}
                  className="w-full flex items-center justify-between cursor-pointer"
                  render={
                    <button type="button" className="w-full flex items-center justify-between text-left">
                      <div className="flex items-center gap-2">
                        <GraduationCap className="h-4 w-4 shrink-0" />
                        <span>Training</span>
                      </div>
                      {isTrainingOpen ? (
                        <ChevronDown className="h-3.5 w-3.5 opacity-60 ml-auto transition-transform" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5 opacity-60 ml-auto transition-transform" />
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
                      {trainingMenuItems.map((subItem) => {
                        const isSubActive = pathname === subItem.url;
                        return (
                          <Link
                            key={subItem.title}
                            href={subItem.url as any}
                            className={`flex items-center gap-2.5 px-3 py-2 text-[13px] font-medium transition-colors ${
                              isSubActive
                                ? "bg-sidebar-accent text-sidebar-accent-foreground font-semibold"
                                : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                            }`}
                          >
                            <subItem.icon className="h-3.5 w-3.5 shrink-0" />
                            <span>{subItem.title}</span>
                          </Link>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </SidebarMenuItem>

            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}