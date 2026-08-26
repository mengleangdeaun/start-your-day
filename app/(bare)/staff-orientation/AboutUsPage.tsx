"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { 
  ShieldCheck, 
  Scale, 
  Compass, 
  Target, 
  HandHeart, 
  Eye,
  Truck, 
  BarChart3, 
  Laptop, 
  Rocket 
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { servicesData } from "@/lib/services-data";
import BelieveSection from "./components/our-believe";
import Footer from "./components/footer"; 
import DnaSection from "./components/dna-section";
import SixSFocusSlide from "./components/sixS";
import DepartmentMission from "./components/department-mission";
import WorkCultureSection from "./components/work-culture";

const iconMap = {
  Truck,
  BarChart3,
  Laptop,
  Rocket
};

// Expanded Mock Data tailored for operations and tech
const companyData = {
  name: "SCC Group",
  tagline: "KEEP DOING, KEEP CREATING.",
  about: "Established in 2007 through a strategic collaboration between Cambodian and Singaporean investors, SCC Group was founded with a singular mandate: to solve the most pressing environmental infrastructure challenges within the Kingdom.",
  business:[
    {name: "S-COOL CAMBODIA", desc: "Premium architectural/automotive heat rejection and paint protection films", img: "/images/s-cool.png"},
    {name: "SCC HIRING", desc: "Streamlined recruitment and talent acquisition platform", img: "/images/scc_hiring.jpg"},
    {name: "EZ Market", desc: "Marketplace for quality construction materials", img: "/images/ez-market.JPG"},
    {name: "GO GREEN", desc: "FRP Roofing , Polycarbonate, Hallow Sheet, UPVC Roofing, Shingle Roofing and Antique Roofing", img: "/images/go-green.jpg"},
    {name: "Cool House Trading ", desc: "We are supply all products related to cooling materials/products, energy efficient and green products.", img: "/images/cool-house.png"},
    {name: "Depo456 ", desc: "Supply wholesale of construction materials", img: "/images/depo456.jpg"}
  ],
  services: servicesData,
  philosophy: [
    { title: "MISSION", desc: "We offer high-quality products and services that solve core infrastructure problems for our customers.", icon: "/images/mission.gif" },
    { title: "VISION", desc: "To make permanent, compounding positive changes to the lives of the people where we operate our business.", icon: "/images/rocket.gif" },
    { title: "DREAM", desc: "SCC Group will be a vibrant international company that combines people with great talents from different culture and expertise to make meaningful and valuable products, services that will improve the quality of life for our customers.", icon: "/images/dream.gif" },
  ],

  values: [
    { title: "Integrity", desc: "We do what we say. No gap between our words and actions.", icon: ShieldCheck },
    { title: "Fairness", desc: "Every stakeholder is treated with equal respect and impartiality.", icon: Scale },
    { title: "Ethics", desc: "Optimizing workflows for faster, smarter results.", icon: Compass },
    { title: "Accountability", desc: "We own our outcomes - successes and failures alike. The foundation of trust inside and outside our organization.", icon: Target },
    { title: "Responsibility", desc: "We take ownership of our impact on every community we touch.", icon: HandHeart },
    { title: "Transparency", desc: "Open communication with every partner, client, and community we serve.", icon: Eye },
  ],
  milestones: [
    { year: "2023", event: "Core Operations Established" },
    { year: "2024", event: "Digital Integration & Ad-Tracking Rollouts" },
    { year: "2025", event: "Logistics Network Expansion" },
    { year: "2026", event: "Next-Gen SaaS Infrastructure Launch" },
  ],
};

// Reusable animation variants
const fadeUp: any = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } }
};

const staggerContainer: any = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.2 } }
};

