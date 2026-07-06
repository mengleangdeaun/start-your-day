"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

// 1. Structured Data for all 7 focus items (Bilingual with Detailed Descriptions)
const focusItems = [
  { 
    id: 1, 
    en: "Standard", 
    kh: "ស្តង់ដារ", 
    iconType: "standard",
    descEn: "Establishing rigorous quality benchmarks across every operational touchpoint to guarantee consistency, reliability, and excellence in our workflows.",
    descKh: "ការបង្កើតស្តង់ដារគុណភាពច្បាស់លាស់នៅគ្រប់ដំណាក់កាលការងារ ដើម្បីធានានូវភាពស៊ីសង្វាក់គ្នា ភាពជឿជាក់ និងឧត្តមភាពការងារ។"
  },
  { 
    id: 2, 
    en: "Specialized", 
    kh: "ជំនាញច្បាស់លាស់", 
    iconType: "specialized",
    descEn: "Cultivating deep domain expertise and professional skills to execute tasks with maximum precision, craftsmanship, and industry-leading standards.",
    descKh: "ការបណ្តុះបណ្តាល និងពង្រឹងជំនាញឯកទេសច្បាស់លាស់ ដើម្បីអនុវត្តការងារដោយភាពហ្មត់ចត់ ចំគោលដៅ និងមានស្តង់ដាខ្ពស់បំផុត។"
  },
  { 
    id: 3, 
    en: "Speed", 
    kh: "ល្បឿន", 
    iconType: "speed",
    descEn: "Optimizing our execution speeds, response times, and project delivery without ever compromising on quality, safety, or core values.",
    descKh: "ការបង្កើនល្បឿននៃការអនុវត្តការងារ ឆ្លើយតបរហ័ស និងការប្រគល់លទ្ធផលការងារទាន់ពេលវេលា ដោយមិនប៉ះពាល់ដល់គុណភាព ឬសុវត្ថិភាពឡើយ។"
  },
  { 
    id: 4, 
    en: "Smooth", 
    kh: "រលូន", 
    iconType: "smooth",
    descEn: "Ensuring seamless team collaboration, fluid handovers, and friction-free operations to create a pleasant and efficient working environment.",
    descKh: "ធានាឲ្យមានកិច្ចសហការល្អ ដំណើរការការងាររលូន និងគ្មានភាពរអាក់រអួល ដើម្បីបង្កើតបរិយាកាសការងារប្រកបដោយប្រសិទ្ធភាព។"
  },
  { 
    id: 5, 
    en: "Solution", 
    kh: "ដំណោះស្រាយ", 
    iconType: "solution",
    descEn: "Adopting a proactive problem-solving mindset that turns operational bottlenecks into innovative, scalable, and value-adding solutions.",
    descKh: "ការប្រកាន់ខ្ជាប់នូវផ្នត់គំនិតដោះស្រាយបញ្ហាយ៉ាងសកម្ម ដោយផ្លាស់ប្តូរឧបសគ្គការងារឲ្យទៅជាដំណោះស្រាយប្រកបដោយការច្នៃប្រឌិត និងមានតម្លៃបន្ថែម។"
  },
  { 
    id: 6, 
    en: "Safety", 
    kh: "សុវត្ថិភាព", 
    iconType: "safety",
    descEn: "Prioritizing physical, emotional, and data security above all else to maintain a protected, stable, and risk-free environment for everyone.",
    descKh: "ការផ្តល់អាទិភាពខ្ពស់លើសុវត្ថិភាពរាងកាយ ផ្លូវចិត្ត និងទិន្នន័យ ដើម្បីធានាបាននូវបរិយាកាសការងារដែលមានសុវត្ថិភាព និងស្ថិរភាព។"
  },
  { 
    id: 7, 
    en: "Save", 
    kh: "សន្សំសំចៃ", 
    iconType: "save",
    descEn: "Practicing responsible resource allocation, eliminating waste, and optimizing budgets to build a sustainable, cost-effective future.",
    descKh: "ការគ្រប់គ្រង និងប្រើប្រាស់ធនធានប្រកបដោយការទទួលខុសត្រូវ កាត់បន្ថយការខ្ជះខ្ជាយ ដើម្បីកសាងនិរន្តរភាព និងប្រសិទ្ធភាពចំណាយ។"
  },
];

