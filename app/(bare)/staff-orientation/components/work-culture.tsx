"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { 
  Cpu, 
  Zap, 
  Users, 
  Briefcase, 
  Target, 
  ShieldCheck, 
  Award 
} from "lucide-react";

// Culture items with localized content, custom icons, and premium colors
const cultureItems = [
  {
    id: 1,
    en: "Technology oriented",
    kh: "មានមូលដ្ឋានលើបច្ចេកវិទ្យា",
    descEn: "Embracing cutting-edge tools and systems to scale capabilities.",
    descKh: "ប្រើប្រាស់ប្រព័ន្ធបច្ចេកវិទ្យាទំនើប ដើម្បីបង្កើនសមត្ថភាពការងារ។",
    icon: Cpu,
    span: "md:col-span-1",
    color: "from-blue-500/10 via-cyan-500/5 to-transparent",
    borderColor: "hover:border-blue-500/50",
    iconColor: "text-blue-500 bg-blue-500/10",
  },
  {
    id: 2,
    en: "Fast pace",
    kh: "ការងាររហ័ស",
    descEn: "Moving swiftly and adapting rapidly to changes.",
    descKh: "ធ្វើសកម្មភាពរហ័ស និងបន្សាំខ្លួនទៅនឹងការផ្លាស់ប្តូរបានលឿន។",
    icon: Zap,
    span: "md:col-span-1",
    color: "from-amber-500/10 via-orange-500/5 to-transparent",
    borderColor: "hover:border-amber-500/50",
    iconColor: "text-amber-500 bg-amber-500/10",
  },
  {
    id: 3,
    en: "Mutual respect",
    kh: "គោរពគ្នាទៅវិញទៅមក",
    descEn: "Fostering an inclusive workplace built on dignity.",
    descKh: "បង្កើតបរិយាកាសការងារដែលផ្តល់តម្លៃ និងកិត្តិយសដល់គ្នាទៅវិញទៅមក។",
    icon: Users,
    span: "md:col-span-1",
    color: "from-emerald-500/10 via-teal-500/5 to-transparent",
    borderColor: "hover:border-emerald-500/50",
    iconColor: "text-emerald-500 bg-emerald-500/10",
  },
  {
    id: 4,
    en: "Family, yet professional",
    kh: "ការងារជាលក្ខណះគ្រួសារ តែប្រកបដោយវិជ្ជាជីវៈ",
    descEn: "Warm relationships integrated with high-standard business execution.",
    descKh: "ទំនាក់ទំនងជិតស្និទ្ធដូចគ្រួសារ រួមផ្សំការអនុវត្តការងារប្រកបដោយវិជ្ជាជីវៈខ្ពស់។",
    icon: Briefcase,
    span: "md:col-span-2",
    color: "from-purple-500/10 via-indigo-500/5 to-transparent",
    borderColor: "hover:border-purple-500/50",
    iconColor: "text-purple-500 bg-purple-500/10",
  },
  {
    id: 5,
    en: "Result oriented",
    kh: "ផ្តោតលើលទ្ធផល",
    descEn: "Prioritizing outcomes and key achievements.",
    descKh: "ការផ្តល់អាទិភាពលើលទ្ធផលការងារ និងសមិទ្ធផលសំខាន់ៗ។",
    icon: Target,
    span: "md:col-span-1",
    color: "from-red-500/10 via-rose-500/5 to-transparent",
    borderColor: "hover:border-red-500/50",
    iconColor: "text-red-500 bg-red-500/10",
  },
  {
    id: 6,
    en: "Trust",
    kh: "ទំនុកចិត្ត / ភាពជឿជាក់",
    descEn: "Building transparency and reliability across all levels.",
    descKh: "កសាងតម្លាភាព និងភាពជឿជាក់ខ្ពស់នៅគ្រប់កម្រិតការងារ។",
    icon: ShieldCheck,
    span: "md:col-span-1",
    color: "from-indigo-500/10 via-violet-500/5 to-transparent",
    borderColor: "hover:border-indigo-500/50",
    iconColor: "text-indigo-500 bg-indigo-500/10",
  },
  {
    id: 7,
    en: "High responsibility",
    kh: "មានទំនួលខុសត្រូវខ្ពស់",
    descEn: "Taking full ownership of tasks and their impacts.",
    descKh: "ទទួលខុសត្រូវទាំងស្រុងលើការងារ និងលទ្ធផលនៃការងារ។",
    icon: Award,
    span: "md:col-span-1",
    color: "from-rose-500/10 via-orange-500/5 to-transparent",
    borderColor: "hover:border-rose-500/50",
    iconColor: "text-rose-500 bg-rose-500/10",
  },
];

