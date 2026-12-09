"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Photo from "./Photo";
import Viewfinder from "./Viewfinder";
import { IMAGES } from "@/lib/images";

const TABS = [
  {
    id: "composition",
    label: "Composition",
    title: "Where things sit in the frame",
    body: "The coach checks where your subject lands, what the eye travels to first, and whether the frame feels balanced — then tells you which way to step.",
    sample: "“Your friend is dead centre with empty sky above. Step one pace right so she sits on the left third line.”",
  },
  {
    id: "light",
    label: "Light",
    title: "What the light is doing",
    body: "Soft or harsh, front or back, warm or cool — only what can actually be seen. You learn how to turn people toward better light.",
    sample: "“The sun is behind him, so his face is in shadow. Swap places so the light falls on his face.”",
  },
  {
    id: "pose",
    label: "Pose",
    title: "Natural, relaxed positioning",
    body: "When people are in the photo: body angle, hands, chin and expression. Respectful and practical — never comments on appearance.",
    sample: "“Shoulders are square to the camera. Ask her to turn 30° and shift weight to the back foot.”",
  },
  {
    id: "background",
    label: "Background",
    title: "What's behind your subject",
    body: "Distracting poles, clutter, bright patches. The coach suggests a small move that cleans up the whole picture.",
    sample: "“A lamp post rises right behind his head. Move two steps left to line it up with the tree instead.”",
  },
] as const;

function Overlay({ id }: { id: (typeof TABS)[number]["id"] }) {
  const common = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.5 } };
  if (id === "composition")
    return (
      <motion.div {...common} className="absolute inset-0">
        <Viewfinder />
        <span className="absolute left-1/3 top-1/3 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white" />
        <span className="absolute left-2/3 top-1/3 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-rust bg-rust/30" />
      </motion.div>
    );
  if (id === "light")
    return (
      <motion.div {...common} className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-r from-amber-100/40 via-transparent to-black/30" />
        <svg className="absolute left-[8%] top-[18%] w-[38%] text-white" viewBox="0 0 200 60" fill="none" stroke="currentColor" strokeWidth="1.5">
          {[10, 30, 50].map((y) => (
            <path key={y} d={`M0 ${y} L170 ${y}`} strokeDasharray="4 6" />
          ))}
          <path d="M160 20 L185 30 L160 40" />
        </svg>
        <span className="absolute left-[8%] top-[12%] font-mono text-[0.65rem] uppercase tracking-[0.18em] text-white">soft window light →</span>
      </motion.div>
    );
  if (id === "pose")
    return (
      <motion.div {...common} className="absolute inset-0">
        <svg className="absolute inset-0 h-full w-full text-white" viewBox="0 0 100 125" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth=".4">
          <path d="M38 72 L62 66" strokeDasharray="1.5 1.5" />
          <path d="M50 30 L50 70" strokeDasharray="1.5 1.5" />
        </svg>
        <span className="absolute left-[56%] top-[54%] bg-paper/95 px-2.5 py-1 text-xs text-ink">Shoulders angled — good</span>
      </motion.div>
    );
  return (
    <motion.div {...common} className="absolute inset-0">
      <span className="absolute right-[10%] top-[10%] h-[30%] w-[22%] border border-dashed border-white" />
      <span className="absolute right-[10%] top-[6%] font-mono text-[0.65rem] uppercase tracking-[0.18em] text-white">Distraction</span>
    </motion.div>
  );
}

export default function CapabilityDemo() {
  const [active, setActive] = useState<(typeof TABS)[number]["id"]>("composition");
  const tab = TABS.find((t) => t.id === active)!;

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
      <div className="relative aspect-[4/5] overflow-hidden lg:col-span-6">
        <Photo src={IMAGES.portrait2} alt="Portrait of a woman used to illustrate coaching overlays" className="h-full w-full" />
        <AnimatePresence mode="wait">
          <Overlay key={active} id={active} />
        </AnimatePresence>
        <span className="absolute bottom-4 left-4 bg-ink/70 px-2.5 py-1 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-white">Illustrative example</span>
      </div>

      <div className="flex flex-col justify-center lg:col-span-6">
        <div role="tablist" aria-label="What the coach looks at" className="flex flex-wrap gap-x-8 gap-y-2 border-b hairline">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={active === t.id}
              aria-controls="capability-panel"
              onClick={() => setActive(t.id)}
              className={`relative -mb-px min-h-11 pb-3 text-sm transition-colors ${active === t.id ? "text-ink" : "text-ink-mute hover:text-ink"}`}
            >
              {t.label}
              {active === t.id && <motion.span layoutId="cap-underline" className="absolute bottom-0 left-0 right-0 h-px bg-rust" />}
            </button>
          ))}
        </div>
        <div id="capability-panel" role="tabpanel" aria-labelledby={`tab-${active}`} className="min-h-[300px] pt-10">
          <AnimatePresence mode="wait">
            <motion.div key={active} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35 }}>
              <h3 className="font-serif text-4xl leading-tight md:text-5xl">{tab.title}</h3>
              <p className="mt-5 max-w-lg text-ink-soft leading-relaxed">{tab.body}</p>
              <blockquote className="mt-8 border-l-2 border-rust pl-5 font-serif text-2xl italic leading-snug text-ink">{tab.sample}</blockquote>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
