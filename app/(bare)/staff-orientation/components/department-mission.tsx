"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Variants } from "framer-motion";
import Image from "next/image";

// Structured data for all 9 departments. You can use file paths OR emojis seamlessly!
const departments = [
  {
    id: 1,
    label: "Human Resources",
    des_en: "To attract, develop, and retain talented people who drive our company’s growth and success.",
    des_kh: "ដើម្បីទាក់ទាញ អភិវឌ្ឈ និងរក្សាទុកបុគ្គលិកដែលមានសមត្ថភាព ដើម្បីជំរុញភាពរីកចំរើន និងជោគជ័យរបស់ក្រុមហ៊ុន។",
    icon: "/images/icon/hr.svg",
    level: "Core Pillar",
  },
  {
    id: 2,
    label: "Admin Operations",
    des_en: "We serve with care, manage with system, and support with heart.",
    des_kh: "យើងបម្រើដោយការយកចិត្តទុកដាក់ គ្រប់គ្រងដោយប្រព័ន្ធ និងគាំទ្រដោយបេះដូង។",
    icon: "/images/icon/admin.svg",
    level: "Operations",
  },
  {
    id: 3,
    label: "Marketing",
    des_en: "To drive business growth through bold creativity, smart digital engagement, and marketing innovation that sets new benchmarks in our industry.",
    des_kh: "ដើម្បីជំរុញអាជីវកម្មឲ្យរីកចម្រើន តាមរយៈសិល្បៈនៃការច្នៃប្រឌិតដ៏មានឥទ្ធិពល ជាមួយការចូលរួមក្នុងឌីជីជលដ៏ឆ្លាតវៃ និងការច្នៃប្រឌិតផ្នែកទីផ្សារ ដែលបង្កើតស្តង់ដាថ្មីក្នុងវិស័យការងាររបស់យើង។",
    icon: "/images/icon/marketing.svg",
    level: "Growth",
  },
  {
    id: 4,
    label: "Product Intelligence",
    des_en: "To be the knowledge hub of the company by deeply understanding every product, educating our customers, and empowering our teams with the right insights to succeed.",
    des_kh: "ជាបណ្តុំចំណេះដឹងរបស់ក្រុមហ៊ុន ដោយយល់ដឹងស៊ីជំរៅអំពីផលិតផលទាំងអស់ ផ្តល់កាណែនំាប្រឹក្សាដល់អតិថិជន និងបង្កើនសមត្ថភាពក្រុមការងាររបស់យើងជាមួយនឹងចំណេះដឹងត្រឹមត្រូវដើម្បីទទួលបានជោគជ័យ។",
    icon: "/images/icon/product.svg",
    level: "Intelligence",
  },
  {
    id: 5,
    label: "Supply & Logistics",
    des_en: "To be the final touchpoint that leaves a lasting impression—ensuring each delivery reflects our dedication to care, quality, and customer satisfaction.",
    des_kh: "ដើម្បីជាការបញ្ចប់ការងារ ដែលផ្ដល់អារម្មណ៍ល្អចំពោះអតិថិជន ដោយធានាថាការដឹកជញ្ជូននីមួយៗបង្ហាញពីការយកចិត្តទុកដាក់ ប្រុងប្រយ័ត្នពីគុណភាពលើផលិតផល និងការពេញចិត្តរបស់អតិថិជន។",
    icon: "/images/icon/delivery.svg",
    level: "Logistics",
  },
  {
    id: 6,
    label: "Commercial Sales",
    des_en: "We listen first, solve fast, and offer products/services that solve clients problems.",
    des_kh: "យើងស្តាប់ជាមុនសិន បន្ទាប់មកដោះស្រាយយ៉ាងរហ័ស និងផ្ដល់នូវផលិតផល/សេវាកម្មដែលដោះស្រាយបញ្ហារបស់អតិថិជន។",
    icon: "/images/icon/sale.svg",
    level: "Growth",
  },
  {
    id: 7,
    label: "Warehouse Inventory",
    des_en: "To manage and maintain inventory with accuracy, efficiency, and accountability.",
    des_kh: "ដើម្បីគ្រប់គ្រងនិងរក្សាសារពើភ័ណ្ឌ គឺគ្រប់គ្រងយ៉ាងសកម្ម និងទ្រទ្រង់បរិមាណត្រឹមត្រូវនៃស្ដុក(ផលិតផល និងសម្ភារៈ) ជាមួយនឹងភាពត្រឹមត្រូវ ប្រសិទ្ធភាព និង ការទទួលខុសត្រូវ។",
    icon: "/images/icon/warehouse.svg",
    level: "Operations",
  },
  {
    id: 8,
    label: "Creative Department",
    des_en: "Our mission is to bring ideas to life with speed, style, and storytelling that inspires.",
    des_kh: "បេសកកម្មរបស់យើងគឺដើម្បីពាំនាំគំនិតឲ្យក្លាយទៅជាការពិត ដោយភាពរហ័ស មានបច្ចេកទេស និងរឿងរ៉ាវដែលបំផុសគំនិតល្អៗ។",
    icon: "/images/icon/creative.svg",
    level: "Innovation",
  },
  {
    id: 9,
    label: "Customer Service",
    des_en: "To provide a seamless, personalized, and exceptional service experience that reflects the premium quality of our brand and exceeds the expectations of every valued customer.",
    des_kh: "ផ្តល់ជូនបទពិសោធន៍សេវាកម្មដ៏រលូន ភាពផ្ទាល់ខ្លួន និងល្អឥតខ្ចោះដែលឆ្លុះបង្ហាញពីគុណភាពស្តង់ដារកម្រិតខ្ពស់នៃកេរ្តិ៍ឈ្មោះក្រុមហ៊ុនរបស់យើង និងលើសពីការរំពឹងទុករបស់អតិថិជនគ្រប់រូប។",
    icon: "/images/icon/customer_service.svg",
    level: "Experience",
  },
];

