"use client";
import Link from "next/link";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Photo from "./Photo";
import Viewfinder from "./Viewfinder";
import { EASE } from "./Reveal";
import { IMAGES } from "@/lib/images";

const NOTES = [
  { x: "64%", y: "22%", label: "Eyes near the top third line", side: "left" },
  { x: "30%", y: "58%", label: "Turn a little toward the window", side: "right" },
  { x: "72%", y: "84%", label: "Step back — give the shoulders room", side: "left" },
] as const;

export default function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);
  const smallY = useTransform(scrollYProgress, [0, 1], ["0%", "-30%"]);

  return (
    <section ref={ref} className="relative mx-auto grid max-w-7xl grid-cols-1 gap-12 px-5 pb-20 pt-10 md:px-10 md:pt-16 lg:grid-cols-12 lg:gap-8 lg:pb-28">
      <div className="flex flex-col justify-center lg:col-span-6 lg:pr-6">
        <motion.p className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }}>
          Your personal photography coach
        </motion.p>
        <h1 className="mt-6 font-serif text-[3.4rem] leading-[0.95] tracking-[-0.02em] sm:text-7xl xl:text-[6.4rem]">
          {["Every photograph", "has a"].map((line, i) => (
            <span key={line} className="block overflow-hidden pb-1">
              <motion.span className="block" initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 1, delay: 0.1 + i * 0.12, ease: EASE }}>
                {line}{i === 1 && " "}
                {i === 1 && <em className="text-rust">better</em>}
              </motion.span>
            </span>
          ))}
          <span className="block overflow-hidden pb-2">
            <motion.span className="block" initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 1, delay: 0.34, ease: EASE }}>
              version.
            </motion.span>
          </span>
        </h1>
        <motion.p className="mt-8 max-w-md text-lg leading-relaxed text-ink-soft" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.6, ease: EASE }}>
          Meet your personal photography coach. Understand your surroundings, discover better angles, and capture moments with confidence.
        </motion.p>
        <motion.div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.75, ease: EASE }}>
          <Link href="/coach" className="btn btn-primary group">
            Start Your Photography Session
            <ArrowRight size={18} strokeWidth={1.5} className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
          <a href="#how-it-works" className="btn text-ink-soft hover:text-ink">
            <span className="link-underline">Explore How It Works</span>
          </a>
        </motion.div>
      </div>

      <div className="relative lg:col-span-6">
        <motion.div className="relative ml-auto aspect-[4/5] w-full max-w-[560px] overflow-hidden" initial={{ clipPath: "inset(100% 0 0 0)" }} animate={{ clipPath: "inset(0% 0 0 0)" }} transition={{ duration: 1.3, delay: 0.15, ease: EASE }}>
          <motion.div style={{ y: imgY }} className="absolute inset-[-6%]">
            <Photo priority src={IMAGES.heroPortrait} alt="A smiling woman photographed in warm natural light" className="h-full w-full" />
          </motion.div>
          <Viewfinder />
          {NOTES.map((n, i) => (
            <motion.div key={n.label} className="absolute" style={{ left: n.x, top: n.y }} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 1.2 + i * 0.25, ease: EASE }}>
              <span className="relative block h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white bg-rust shadow" />
              <span className={`absolute top-1/2 w-max max-w-[9.5rem] -translate-y-1/2 bg-paper/95 px-2.5 py-1 text-[0.68rem] leading-snug text-ink shadow-sm sm:max-w-none sm:whitespace-nowrap sm:px-3 sm:py-1.5 sm:text-xs ${n.side === "left" ? "right-4" : "left-4"}`}>
                {n.label}
              </span>
            </motion.div>
          ))}
          <div className="absolute bottom-0 left-0 right-0 flex items-center justify-end bg-gradient-to-t from-black/45 to-transparent px-5 pb-4 pt-10 font-mono text-[0.65rem] uppercase tracking-[0.18em] text-white/85">
            <span>Portrait · 3 coaching notes</span>
          </div>
        </motion.div>

        <motion.div style={{ y: smallY }} className="absolute -bottom-10 left-0 hidden w-44 border-[6px] border-paper shadow-xl md:block lg:-left-10 xl:w-52" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 1 }}>
          <Photo src={IMAGES.camera} alt="A camera resting on a table" className="aspect-[3/4] w-full" />
        </motion.div>
      </div>
    </section>
  );
}
