"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";

// Sample data for the QR codes. Replace the 'src' with your actual image paths.
const qrCodes = [
  { id: 1, platform: "Website", src: "/images/website.svg" },
  { id: 2, platform: "LinkedIn", src: "/images/linkedin.png" },
  { id: 3, platform: "Facebook", src: "/images/facebook.svg" },
  { id: 4, platform: "Telegram", src: "/images/telegram.svg" },
];

// Animation variants for the initial page load
const containerVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.6,
      ease: "easeOut",
      staggerChildren: 0.15,
      delayChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 100, damping: 15 },
  },
};

// Animation variants for QR code switching
const qrVariants = {
  initial: { opacity: 0, scale: 0.8, rotate: -3 },
  animate: { 
    opacity: 1, 
    scale: 1, 
    rotate: 0,
    transition: { type: "spring", stiffness: 200, damping: 20 }
  },
  exit: { 
    opacity: 0, 
    scale: 0.8, 
    rotate: 3,
    transition: { duration: 0.15 }
  },
};

export default function Footer() {
  // Default to the first QR code (Website)
  const [activeTab, setActiveTab] = useState(qrCodes[0]);

  return (
    <section className="relative z-10 flex h-full min-h-screen w-full snap-start snap-always flex-col items-center justify-center text-center">
      <motion.div
        variants={containerVariants as any}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: false, amount: 0.4 }}
        className="relative w-full max-w-7xl overflow-hidden bg-card/60 backdrop-blur-xl rounded-3xl border border-white shadow-xs  transition-all p-10 md:p-10"
      >


        <motion.h2
          variants={itemVariants as any}
          className="relative z-10 mb-6 text-4xl font-bold tracking-tight text-primary md:text-5xl lg:text-6xl"
        >
          Thank you for your attention!
        </motion.h2>

        <motion.p
          variants={itemVariants as any}
          className="relative z-10 mb-8 text-xl opacity-80 md:text-2xl"
        >
         Scan to connect and learn more
        </motion.p>

        {/* --- TAB NAVIGATION BUTTONS --- */}
        <motion.div 
          variants={itemVariants as any}
          className="relative z-10 mb-10 flex flex-wrap w-fit items-center justify-center gap-2 md:gap-4 bg-black/5 dark:bg-white/5 p-2 rounded-2xl mx-auto border-white"
          role="tablist"
        >
          {qrCodes.map((tab) => {
            const isActive = activeTab.id === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab)}
                role="tab"
                aria-selected={isActive}
                className={`relative px-6 py-3 rounded-xl font-semibold text-sm md:text-base transition-colors duration-200 z-10 ${
                  isActive 
                    ? "text-white dark:text-black" 
                    : "text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white"
                }`}
              >
                {/* Active Tab Background Pill Animation */}
                {isActive && (
                  <motion.div
                    layoutId="activeTabPill"
                    className="absolute inset-0 bg-primary dark:bg-white rounded-xl -z-10 shadow-sm"
                    transition={{ type: "spring", stiffness: 300, damping: 25 }}
                  />
                )}
                {tab.platform}
              </button>
            );
          })}
        </motion.div>

        {/* --- ACTIVE QR CODE DISPLAY AREA --- */}
        <motion.div 
          variants={itemVariants as any}
          className="relative z-10 flex flex-col items-center justify-center min-h-[320px]"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab.id}
              variants={qrVariants as any}
              initial="initial"
              animate="animate"
              exit="exit"
              className="flex flex-col items-center justify-center gap-4"
            >
              {/* High-contrast white box to guarantee camera autofocus & scannability */}
              <div className="relative flex aspect-square w-full max-w-[300px] sm:max-w-[300px] items-center justify-center rounded-3xl bg-white p-4">
                <Image
                  src={activeTab.src}
                  alt={`QR Code for ${activeTab.platform}`}
                  width={280}
                  height={280}
                  priority
                  className="h-full w-full object-contain mix-blend-multiply select-none"
                />
              </div>

              {/* Helper text below the active QR */}
              <motion.div 
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="flex items-center gap-2 text-sm md:text-base font-medium opacity-75 mt-2"
              >
                <span className="font-bold underline decoration-primary decoration-2 underline-offset-4 opacity-100">
                  {activeTab.platform}
                </span>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </motion.div>

      </motion.div>
    </section>
  );
}