// --- HELPER: Sleek Built-in SVG Icons ---
function RenderBuiltInIcon({ type, className = "w-6 h-6 sm:w-7 sm:h-7" }: { type: string; className?: string }) {
  switch (type) {
    case "standard": // Shield Check
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      );
    case "specialized": // Target Bullseye
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case "speed": // Lightning Speed
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      );
    case "smooth": // Flowing Waves
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" />
        </svg>
      );
    case "solution": // Lightbulb Innovation
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
      );
    case "safety": // Lock Security
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      );
    case "save": // Piggybank / Savings
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    default:
      return null;
  }
}

// --- HELPER: Hybrid Icon Renderer ---
function ItemIcon({ iconType, className = "w-6 h-6 sm:w-7 sm:h-7" }: { iconType: string; className?: string }) {
  return (
    <div className="relative flex items-center justify-center shrink-0">
      <RenderBuiltInIcon type={iconType} className={className} />
    </div>
  );
}

// Swipe Animation Variants for details switching
const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 120 : -120,
    opacity: 0,
    scale: 0.97
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.45,
      ease: [0.16, 1, 0.3, 1]
    }
  },
  exit: (direction: number) => ({
    x: direction < 0 ? 120 : -120,
    opacity: 0,
    scale: 0.97,
    transition: {
      duration: 0.35,
      ease: [0.16, 1, 0.3, 1]
    }
  })
};