// Animation presets
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeOut" },
  },
};

export default function WorkCultureSection() {
  return (
    <section className="relative z-10 flex h-full min-h-screen w-full snap-start snap-always flex-col items-center justify-center overflow-hidden bg-muted/10 px-4 py-8 md:px-8 lg:px-16">
      {/* Background Decorative Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60%] h-[60%] bg-primary/5 blur-[120px] rounded-full pointer-events-none z-0" />

      {/* Header Section */}
      <div className="text-center mb-6 relative z-10 shrink-0">
        <h2 className="text-3xl md:text-5xl font-black tracking-tight">
          Work Culture
        </h2>
      </div>

      {/* Bento Grid Container */}
      <motion.div 
        variants={containerVariants as any}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: false, amount: 0.2 }}
        className="relative z-10 w-full max-w-7xl"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full auto-rows-fr">
          
          {/* Card 0: SVG Illustration (Clean floating display, no card container wrapper) */}
          <motion.div
            variants={itemVariants as any}
            className="relative md:col-span-1 flex flex-col items-center justify-center min-h-[140px] select-none pointer-events-none"
          >
            <motion.div
              animate={{
                y: [-6, 6, -6],
                rotate: [0, 0.5, 0, -0.5, 0],
              }}
              transition={{
                repeat: Infinity,
                duration: 6,
                ease: "easeInOut",
              }}
              className="relative w-full h-full max-h-[150px] md:max-h-[180px] aspect-square flex items-center justify-center"
            >
              <Image
                src="/images/work-culture.svg"
                alt="Work Culture Illustration"
                fill
                priority
                sizes="(max-width: 768px) 100vw, 300px"
                className="object-contain"
              />
            </motion.div>
          </motion.div>

          {/* Cards 1 to 7: Culture Values */}
          {cultureItems.map((item) => {
            const IconComponent = item.icon;
            return (
              <motion.div
                key={item.id}
                variants={itemVariants as any}
                whileHover={{ y: -4, scale: 1.01 }}
                className={`relative overflow-hidden bg-card/65 backdrop-blur-xl p-4 md:p-5 rounded-2xl border border-white shadow-xs transition-all duration-300 ${item.borderColor} ${item.span} group flex flex-col justify-between min-h-[140px] dark:border-white/10 dark:bg-zinc-900/40`}
              >
                {/* Subtle Gradient Glow inside the card */}
                <div className={`absolute inset-0 bg-gradient-to-br ${item.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none`} />

                {/* Card Content */}
                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-3 mb-2">
                    {/* Icon */}
                    <div className={`p-2 rounded-xl ${item.iconColor} shrink-0 shadow-inner group-hover:scale-105 transition-transform duration-300`}>
                      <IconComponent className="w-5 h-5" />
                    </div>
                    
                    {/* Badge / Number */}
                    <span className="font-mono text-xs font-bold text-muted-foreground/60 group-hover:text-primary transition-colors duration-300">
                      0{item.id}
                    </span>
                  </div>

                  {/* Titles */}
                  <div className="space-y-0.5">
                    <h3 className="text-lg md:text-xl font-bold tracking-tight text-foreground leading-snug group-hover:text-primary transition-colors duration-300">
                      {item.en}
                    </h3>
                    <h4 className="text-sm md:text-base font-medium text-muted-foreground/80 leading-relaxed font-sans">
                      {item.kh}
                    </h4>
                  </div>
                </div>

                {/* Descriptions */}
                <div className="relative z-10 mt-3 border-t border-muted/20 pt-2 shrink-0">
                  <p className="text-xs text-muted-foreground leading-snug">
                    {item.descEn}
                  </p>
                  <p className="text-xs text-muted-foreground/60 leading-snug font-sans mt-0.5">
                    {item.descKh}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </section>
  );
}