type LanguageMode = "en" | "kh" | "both";

// --- HELPER COMPONENT: Robust Icon Renderer (Forces White on Selection/Hover) ---
function DeptIcon({ icon, className = "h-6 w-6", isSelected = false }: { icon: string; className?: string; isSelected?: boolean }) {
  const isImagePath = icon.startsWith("/") || icon.startsWith("http") || icon.includes(".");

  if (isImagePath) {
    return (
      <div className={`relative flex items-center justify-center pointer-events-none ${className}`}>
        <Image
          src={icon}
          alt="Department Icon"
          fill
          sizes="64px"
          className={`object-contain transition-all duration-300 ${
            isSelected 
              ? "brightness-0 invert drop-shadow-md" 
              : "opacity-80 group-hover:opacity-100 group-hover:brightness-0 group-hover:invert"
          }`}
        />
      </div>
    );
  }

  // Fallback for emojis or plain text icons
  return (
    <span 
      className={`flex items-center justify-center select-none pointer-events-none transition-all duration-300 ${className} text-xl sm:text-2xl drop-shadow-sm ${
        isSelected ? "brightness-200" : ""
      }`}
    >
      {icon}
    </span>
  );
}

// --- ANIMATION VARIANTS ---
const gridContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.15,
    },
  },
};

const blockVariants: Variants = {
  hidden: { 
    opacity: 0, 
    z: -60,
  },
  visible: { 
    opacity: 1, 
    z: 0,
    transition: { 
      type: "spring", 
      stiffness: 140, 
      damping: 16 
    },
  },
};

