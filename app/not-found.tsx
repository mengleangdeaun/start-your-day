"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Wrench, ArrowLeft, Home } from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.15 } }
};

export default function NotFound() {
  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-slate-50 via-slate-100 to-slate-200/80 flex items-center justify-center p-6 relative overflow-hidden select-none">
      
      {/* Decorative Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[45%] h-[45%] rounded-full bg-red-500/5 blur-[120px] pointer-events-none z-0" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[45%] h-[45%] rounded-full bg-blue-500/5 blur-[120px] pointer-events-none z-0" />

      <motion.div 
        variants={staggerContainer as any}
        initial="hidden"
        animate="visible"
        className="max-w-xl w-full z-10 relative flex flex-col items-center text-center bg-white/70 border border-white p-8 md:p-12 rounded-3xl shadow-sm backdrop-blur-md"
      >
        
        {/* Floating Construction / Under Development Icon representation */}
        <motion.div 
          variants={fadeUp as any}
          className="relative mb-8"
        >
          {/* Outer Pulsing Glow */}
          <span className="absolute -inset-4 rounded-full border border-red-500/10 animate-ping opacity-75 pointer-events-none" />
          
          <motion.div
            animate={{
              y: [-6, 6, -6],
              rotate: [0, 2, 0, -2, 0]
            }}
            transition={{
              repeat: Infinity,
              duration: 5,
              ease: "easeInOut"
            }}
            className="p-6 bg-red-50 border border-red-100 text-red-600 rounded-3xl shadow-inner scale-110 flex items-center justify-center"
          >
            <Wrench className="w-12 h-12" />
          </motion.div>
        </motion.div>

        {/* Dynamic Titles */}
        <motion.div variants={fadeUp as any} className="space-y-3 mb-6">
          <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-tight">
            Under Development
          </h1>
          <h2 className="text-xl md:text-2xl font-bold text-red-600 font-sans leading-none">
            កំពុងអភិវឌ្ឍន៍ / នឹងមកដល់ឆាប់ៗនេះ
          </h2>
        </motion.div>

        {/* Detailed Descriptions */}
        <motion.div variants={fadeUp as any} className="space-y-3 mb-10 text-slate-600 font-medium">
          <p className="text-sm md:text-base leading-relaxed">
            We are currently building and optimizing this section of the SCC Group platform. Stay tuned for exciting additions!
          </p>
          <p className="text-sm md:text-base font-sans text-slate-400 leading-relaxed border-t border-slate-100 pt-3">
            យើងខ្ញុំកំពុងរៀបចំ និងអភិវឌ្ឍន៍ផ្នែកនេះនៃប្រព័ន្ធ SCC Group ដើម្បីបម្រើសេវាកម្មកាន់តែប្រសើរ។ សូមរង់ចាំ!
          </p>
        </motion.div>

        {/* Navigation Action Buttons */}
        <motion.div variants={fadeUp as any} className="flex flex-col sm:flex-row items-center gap-4 w-full">
          <Link 
            href="/staff-orientation" 
            className="w-full sm:flex-1 group flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-slate-900 text-white font-bold text-sm shadow-md hover:bg-slate-800 hover:scale-102 active:scale-98 transition-all cursor-pointer border border-slate-950"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Orientation
          </Link>
          
          <Link 
            href="/" 
            className="w-full sm:flex-1 group flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:scale-102 active:scale-98 transition-all font-bold text-sm shadow-xs cursor-pointer"
          >
            <Home className="w-4 h-4" />
            Return Home
          </Link>
        </motion.div>

      </motion.div>
    </div>
  );
}
