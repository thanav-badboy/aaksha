"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import type { Analysis } from "@/lib/types";
import { RecommendationCard, Section } from "./ResultParts";

export function NextShot({ a }: { a: Analysis }) {
  return (
    <Section id="next-shot" index="E" eyebrow="Your next shot" title="Three changes that matter most">
      <div className="grid gap-4">
        {a.priorities.map((p, i) => (
          <motion.div key={p.title} initial={{ opacity: 0, x: -16 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12, duration: 0.6 }}>
            <RecommendationCard rec={p} n={i + 1} />
          </motion.div>
        ))}
      </div>
      {a.retakeSteps.length > 0 && (
        <div className="mt-10">
          <p className="eyebrow">Your retake plan</p>
          <ol className="mt-4 grid gap-0 border-t hairline">
            {a.retakeSteps.map((s, i) => (
              <li key={s} className="flex gap-5 border-b hairline py-4">
                <span className="font-mono text-xs text-rust">{String(i + 1).padStart(2, "0")}</span>
                <span className="leading-relaxed">{s.replace(/^\s*\d+[.)]\s*/, "")}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </Section>
  );
}

export function CoachNotes({ a }: { a: Analysis }) {
  return (
    <Section id="notes" index="F" eyebrow="Photography coach notes" title="The why behind the advice">
      <p className="max-w-2xl text-lg leading-relaxed text-ink-soft">{a.goalFit.explanation}</p>
      {a.tips.length > 0 && (
        <div className="mt-10 grid grid-cols-1 gap-x-10 md:grid-cols-2">
          {a.tips.map((t) => (
            <div key={t.term} className="border-t hairline py-5">
              <h3 className="font-serif text-2xl">{t.term}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{t.explanation}</p>
            </div>
          ))}
        </div>
      )}
      {a.uncertainties.length > 0 && (
        <div className="mt-8 bg-sand/60 p-6">
          <p className="eyebrow">What I couldn&apos;t tell from this photo</p>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-ink-soft">
            {a.uncertainties.map((u) => <li key={u}>{u}</li>)}
          </ul>
        </div>
      )}
    </Section>
  );
}

export function Checklist({ items }: { items: string[] }) {
  const [done, setDone] = useState<Set<number>>(new Set());
  if (!items.length) return null;
  const toggle = (i: number) => setDone((d) => { const n = new Set(d); if (n.has(i)) n.delete(i); else n.add(i); return n; });
  return (
    <Section id="checklist" index="G" eyebrow="Retake checklist" title="Before you press the shutter">
      <div className="mb-4 flex items-center gap-4">
        <div className="h-px flex-1 bg-line">
          <motion.div className="h-px bg-rust" animate={{ width: `${(done.size / items.length) * 100}%` }} transition={{ duration: 0.4 }} />
        </div>
        <span className="font-mono text-xs text-ink-mute" aria-live="polite">{done.size}/{items.length}</span>
      </div>
      <ul className="grid gap-0 border-t hairline">
        {items.map((item, i) => {
          const on = done.has(i);
          return (
            <li key={item} className="border-b hairline">
              <label className="flex min-h-14 cursor-pointer items-center gap-4 py-3">
                <input type="checkbox" className="peer sr-only" checked={on} onChange={() => toggle(i)} />
                <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-rust ${on ? "border-rust bg-rust text-paper" : "border-stone"}`}>
                  {on && <Check size={14} strokeWidth={2} />}
                </span>
                <span className={`transition-colors ${on ? "text-ink-mute line-through decoration-stone" : ""}`}>{item}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
