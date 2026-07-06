"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { BookOpen, Target, Building, Users, ArrowRight } from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

export default function Home() {
  return (
    <div className="container mx-auto max-w-5xl px-4 py-8 select-none">
      
      {/* Decorative Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[35%] h-[35%] rounded-full bg-primary/5 blur-[120px] pointer-events-none z-0" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[35%] h-[35%] rounded-full bg-primary/5 blur-[120px] pointer-events-none z-0" />

      <motion.div
        variants={staggerContainer as any}
        initial="hidden"
        animate="visible"
        className="relative z-10 flex flex-col gap-10"
      >
        
        {/* Welcome Header */}
        <motion.div variants={fadeUp as any} className="text-center md:text-left space-y-3 pb-6 border-b border-muted/30">
          <h1 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-none">
            Welcome to SCC Group Staff Portal
          </h1>
          <h2 className="text-lg md:text-2xl font-bold text-primary font-sans leading-none">
            សូមស្វាគមន៍មកកាន់ប្រព័ន្ធព័ត៌មានបុគ្គលិក SCC Group
          </h2>
          <p className="text-sm md:text-base text-muted-foreground font-mono font-medium uppercase tracking-widest mt-1">
            "Keep Doing, Keep Creating."
          </p>
        </motion.div>

        {/* Quick Nav Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card 1: Staff Orientation */}
          <motion.div 
            variants={fadeUp as any}
            whileHover={{ y: -4 }}
            className="bg-card/65 backdrop-blur-md p-6 rounded-2xl border border-muted/50 shadow-xs flex flex-col justify-between group transition-all"
          >
            <div>
              <div className="p-3 bg-primary/10 text-primary rounded-xl w-fit mb-4">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white leading-snug group-hover:text-primary transition-colors">
                Staff Orientation
              </h3>
              <h4 className="text-sm font-sans font-semibold text-muted-foreground/80 mt-0.5">
                ការណែនាំបុគ្គលិកថ្មី
              </h4>
              <p className="text-sm text-muted-foreground leading-relaxed mt-3">
                Access the interactive presentation deck detailing our core values, the 6S+ guidelines, and our operational work culture.
              </p>
            </div>
            
            <Link 
              href="/staff-orientation" 
              className="mt-6 flex items-center gap-1.5 text-sm font-bold text-primary hover:underline group-hover:translate-x-1 transition-transform"
            >
              Start Slide Deck
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>

          {/* Card 2: Department Mission */}
          <motion.div 
            variants={fadeUp as any}
            whileHover={{ y: -4 }}
            className="bg-card/65 backdrop-blur-md p-6 rounded-2xl border border-muted/50 shadow-xs flex flex-col justify-between group transition-all"
          >
            <div>
              <div className="p-3 bg-primary/10 text-primary rounded-xl w-fit mb-4">
                <Target className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white leading-snug group-hover:text-primary transition-colors">
                Department Missions
              </h3>
              <h4 className="text-sm font-sans font-semibold text-muted-foreground/80 mt-0.5">
                បេសកកម្មនាយកដ្ឋាន
              </h4>
              <p className="text-sm text-muted-foreground leading-relaxed mt-3">
                Review the core mandates, operating pillars, and specific objectives set for each functional department at SCC Group.
              </p>
            </div>
            
            <Link 
              href="/department-mission" 
              className="mt-6 flex items-center gap-1.5 text-sm font-bold text-primary hover:underline group-hover:translate-x-1 transition-transform"
            >
              View Departments
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>


        </div>

      </motion.div>
    </div>
  );
}