export default function SixSFocusSlide() {
  const [isZoomedIn, setIsZoomedIn] = useState(false);
  const [selectedItemIndex, setSelectedItemIndex] = useState(0);
  const [direction, setDirection] = useState(0); // -1 = Prev, 1 = Next
  
  const totalItems = focusItems.length;
  const radius = 290; // Circular layout radius

  // Scroll wheel listener to trigger the zoom transition automatically
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (e.deltaY > 50 && !isZoomedIn) {
        setIsZoomedIn(true);
        setSelectedItemIndex(0);
      } else if (e.deltaY < -50 && isZoomedIn) {
        setIsZoomedIn(false);
      }
    };
    window.addEventListener("wheel", handleWheel);
    return () => window.removeEventListener("wheel", handleWheel);
  }, [isZoomedIn]);

  // Navigate between slides inside detail view
  const handleNext = () => {
    setDirection(1);
    setSelectedItemIndex((prev) => (prev + 1) % totalItems);
  };

  const handlePrev = () => {
    setDirection(-1);
    setSelectedItemIndex((prev) => (prev - 1 + totalItems) % totalItems);
  };

  const handleDotClick = (index: number) => {
    setDirection(index > selectedItemIndex ? 1 : -1);
    setSelectedItemIndex(index);
  };

  const currentItem = focusItems[selectedItemIndex];

  return (
    <section className="relative min-h-screen w-full snap-start snap-always bg-gradient-to-b from-slate-50 via-slate-100 to-slate-200/80 overflow-hidden flex items-center justify-center select-none p-4">
      
      {/* Ambient Background Glows */}
      <div className="absolute top-1/4 left-1/4 h-96 w-96 rounded-full bg-red-500/10 blur-3xl pointer-events-none z-0" />
      <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl pointer-events-none z-0" />

      {/* --- SCENE 1: THE 6S CIRCULAR ORBIT ECOSYSTEM --- */}
      <AnimatePresence>
        {!isZoomedIn && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.3 } }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none z-10"
          >
            {/* 1. CENTRAL SVG LAYER: Radiating dashed lines */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
              {focusItems.map((item, index) => {
                const angleDeg = (index * (360 / totalItems)) - 90;
                const angleRad = (angleDeg * Math.PI) / 180;
                
                const xOffset = Math.cos(angleRad) * radius;
                const yOffset = Math.sin(angleRad) * radius;

                return (
                  <motion.line
                    key={`line-${item.id}`}
                    x1="50%"
                    y1="50%"
                    x2={`calc(50% + ${xOffset}px)`}
                    y2={`calc(50% + ${yOffset}px)`}
                    stroke="#ef4444"
                    strokeWidth="2"
                    strokeDasharray="6 6"
                    animate={{ strokeDashoffset: [24, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                  />
                );
              })}
            </svg>

            {/* 2. CIRCULAR SATELLITE NODES WITH CLICK TRIGGERS */}
            {focusItems.map((item, index) => {
              const angleDeg = (index * (360 / totalItems)) - 90;
              const angleRad = (angleDeg * Math.PI) / 180;
              
              const x = Math.cos(angleRad) * radius;
              const y = Math.sin(angleRad) * radius;

              // Placement direction settings
              const isTopCenter = index === 0;
              const isRightSide = x > 40;
              const isLeftSide = x < -40;

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
                  animate={{ opacity: 1, scale: 1, x, y }}
                  exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
                  transition={{ 
                    type: "spring", 
                    stiffness: 120, 
                    damping: 14, 
                    delay: index * 0.06 
                  }}
                  onClick={() => {
                    setSelectedItemIndex(index);
                    setIsZoomedIn(true);
                  }}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-auto group cursor-pointer z-10"
                >
                  {/* --- CIRCLE ICON NODE --- */}
                  <div className="relative flex items-center justify-center h-20 w-20 sm:h-24 sm:w-24 rounded-full bg-white/70 backdrop-blur-md border-2 border-white hover:border-red-500 shadow-lg hover:shadow-xl hover:scale-110 transition-all duration-300 z-20">
                    
                    {/* Inner Red Icon Dock */}
                    <div className="flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full bg-red-50 border border-red-100 text-red-600 group-hover:bg-gradient-to-br group-hover:from-red-600 group-hover:to-red-500 group-hover:text-white transition-all duration-300 shadow-inner">
                      <ItemIcon iconType={item.iconType} />
                    </div>

                    {/* Step Number Badge */}
                    <span className="absolute -top-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-white font-mono text-[10px] font-bold ring-2 ring-white shadow-md group-hover:bg-red-600 transition-colors">
                      0{item.id}
                    </span>
                  </div>

                  {/* --- OUTWARD ROUTED BIGGER TEXT CARD --- */}
                  <div
                    className={`absolute flex flex-col justify-center px-4 py-2.5 rounded-xl bg-white/70 backdrop-blur-md border border-white shadow-sm transition-all duration-300  z-30 w-48 sm:w-56 ${
                      isTopCenter
                        ? "bottom-full mb-3.5 left-1/2 -translate-x-1/2 text-center items-center"
                        : isRightSide
                        ? "left-full ml-4 top-1/2 -translate-y-1/2 text-left items-start"
                        : isLeftSide
                        ? "right-full mr-4 top-1/2 -translate-y-1/2 text-right items-end"
                        : "top-full mt-3.5 left-1/2 -translate-x-1/2 text-center items-center"
                    }`}
                  >
                    {/* English Title */}
                    <h3 className="text-base sm:text-lg font-black text-slate-900 group-hover:text-red-600 transition-colors leading-tight">
                      {item.en}
                    </h3>
                    
                    {/* Khmer Subtitle */}
                    <p className="text-xs sm:text-sm font-bold text-slate-600 mt-1">
                      {item.kh}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- THE RED FOCUS HUB --- */}
      <motion.div
        onClick={() => {
          if (!isZoomedIn) {
            setSelectedItemIndex(0);
            setIsZoomedIn(true);
          } else {
            setIsZoomedIn(false);
          }
        }}
        animate={{ 
          scale: isZoomedIn ? 45 : 1, 
          zIndex: isZoomedIn ? 40 : 20 
        }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative flex items-center justify-center h-48 w-48 sm:h-56 sm:w-56 rounded-full bg-gradient-to-br from-red-600 to-red-700 text-white shadow-[0_15px_40px_rgba(239,68,68,0.4)] border-4 border-white cursor-pointer shrink-0 z-20"
      >
        {!isZoomedIn && (
          <>
            <span className="absolute -inset-3 rounded-full border border-red-500/40 animate-ping opacity-75 pointer-events-none" />
            <span className="absolute -inset-6 rounded-full border border-red-500/20 animate-pulse pointer-events-none" />

            <div className="text-center">
              <span className="block text-6xl sm:text-7xl font-black tracking-tight drop-shadow-md">
                6S+
              </span>
            </div>
          </>
        )}
      </motion.div>

      {/* --- SCENE 2: INTERACTIVE SLIDES (Clean White Projector Background) --- */}
      <AnimatePresence>
        {isZoomedIn && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0 z-50 flex flex-col items-center justify-between text-slate-800 p-6 md:p-12 bg-gradient-to-b from-slate-50 via-slate-100 to-slate-200"
          >
            {/* Ambient Background Glows */}
            <div className="absolute top-1/4 left-1/4 h-80 w-80 rounded-full bg-red-500/5 blur-3xl pointer-events-none z-0" />
            <div className="absolute bottom-1/4 right-1/4 h-80 w-80 rounded-full bg-blue-500/5 blur-3xl pointer-events-none z-0" />
            

            {/* Core Slide Content with Swipe Animations */}
            <div className="flex-1 flex items-center justify-center w-full max-w-4xl relative px-4 md:px-12 z-10">
              
              {/* Floating Left Navigation Arrow */}
              <button 
                onClick={handlePrev}
                className="absolute left-0 md:left-4 z-30 p-3 rounded-full bg-white/80 hover:bg-slate-50 active:scale-95 transition-all text-slate-600 border border-white hover:scale-105 shadow-xs flex items-center justify-center cursor-pointer"
                aria-label="Previous step"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={currentItem.id}
                  custom={direction}
                  variants={slideVariants as any}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="flex flex-col items-center text-center select-text py-4"
                >
                  {/* Huge Decorative SVG Icon representation */}
                  <div className="p-5 md:p-6 bg-red-50 rounded-full mb-6 border border-red-100 shadow-inner scale-110 md:scale-125">
                    <ItemIcon iconType={currentItem.iconType} className="w-10 h-10 md:w-12 md:h-12 text-red-600" />
                  </div>

                  <h2 className="text-4xl sm:text-6xl font-black tracking-tight mb-2 drop-shadow-xs leading-none text-slate-900">
                    {currentItem.id}. {currentItem.en}
                  </h2>
                  
                  <h3 className="text-2xl sm:text-3xl font-bold text-red-600 mb-6 font-sans">
                    {currentItem.kh}
                  </h3>
                  
                  <p className="max-w-2xl text-base sm:text-lg text-slate-600 leading-relaxed font-medium">
                    {currentItem.descEn}
                  </p>
                  
                  <p className="max-w-2xl text-base sm:text-lg text-slate-500 leading-relaxed font-sans font-medium mt-3">
                    {currentItem.descKh}
                  </p>
                </motion.div>
              </AnimatePresence>

              {/* Floating Right Navigation Arrow */}
              <button 
                onClick={handleNext}
                className="absolute right-0 md:right-4 z-30 p-3 rounded-full bg-white/80 hover:bg-slate-50 active:scale-95 transition-all text-slate-600 border border-white hover:scale-105 shadow-xs flex items-center justify-center cursor-pointer"
                aria-label="Next step"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>

            </div>

            {/* Bottom Controls Area (Dot indicator and Close button) */}
            <div className="mb-8 flex flex-col items-center gap-6 shrink-0 z-20">
              
              {/* Pagination Dots */}
              <div className="flex items-center gap-3">
                {focusItems.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleDotClick(idx)}
                    className={`h-2.5 w-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                      selectedItemIndex === idx 
                        ? "bg-red-600 scale-125 shadow-md shadow-red-500/10" 
                        : "bg-slate-300 hover:bg-slate-400"
                    }`}
                    aria-label={`Go to slide ${idx + 1}`}
                  />
                ))}
              </div>

              {/* Back to main overview */}
              <button
                onClick={() => setIsZoomedIn(false)}
                className="px-6 py-2.5 rounded-full bg-slate-900 text-white font-bold text-sm shadow-md hover:bg-slate-800 hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer flex items-center gap-2 border border-slate-950"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back to 6S Ecosystem
              </button>

            </div>

          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation Instruction Pill at Bottom */}
      <div className="absolute bottom-6 z-30 pointer-events-none">
        <span className="text-xs font-semibold text-slate-400 bg-white/80 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-slate-200 shadow-sm">
          {isZoomedIn ? "Scroll up or click arrows to navigate, or click back button" : "Scroll down, click circles, or click center hub to inspect"}
        </span>
      </div>

    </section>
  );
}