function StaffOrientationContent() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const totalSlides = 13;

  const searchParams = useSearchParams();

  useEffect(() => {
    const slideParam = searchParams?.get("slide");
    if (slideParam) {
      const slideIndex = parseInt(slideParam, 10);
      if (!isNaN(slideIndex) && slideIndex >= 0 && slideIndex < totalSlides) {
        setActiveIndex(slideIndex);
      }
    }
  }, [searchParams]);

  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (isTransitioning) return;
      
      const deltaY = e.deltaY;
      if (Math.abs(deltaY) < 30) return;

      setIsTransitioning(true);
      if (deltaY > 0) {
        setActiveIndex((prev) => (prev < totalSlides - 1 ? prev + 1 : prev));
      } else {
        setActiveIndex((prev) => (prev > 0 ? prev - 1 : prev));
      }

      setTimeout(() => {
        setIsTransitioning(false);
      }, 1000);
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    return () => window.removeEventListener("wheel", handleWheel);
  }, [isTransitioning]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isTransitioning) return;

      if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        setIsTransitioning(true);
        setActiveIndex((prev) => (prev < totalSlides - 1 ? prev + 1 : prev));
        setTimeout(() => setIsTransitioning(false), 1000);
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        setIsTransitioning(true);
        setActiveIndex((prev) => (prev > 0 ? prev - 1 : prev));
        setTimeout(() => setIsTransitioning(false), 1000);
      } else if (e.key === " ") {
        e.preventDefault();
        setIsTransitioning(true);
        if (e.shiftKey) {
          setActiveIndex((prev) => (prev > 0 ? prev - 1 : prev));
        } else {
          setActiveIndex((prev) => (prev < totalSlides - 1 ? prev + 1 : prev));
        }
        setTimeout(() => setIsTransitioning(false), 1000);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isTransitioning]);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isTransitioning || !touchStart) return;
    const touchEnd = e.targetTouches[0].clientY;
    const diff = touchStart - touchEnd;

    if (Math.abs(diff) < 50) return;

    setIsTransitioning(true);
    if (diff > 0) {
      setActiveIndex((prev) => (prev < totalSlides - 1 ? prev + 1 : prev));
    } else {
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : prev));
    }
    setTouchStart(null);
    setTimeout(() => setIsTransitioning(false), 1000);
  };

  return (
    <div 
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      className="h-screen w-screen overflow-hidden bg-background text-foreground relative"
    >
      
      {/* Global Decorative Background Elements */}
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-white blur-[120px] pointer-events-none z-0" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-white-500/10 blur-[120px] pointer-events-none z-0" />

      {/* Side Dot Navigation */}
      <div className="fixed right-6 top-1/2 -translate-y-1/2 z-50 flex flex-col gap-3.5">
        {Array.from({ length: totalSlides }).map((_, index) => {
          const isActive = activeIndex === index;
          return (
            <button
              key={index}
              onClick={() => {
                if (isTransitioning) return;
                setIsTransitioning(true);
                setActiveIndex(index);
                setTimeout(() => setIsTransitioning(false), 1000);
              }}
              className={`h-3 w-3 rounded-full transition-all duration-300 cursor-pointer border ${
                isActive 
                  ? "bg-primary border-primary scale-110 shadow-xs" 
                  : "bg-muted-foreground/30 border-transparent hover:bg-muted-foreground/60 hover:scale-105"
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          );
        })}
      </div>

      {/* Main Translation Container */}
      <motion.div
        animate={{ y: `-${activeIndex * 100}vh` }}
        transition={{ type: "spring", stiffness: 90, damping: 18, mass: 0.8 }}
        className="w-full h-full flex flex-col shrink-0"
      >
        {/* --- SLIDE 1: HERO --- */}
        <div className="h-screen w-full shrink-0 overflow-hidden relative flex items-center justify-center">
          <section className="h-full w-full flex flex-col items-center justify-center px-6 relative z-10">
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: false, amount: 0.5 }}
              className="text-center max-w-4xl"
            >
              <motion.h1 variants={fadeUp} className="text-5xl md:text-8xl font-extrabold tracking-tight mb-6 bg-clip-text text-transparent bg-linear-to-br from-red-500 to-red-600">
                {companyData.name}
              </motion.h1>
              <motion.p variants={fadeUp} className="text-xl md:text-2xl text-muted-foreground font-medium max-w-2xl mx-auto">
                {companyData.tagline}
              </motion.p>
            </motion.div>
            
            <motion.div 
              animate={{ y: [0, 10, 0] }} 
              transition={{ repeat: Infinity, duration: 2 }}
              className="absolute bottom-10 flex flex-col items-center text-muted-foreground/60"
            >
              <span className="text-xs uppercase tracking-widest mb-2 font-semibold">Scroll</span>
              <div className="w-px h-12 bg-linear-to-b from-muted-foreground/60 to-transparent" />
            </motion.div>
          </section>
        </div>

        {/* --- SLIDE 2: ABOUT US --- */}
        <div className="h-screen w-full shrink-0 overflow-hidden relative flex items-center justify-center">
          <section className="h-full w-full flex items-center justify-center px-6 z-10 relative">
            <div className="max-w-6xl w-full grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: false, amount: 0.4 }}
              >
                <motion.h2 variants={fadeUp} className="text-4xl md:text-6xl font-bold mb-6">Who We Are</motion.h2>
                <motion.div variants={fadeUp} className="h-1 w-20 bg-primary mb-8 rounded-full" />
                <motion.p variants={fadeUp} className="text-lg md:text-xl leading-relaxed text-muted-foreground">
                  {companyData.about}
                </motion.p>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, scale: 0.9, rotate: -2 }}
                whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ duration: 0.8, type: "spring" }}
                viewport={{ once: false, amount: 0.5 }}
                className="aspect-video relative w-full rounded-3xl overflow-hidden border border-white bg-white/80 backdrop-blur-lg shadow-sm flex items-center justify-center"
              >
                <div className="absolute inset-0 bg-linear-to-tr from-primary/20 to-transparent" />
                <Image src="/images/scc_group.jpg" alt="About" 
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 100vw, 100vw"
                  className="object-cover select-none"
                />
              </motion.div>
            </div>
          </section>
        </div>

        {/* --- SLIDE 3: OUR BUSINESSES (PART 1) --- */}
        <div className="h-screen w-full shrink-0 overflow-hidden relative flex items-center justify-center">
          <section className="h-full w-full flex flex-col items-center justify-center px-6 z-10 relative">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.5 }}
              className="text-center mb-12"
            >
              <h2 className="text-4xl md:text-5xl font-bold">Our Businesses</h2>
            </motion.div>

            <motion.div 
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: false, amount: 0.4 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl w-full"
            >
              {companyData.business.slice(0, 3).map((item) => (
                <motion.div
                  key={item.name}
                  variants={fadeUp}
                  whileHover={{ y: -10 }}
                  className="bg-card/50 backdrop-blur-sm p-6 rounded-3xl border border-white shadow-xs transition-colors group flex flex-col"
                >
                  <div className="relative w-full aspect-square rounded-2xl mb-6 overflow-hidden bg-card/90 shadow-2xs border border-gray-100">
                    <img 
                      src={item.img} 
                      alt={`${item.name} logo`} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <h3 className="text-2xl font-bold mb-3">{item.name}</h3>
                  <p className="text-muted-foreground leading-relaxed">{item.desc}</p>
                </motion.div>
              ))}
            </motion.div>
          </section>
        </div>

        {/* --- SLIDE 4: OUR BUSINESSES (PART 2) --- */}
        <div className="h-screen w-full shrink-0 overflow-hidden relative flex items-center justify-center">
          <section className="h-full w-full flex flex-col items-center justify-center px-6 z-10 relative">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.5 }}
              className="text-center mb-12"
            >
              <h2 className="text-4xl md:text-5xl font-bold">Our Businesses</h2>
            </motion.div>

            <motion.div 
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: false, amount: 0.4 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl w-full"
            >
              {companyData.business.slice(3).map((item) => (
                <motion.div
                  key={item.name}
                  variants={fadeUp}
                  whileHover={{ y: -10 }}
                  className="bg-card/50 backdrop-blur-sm p-6 rounded-3xl border border-white shadow-xs transition-colors group flex flex-col"
                >
                  <div className="relative w-full aspect-square rounded-2xl mb-6 overflow-hidden bg-card/90 shadow-2xs border border-gray-100">
                    <img 
                      src={item.img} 
                      alt={`${item.name} logo`} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <h3 className="text-2xl font-bold mb-3">{item.name}</h3>
                  <p className="text-muted-foreground leading-relaxed">{item.desc}</p>
                </motion.div>
              ))}
            </motion.div>
          </section>
        </div>

        {/* --- SLIDE 4: OUR SERVICES --- */}
        <div className="h-screen w-full shrink-0 overflow-hidden relative flex items-center justify-center">
          <section className="h-full w-full flex flex-col items-center justify-center px-6 z-10 relative">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.5 }}
              className="text-center mb-8"
            >
              <h2 className="text-4xl md:text-5xl font-bold">Our Products & Services</h2>
            </motion.div>

            <motion.div 
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: false, amount: 0.4 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-3.5 max-w-6xl w-full"
            >
              {companyData.services.map((item) => {
                const ServiceIcon = iconMap[item.iconName as keyof typeof iconMap] || Truck;
                return (
                  <Link href={`/services/${item.slug}`} key={item.slug} className="block w-full">
                    <motion.div
                      variants={fadeUp}
                      whileHover={{ y: -5 }}
                      className="bg-card/50 backdrop-blur-sm p-4 rounded-2xl border border-white shadow-xs hover:border-white/50 transition-colors group flex items-center gap-4 min-h-[72px] cursor-pointer hover:bg-card/75"
                    >
                      {/* <div className="p-2.5 bg-card/70 rounded-xl shrink-0 shadow-xs border-white group-hover:scale-110 transition-transform">
                        <ServiceIcon className="w-5 h-5 text-primary" />
                      </div> */}
                      <h3 className="text-sm md:text-base font-bold leading-tight">{item.title}</h3>
                    </motion.div>
                  </Link>
                );
              })}
            </motion.div>
          </section>
        </div>

        {/* --- SLIDE 5: OUR PHILOSOPHY --- */}
        <div className="h-screen w-full shrink-0 overflow-hidden relative flex items-center justify-center">
          <section className="h-full w-full flex flex-col items-center justify-center px-6 z-10 relative">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60%] h-[60%] bg-primary/5 blur-[100px] rounded-full pointer-events-none z-0" />

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.5 }}
              className="text-center mb-8 relative z-10"
            >
              <h2 className="text-4xl md:text-5xl font-bold">Our Philosophy</h2>
            </motion.div>

            <div className="max-w-5xl w-full flex flex-col gap-4 relative z-10">
              {companyData.philosophy.map((item, index) => {
                let alignmentClass = "";
                let animationVariant = {};
                
                if (index === 0) {
                  alignmentClass = "md:mr-auto md:w-[85%]";
                  animationVariant = { hidden: { opacity: 0, x: -50 }, visible: { opacity: 1, x: 0 } };
                } else if (index === 1) {
                  alignmentClass = "md:ml-auto md:w-[85%] flex-row-reverse text-right";
                  animationVariant = { hidden: { opacity: 0, x: 50 }, visible: { opacity: 1, x: 0 } };
                } else {
                  alignmentClass = "w-full mt-2";
                  animationVariant = { hidden: { opacity: 0, y: 50 }, visible: { opacity: 1, y: 0 } };
                }

                return (
                  <motion.div
                    key={item.title}
                    variants={animationVariant}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: false, amount: 0.6 }}
                    transition={{ duration: 0.7, ease: "easeOut", delay: index * 0.15 }}
                    whileHover={{ scale: 1.01 }}
                    className={`flex flex-col sm:flex-row items-center gap-6 bg-card/60 backdrop-blur-xl p-6 rounded-3xl border border-white shadow-xs transition-all ${alignmentClass}`}
                  >
                    <div className="p-0 rounded-2xl shrink-0 flex items-center justify-center">
                      {typeof item.icon === "string" ? (
                        <img 
                          src={item.icon} 
                          alt={`${item.title} icon`} 
                          className="w-16 h-16 object-contain"
                        />
                      ) : (
                        React.createElement(item.icon as any, { className: "w-8 h-8" })
                      )}
                    </div>
                    
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-primary mb-1 tracking-wide">{item.title}</h3>
                      <p className="text-muted-foreground text-base leading-relaxed">{item.desc}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </section>
        </div>

        {/* --- SLIDE 6: CORE VALUES --- */}
        <div className="h-screen w-full shrink-0 overflow-hidden relative flex items-center justify-center bg-muted/20">
          <section className="h-full w-full flex flex-col items-center justify-center px-6 z-10 relative">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: false, amount: 0.5 }}
              className="text-center mb-12"
            >
              <h2 className="text-4xl md:text-5xl font-bold">Core Values</h2>
            </motion.div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-6 max-w-5xl w-full">
              {companyData.values.map((value, index) => (
                <motion.div
                  key={value.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: false, amount: 0.5 }}
                  className="bg-card/60 backdrop-blur-xl p-6 rounded-2xl border border-white shadow-xs flex flex-col items-center text-center relative overflow-hidden group"
                >
                  <div className="absolute inset-0 bg-linear-to-b from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  {React.createElement(value.icon as any, { className: "w-10 h-10 text-primary mb-4 relative z-10" })}
                  <h3 className="text-lg font-bold mb-2 relative z-10">{value.title}</h3>
                  <p className="text-muted-foreground text-sm relative z-10 leading-snug">{value.desc}</p>
                </motion.div>
              ))}
            </div>
          </section>
        </div>

        {/* --- SLIDE 7: DNA SECTION --- */}
        <div className="h-screen w-full shrink-0 overflow-hidden relative">
          <DnaSection />
        </div>

        {/* --- SLIDE 8: 6S FOCUS SLIDE --- */}
        <div className="h-screen w-full shrink-0 overflow-hidden relative">
          <SixSFocusSlide />
        </div>

        {/* --- SLIDE 9: WORK CULTURE --- */}
        <div className="h-screen w-full shrink-0 overflow-hidden relative">
          <WorkCultureSection />
        </div>

        {/* --- SLIDE 10: DEPARTMENT MISSION --- */}
        <div className="h-screen w-full shrink-0 overflow-hidden relative">
          <DepartmentMission />
        </div>

        {/* --- SLIDE 11: BELIEVE SECTION --- */}
        <div className="h-screen w-full shrink-0 overflow-hidden relative">
          <BelieveSection />
        </div>

        {/* --- SLIDE 12: FOOTER --- */}
        <div className="h-screen w-full shrink-0 overflow-hidden relative">
          <Footer />
        </div>

      </motion.div>
    </div>
  );
}

export default function AboutUsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center text-slate-400 font-semibold">Loading...</div>}>
      <StaffOrientationContent />
    </Suspense>
  );
}