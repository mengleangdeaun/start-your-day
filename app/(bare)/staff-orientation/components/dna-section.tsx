"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Silk from '@/components/Silk';

export default function DnaDisplay() {
  return (
    <section className="relative flex min-h-screen w-full snap-start snap-always items-center justify-center overflow-hidden p-4 md:p-8 lg:p-12">
      
      {/* --- BACKGROUND LAYER --- */}
      {/* Absolute positioning ensures Lightfall fills the screen without pushing content down */}
      <div className="absolute inset-0 z-0">
        <Silk
        speed={5}
        scale={1}
        color="#ff2727"
        noiseIntensity={1.5}
        rotation={0}
        />
      </div>

      {/* --- FOREGROUND CONTENT LAYER --- */}
      {/* z-10 guarantees the image card sits on top of the Lightfall canvas */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: false, amount: 0.3 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 flex w-full max-w-7xl items-center justify-center overflow-hidden rounded-3xl border border-white bg-white/80 p-2 shadow-2xl backdrop-blur-md dark:border-white/10 dark:bg-zinc-950/60 sm:p-4 md:p-6"
      >
        {/* Dedicated Aspect Ratio Image Container */}
        <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl bg-white dark:bg-zinc-900">
          <Image
            src="/images/DNA.jpg"
            alt="SCC Group DNA Tree Infographic"
            fill
            priority
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 1280px"
            className="object-contain select-none"
          />
        </div>
      </motion.div>

    </section>
  );
}