export default function DepartmentMission() {
  const [selectedId, setSelectedId] = useState<number>(1);
  const [lang, setLang] = useState<LanguageMode>("both");

  const activeDept = departments.find((d) => d.id === selectedId) || departments[0];

  return (
    <section className="relative min-h-screen w-full h-full bg-linear-to-b snap-start snap-always from-slate-50 via-slate-100 to-slate-200/60 py-16 px-4 text-slate-800 overflow-hidden flex flex-col justify-between items-center md:py-24 lg:px-12">
      
      {/* Soft Ambient Light Mode Glows */}
      <div className="absolute top-10 left-1/4 h-96 w-96 rounded-full bg-red-500/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 h-96 w-96 rounded-full bg-blue-500/5 blur-3xl pointer-events-none" />

      {/* --- SECTION HEADER & CONTROLS --- */}
      <div className="relative z-10 w-full max-w-7xl mx-auto flex flex-col items-center justify-between gap-6 md:flex-row mb-4 md:mb-6">
        <div className="text-center md:text-left">
          <h1 className="text-3xl mb-6 font-extrabold tracking-tight text-slate-900 sm:text-4xl md:text-5xl">
            Our Department <span className="text-red-500">Ecosystem</span>
          </h1>
          <p className="mt-2 text-slate-800 text-base md:text-xl max-w-2xl">
            Transform how people live by creating <span className="text-red-600 dark:text-red-400 font-bold text-lg">SMARTER, HEALTHIER</span> living environments and empowering people through <span className="text-red-600 dark:text-red-400 font-bold text-lg">INNOVATION</span> and <span className="text-red-600 dark:text-red-400 font-bold text-lg">EDUCATION</span> in Cambodia.
          </p>
        </div>

        {/* Clean Light Mode Language Selector Tabs */}
        <div className="flex items-center w-fit h-12 rounded-full bg-white/90 p-1 border border-white shadow-sm">
          {(["en", "kh", "both"] as LanguageMode[]).map((mode) => (
            <button 
              key={mode}
              onClick={() => setLang(mode)}
              className={`px-3 py-1.5 h-full rounded-full text-xs font-semibold transition-all duration-300 ${
                lang === mode
                  ? "bg-red-500 text-white shadow-md shadow-red-500/25 scale-105"
                  : "text-slate-800 hover:text-red-500"
              }`}
            >
              {mode === "en" && "English"}
              {mode === "kh" && "ភាសាខ្មែរ"}
              {mode === "both" && "Dual Display"}
            </button>
          ))}
        </div>
      </div>

      {/* --- MAIN ISOMETRIC WORKSPACE --- */}
      <div className="relative z-10 w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center my-auto">
        
        {/* Left: Isometric 3x3 Campus Grid */}
        <div className="lg:col-span-7 flex items-center justify-center py-6 md:py-8 overflow-visible">
          
          {/* Isometric Perspective Wrapper */}
          <motion.div 
            variants={gridContainerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="relative grid grid-cols-3 gap-6 sm:gap-8 p-8 sm:p-12 transition-transform duration-700 ease-out select-none"
            style={{
              transformStyle: "preserve-3d",
              transform: "rotateX(55deg) rotateZ(-45deg)",
            }}
          >
            {/* --- ISOMETRIC ALIGNED GRID FLOOR BACKGROUND --- */}
            <div 
              className="absolute -inset-8 rounded-3xl border border-white/80 bg-white/80 backdrop-blur-md shadow-[0_25px_60px_rgba(148,163,184,0.35)] -z-20 overflow-hidden pointer-events-none"
              style={{ transform: "translateZ(-30px)" }}
            >
              {/* Perfectly Aligned CSS Grid Pattern */}
              <div 
                className="absolute inset-0 opacity-40 pointer-events-none"
                style={{
                  backgroundImage: `
                    linear-gradient(to right, rgba(239, 68, 68, 0.15) 1px, transparent 1px),
                    linear-gradient(to bottom, rgba(239, 68, 68, 0.15) 1px, transparent 1px),
                    linear-gradient(to right, rgba(148, 163, 184, 0.25) 1px, transparent 1px),
                    linear-gradient(to bottom, rgba(148, 163, 184, 0.25) 1px, transparent 1px)
                  `,
                  backgroundSize: "96px 96px, 96px 96px, 24px 24px, 24px 24px",
                  maskImage: "radial-gradient(ellipse at center, black 40%, transparent 80%)",
                  WebkitMaskImage: "radial-gradient(ellipse at center, black 40%, transparent 80%)",
                }}
              />
              
              {/* Animated Glowing Floor Pulse */}
              <motion.div 
                animate={{ opacity: [0.3, 0.5, 0.3] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute inset-0 bg-linear-to-tr from-red-500/10 via-transparent to-blue-500/10 pointer-events-none"
              />
            </div>

            {/* Subtle Outer Boundary Blueprint Frame */}
            <div 
              className="absolute inset-2 rounded-2xl border-2 border-dashed border-red-500/20 -z-10 pointer-events-none"
              style={{ transform: "translateZ(-28px)" }}
            />

            {departments.map((dept) => {
              const isSelected = dept.id === selectedId;

              return (
                <motion.div
                  key={dept.id}
                  variants={blockVariants}
                  onClick={() => setSelectedId(dept.id)}
                  whileHover={{ z: isSelected ? 40 : 20 }} // Clean Z-elevation without scaling glitches
                  animate={{ 
                    z: isSelected ? 40 : 0,
                  }}
                  transition={{ 
                    type: "spring", stiffness: 160, damping: 16
                  }}
                  className="group relative cursor-pointer select-none"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  {/* --- TOP FACE (Main Illuminated Surface) --- */}
                  <div 
                    className={`flex flex-col items-center justify-between h-24 w-24 sm:h-32 sm:w-32 rounded-none p-3 sm:p-4 transition-colors duration-200 border ${
                      isSelected
                        ? "bg-linear-to-br from-red-500 to-red-600 border-red-400 shadow-2xl text-white font-bold"
                        : "bg-white/95 border-slate-200/80 text-slate-700 group-hover:bg-red-500 group-hover:border-red-400 group-hover:text-white "
                    }`}
                    style={{ transform: "translateZ(0px)" }}
                  >
                    <div className="w-full flex justify-between items-start pointer-events-none">
                      <span className={`font-mono text-[10px] sm:text-xs font-bold transition-colors ${isSelected ? "text-red-200" : "text-slate-400 group-hover:text-red-100"}`}>
                        #{String(dept.id).padStart(2, "0")}
                      </span>
                      
                      {/* Robust Icon Renderer */}
                      <DeptIcon icon={dept.icon} className="h-7 w-7 sm:h-9 sm:w-9" isSelected={isSelected} />
                    </div>

                    <span className="text-[11px] sm:text-xs text-center line-clamp-2 leading-tight font-semibold tracking-tight mt-auto pointer-events-none">
                      {dept.label}
                    </span>

                    {/* Active Pulse Indicator */}
                    {isSelected && (
                      <span className="absolute -top-1.5 -right-1.5 flex h-3.5 w-3.5 pointer-events-none">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                        <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-white border-2 border-red-600" />
                      </span>
                    )}
                  </div>

                  {/* --- LEFT SHADING EXTRUSION FACE (Mid-Tone 3D Wall) --- */}
                  <div 
                    className={`absolute bottom-0 left-0 w-5 sm:w-6 h-full rounded-l-none origin-left transition-colors duration-200 border-l border-b pointer-events-none ${
                      isSelected 
                        ? "bg-linear-to-b from-red-600 to-red-700 border-red-800" 
                        : "bg-slate-200/95 group-hover:bg-red-600 border-slate-300 group-hover:border-red-800"
                    }`}
                    style={{
                      transform: "rotateY(90deg) translateZ(0px)",
                      width: "22px",
                    }}
                  />

                  {/* --- BOTTOM/RIGHT SHADING EXTRUSION FACE (Darkest 3D Shadow Wall) --- */}
                  <div 
                    className={`absolute bottom-0 left-0 w-full h-5 sm:h-6 rounded-b-none origin-bottom transition-colors duration-200 border-r border-b pointer-events-none ${
                      isSelected 
                        ? "bg-linear-to-r from-red-700 to-red-800 border-red-900" 
                        : "bg-slate-300/95 group-hover:bg-red-700 border-slate-400/60 group-hover:border-red-900"
                    }`}
                    style={{
                      transform: "rotateX(90deg) translateZ(0px)",
                      height: "22px",
                    }}
                  />

                  {/* Realistic Ground Drop Shadow Underneath Block */}
                  <div 
                    className={`absolute inset-0 rounded-2xl blur-md transition-all duration-200 -z-10 pointer-events-none ${
                      isSelected 
                        ? "bg-red-500/50 opacity-100" 
                        : "bg-slate-400/50 opacity-40 group-hover:opacity-70 group-hover:bg-red-500/30"
                    }`}
                    style={{ transform: "translateZ(-26px)" }}
                  />
                </motion.div>
              );
            })}
          </motion.div>
        </div>

        {/* Right: Active Department Frosted Glass Detail Panel (EXACTLY AS PROVIDED) */}
        <div className="lg:col-span-5 flex flex-col justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeDept.id}
              initial={{ opacity: 0, x: 20, scale: 0.98 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -20, scale: 0.98 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="relative overflow-hidden rounded-3xl bg-white/80 p-8 md:p-10 border border-white shadow-2xl shadow-slate-200/80 backdrop-blur-xl ring-1 ring-slate-200/60"
            >
              {/* Department Header */}
              <div className="flex items-center justify-between mb-6 border-b border-slate-200/80 pb-6">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center">
                    <DeptIcon icon={activeDept.icon} className="h-full w-full" isSelected={false} />
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest text-red-600">
                      {activeDept.level}
                    </span>
                    <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900 mt-0.5">
                      {activeDept.label}
                    </h2>
                  </div>
                </div>
              </div>

              {/* Animated Bilingual Mission Statement */}
              <div className="space-y-4">
                {(lang === "kh" || lang === "both") && (
                  <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
                    <p className="text-base md:text-lg leading-relaxed text-slate-700 font-medium">
                      &ldquo;{activeDept.des_kh}&rdquo;
                    </p>
                  </motion.div>
                )}

                {(lang === "en" || lang === "both") && (
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    transition={{ duration: 0.2, delay: lang === "both" ? 0.1 : 0 }}
                    className={lang === "both" ? "pt-4 border-t border-slate-100" : ""}
                  >
                    <p className="text-base md:text-lg leading-relaxed text-slate-800 font-semibold">
                      &ldquo;{activeDept.des_en}&rdquo;
                    </p>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

      </div>
    </section>
  );
}