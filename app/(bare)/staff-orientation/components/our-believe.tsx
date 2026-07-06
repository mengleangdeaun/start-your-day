"use client";

import { motion } from "framer-motion";
import Image from "next/image";

// Animation configs
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06, // Fast, rhythmic stagger between words
      delayChildren: 0.1,
    },
  },
};

const wordVariants = {
  hidden: { opacity: 0, y: 20, filter: "blur(8px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] }, // Custom snappy cubic-bezier
  },
};

const imageEntranceVariants = {
  hidden: { opacity: 0, scale: 0.8, rotate: -6 },
  visible: {
    opacity: 1,
    scale: 1,
    rotate: 0,
    transition: { type: "spring", damping: 14, stiffness: 90, delay: 0.3 },
  },
};

// Reusable word-splitter helper for clean code
const AnimatedWords = ({ text, className = "" }: { text: string; className?: string }) => (
  <>
    {text.split(" ").map((word, idx) => (
      <motion.span key={idx} variants={wordVariants as any} className={`inline-block mr-[0.25em] ${className}`}>
        {word}
      </motion.span>
    ))}
  </>
);

export default function BelieveSection() {
  return (
    <section className="relative z-10 flex h-full min-h-screen w-full snap-start snap-always items-center justify-center overflow-hidden bg-muted/20 px-6 py-16 md:px-12 lg:px-24">
      

      <motion.div
        className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-12 md:flex-row md:gap-16"
        variants={containerVariants as any}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: false, amount: 0.4 }} // Set 'once: false' if you want it to re-animate when scrolling back!
      >
        {/* Text Column with Visual Hierarchy */}
        <div className="flex-1 text-center md:text-left">
          

          <h2 className="text-4xl font-extrabold leading-[1.15] tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
            <AnimatedWords text="We believe we are" />
            
            {/* Highlighted text to break up the solid block */}
            <motion.span 
              variants={wordVariants as any} 
              className="inline-block mr-[0.25em] font-serif italic font-normal text-foreground/80"
            >
              gifted
            </motion.span> 
            
            <AnimatedWords text="with" />
            
            <motion.span 
              variants={wordVariants as any}
              className="inline-block mr-[0.25em] bg-linear-to-r from-rose-500 via-red-500 to-orange-600 bg-clip-text text-transparent"
            >
              great talents
            </motion.span>
            
            <AnimatedWords text="to make this place a" />
            
            {/* Bold Gradient Text Finale */}
            <motion.span
              variants={wordVariants as any}
              className="inline-block bg-linear-to-r from-blue-500 via-indigo-500 to-purple-600 bg-clip-text text-transparent"
            >
              better world!
            </motion.span>
          </h2>
        </div>

        {/* Image Column with Zero-Gravity Float */}
        <motion.div className="relative flex-1 flex justify-center" variants={imageEntranceVariants as any}>

          {/* Continuous floating physics wrapped around the image */}
          <motion.div
            animate={{
              y: [-8, 8, -8],
              rotate: [0, 0.5, 0, -0.5, 0],
            }}
            transition={{
              repeat: Infinity,
              duration: 6,
              ease: "easeInOut",
            }}
            className="w-full flex justify-center"
          >
            <Image
              src="/images/believe.png"
              alt="Illustration representing our belief and talent"
              width={500}
              height={500}
              priority={false}
              className="h-auto w-full max-w-[300px] sm:max-w-[400px] md:max-w-[480px] object-contain transition-transform duration-300 hover:scale-105"
            />
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
}