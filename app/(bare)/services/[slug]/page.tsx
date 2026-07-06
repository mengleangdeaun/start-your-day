"use client";

import React from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, CheckCircle2, Truck, BarChart3, Laptop, Rocket } from "lucide-react";
import { servicesData } from "@/lib/services-data";
import { ScrollArea } from "@/components/ui/scroll-area";

// Map string keys to Lucide React components
const iconMap = {
  Truck,
  BarChart3,
  Laptop,
  Rocket
};

const fadeUp = {
  hidden: { opacity: 0, y: 25 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.12 } }
};

export default function ServiceDetailPage() {
  const params = useParams() as any;
  const slug = params?.slug as string;

  const desktopActiveRef = React.useRef<HTMLAnchorElement>(null);
  const mobileActiveRef = React.useRef<HTMLAnchorElement>(null);

  React.useEffect(() => {
    if (desktopActiveRef.current) {
      desktopActiveRef.current.scrollIntoView({ block: "nearest" });
    }
    if (mobileActiveRef.current) {
      mobileActiveRef.current.scrollIntoView({ block: "nearest" });
    }
  }, [slug]);

  // Retrieve matching service detail from mock data
  const service = servicesData.find((item) => item.slug === slug);

  // If service does not exist, render a clean 404 block
  if (!service) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-slate-50 p-6">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Service Not Found</h2>
        <p className="text-slate-600 mb-4">The service slug you requested does not exist.</p>
        <Link 
          href="/staff-orientation" 
          className="px-6 py-3 rounded-full bg-slate-900 text-white font-bold text-sm shadow-md hover:bg-slate-800 transition-all"
        >
          Return to Orientation
        </Link>
      </div>
    );
  }

  const ServiceIcon = iconMap[service.iconName] || Truck;

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-slate-50 via-slate-100 to-slate-200/80 flex items-center justify-center p-4 md:p-8 select-none lg:pr-80">
      
      {/* Decorative Blur Glows */}
      <div className="fixed top-[-10%] left-[-10%] w-[45%] h-[45%] rounded-full bg-red-500/5 blur-[120px] pointer-events-none z-0" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[45%] h-[45%] rounded-full bg-blue-500/5 blur-[120px] pointer-events-none z-0" />

      <div className="max-w-7xl w-full z-10 relative flex flex-col gap-6 md:gap-8">
        

        {/* Dynamic Details Layout Wrapper */}
        <motion.div 
          variants={staggerContainer as any}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start"
        >
          
          {/* --- LEFT COLUMN: BEAUTIFUL BENTO GRID OF IMAGES --- */}
          <motion.div 
            variants={fadeUp as any} 
            className="lg:col-span-7 grid grid-cols-3 gap-3 md:gap-4 w-full"
          >
            {/* Image 1: Main Large Image */}
            <div className="col-span-2 row-span-2 relative h-[340px] md:h-[400px] rounded-3xl overflow-hidden shadow-md group border border-slate-200">
              <Image 
                src={service.images[0]} 
                alt={`${service.title} primary preview`}
                fill
                sizes="(max-w-768px) 66vw, 45vw"
                className="object-cover group-hover:scale-103 transition-transform duration-500"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
            </div>

            {/* Image 2: Small Top Right Image */}
            <div className="col-span-1 row-span-1 relative h-[160px] md:h-[190px] rounded-3xl overflow-hidden shadow-sm group border border-slate-200">
              <Image 
                src={service.images[1]} 
                alt={`${service.title} detail preview 1`}
                fill
                sizes="(max-w-768px) 33vw, 25vw"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>

            {/* Image 3: Small Bottom Right Image */}
            <div className="col-span-1 row-span-1 relative h-[160px] md:h-[190px] rounded-3xl overflow-hidden shadow-sm group border border-slate-200">
              <Image 
                src={service.images[2]} 
                alt={`${service.title} detail preview 2`}
                fill
                sizes="(max-w-768px) 33vw, 25vw"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>

            {/* Image 4: Bottom Banner Image */}
            <div className="col-span-1 row-span-1 relative h-[160px] md:h-[190px] rounded-3xl overflow-hidden shadow-sm group border border-slate-200">
              <Image 
                src={service.images[3]} 
                alt={`${service.title} layout banner`}
                fill
                sizes="(max-w-768px) 100vw, 70vw"
                className="object-cover group-hover:scale-103 transition-transform duration-500"
              />
            </div>

            {/* Image 5: Small Bottom Banner Image */}
            <div className="col-span-1 row-span-1 relative h-[160px] md:h-[190px] rounded-3xl overflow-hidden shadow-sm group border border-slate-200">
              <Image 
                src={service.images[4]} 
                alt={`${service.title} layout banner`}
                fill
                sizes="(max-w-768px) 100vw, 70vw"
                className="object-cover group-hover:scale-103 transition-transform duration-500"
              />
            </div>
            
            <div className="col-span-1 row-span-1 relative h-[160px] md:h-[190px] rounded-3xl overflow-hidden shadow-sm group border border-slate-200">
              <Image 
                src={service.images[5]} 
                alt={`${service.title} layout banner`}
                fill
                sizes="(max-w-768px) 100vw, 70vw"
                className="object-cover group-hover:scale-103 transition-transform duration-500"
              />
            </div>
          </motion.div>

          {/* --- RIGHT COLUMN: SERVICE DESCRIPTIONS --- */}
          <motion.div 
            variants={fadeUp as any} 
            className="lg:col-span-5 flex flex-col"
          >
            {/* Header Content */}
            <div className="flex items-start gap-4.5 mb-6">
              {/* Service Icon Dock */}
              {/* <div className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl shadow-xs shrink-0 scale-105 md:scale-110">
                <ServiceIcon className="w-7 h-7" />
              </div> */}
              
              <div>
                <h1 className="text-3xl md:text-4xl lg:text-5xl font-black text-slate-900 leading-none tracking-tight">
                  {service.title}
                </h1>
                <h2 className="text-xl md:text-2xl font-bold text-red-600 font-sans mt-2">
                  {service.khTitle}
                </h2>
              </div>
            </div>

            {/* Bilingual Specification Text */}
            <div className="space-y-4 md:space-y-5 text-slate-600 font-medium leading-relaxed">
              <p className="text-base md:text-lg select-text text-slate-700 font-medium">
                {service.longDesc}
              </p>
              <p className="text-base md:text-lg select-text text-slate-500 font-sans font-medium pt-3 border-t border-slate-200/60">
                {service.khLongDesc}
              </p>
            </div>
          </motion.div>

        </motion.div>

        {/* Mobile-only Services Menu Card */}
        <div className="block lg:hidden mt-8 bg-white/60 backdrop-blur-md border border-white/80 p-4 rounded-3xl shadow-xs">
          <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest mb-3 px-2">Services Menu</h3>
          <ScrollArea className="h-[180px]">
            <div className="flex flex-col gap-1 pr-3.5">
              {servicesData.map((item) => {
                const isActive = item.slug === slug;
                return (
                  <Link
                    key={item.slug}
                    href={`/services/${item.slug}`}
                    ref={isActive ? mobileActiveRef : undefined}
                    scroll={false}
                    className={`relative p-2 rounded-xl text-sm font-extrabold transition-all duration-300 flex items-center gap-3 cursor-pointer select-none ${
                      isActive 
                        ? "text-white" 
                        : "text-slate-600 hover:text-slate-950 hover:bg-slate-100/50"
                    }`}
                  >
                    {isActive && (
                      <div className="absolute inset-0 bg-red-600 rounded-xl z-0" />
                    )}
                    <span className="relative z-10">{item.title}</span>
                  </Link>
                );
              })}
            </div>
          </ScrollArea>
        </div>

      </div>

      {/* Sticky Right Sidebar for Services Menu (Desktop only) */}
      <div className="fixed right-0 top-0 h-screen w-80 bg-white/70 backdrop-blur-xl border-l border-slate-200/60 p-8 shadow-2xl z-30 flex flex-col justify-center gap-6 hidden lg:flex">
        <div className="flex items-center gap-2">
          <Link 
            href="/staff-orientation?slide=4" 
            className="group flex items-center gap-2 px-4 py-2 rounded-full bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 transition-all font-semibold text-xs cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
            Orientation
          </Link>
        </div>
        
        <div>
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 px-2">Services Menu</h3>
          <ScrollArea className="h-[480px] -mr-4">
            <div className="flex flex-col gap-1 pr-3.5">
              {servicesData.map((item) => {
                const isActive = item.slug === slug;
                return (
                  <Link
                    key={item.slug}
                    href={`/services/${item.slug}`}
                    ref={isActive ? desktopActiveRef : undefined}
                    scroll={false}
                    className={`relative px-4 py-3 rounded-2xl text-sm font-extrabold transition-all duration-300 flex items-center gap-3 cursor-pointer select-none ${
                      isActive 
                        ? "text-white" 
                        : "text-slate-600 hover:text-slate-950 hover:bg-slate-100/50"
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="activeServiceRightSideTab"
                        className="absolute inset-0 bg-red-600 rounded-2xl z-0"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                    <span className="relative z-10">{item.title}</span>
                  </Link>
                );
              })}
            </div>
          </ScrollArea>
        </div>
      </div>

    </div>
  );
}
