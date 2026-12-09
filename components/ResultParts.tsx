"use client";
import { motion, type Variants } from "framer-motion";
import type { Rating, Recommendation } from "@/lib/types";
import { EASE } from "./Reveal";

export const sectionVariants: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

const RATING_STYLE: Record<Rating, string> = {
  strong: "bg-sage/15 text-sage",
  good: "bg-sand text-ink",
  "needs work": "bg-rust/10 text-rust-deep",
  unclear: "bg-sand text-ink-mute",
};

export function RatingTag({ rating, label }: { rating: Rating; label?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[0.62rem] uppercase tracking-[0.14em] ${RATING_STYLE[rating]}`}>
      {label && <span className="opacity-60">{label}</span>}
      {rating}
    </span>
  );
}

export function Section({ index, eyebrow, title, rating, children, id }: {
  index: string; eyebrow: string; title: string; rating?: Rating; children: React.ReactNode; id?: string;
}) {
  return (
    <motion.section id={id} variants={sectionVariants} className="scroll-mt-24 border-t hairline py-12 md:py-14" aria-labelledby={id ? `${id}-title` : undefined}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="eyebrow"><span className="text-rust">{index}</span> — {eyebrow}</p>
        {rating && <RatingTag rating={rating} />}
      </div>
      <h2 id={id ? `${id}-title` : undefined} className="mt-4 font-serif text-4xl leading-tight md:text-5xl">{title}</h2>
      <div className="mt-8">{children}</div>
    </motion.section>
  );
}

export function Observations({ items }: { items: { label: string; value: string }[] }) {
  const shown = items.filter((i) => i.value);
  if (!shown.length) return null;
  return (
    <dl className="grid grid-cols-1 border-t hairline">
      {shown.map((i) => (
        <div key={i.label} className="grid grid-cols-1 gap-1 border-b hairline py-4 sm:grid-cols-[10rem_1fr] sm:gap-6">
          <dt className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-ink-mute sm:pt-1">{i.label}</dt>
          <dd className="leading-relaxed text-ink">{i.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function RecommendationCard({ rec, n }: { rec: Recommendation; n?: number }) {
  return (
    <article className="bg-paper p-6 md:p-7">
      <h3 className="flex gap-3 font-serif text-2xl leading-snug md:text-[1.7rem]">
        {n !== undefined && <span className="text-rust">{n}.</span>}
        {rec.title}
      </h3>
      <div className="mt-5 grid grid-cols-1 gap-5 text-sm leading-relaxed md:grid-cols-2">
        {rec.issue && <Field label="What I see">{rec.issue}</Field>}
        {rec.why && <Field label="Why it matters">{rec.why}</Field>}
      </div>
      <div className="mt-5 border-l-2 border-rust bg-ivory/70 py-3 pl-4 pr-3">
        <p className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-rust">Do this</p>
        <p className="mt-1 text-[0.95rem] leading-relaxed text-ink">{rec.action}</p>
      </div>
      {rec.benefit && <p className="mt-4 text-sm text-ink-soft"><span className="text-ink-mute">You&apos;ll see: </span>{rec.benefit}</p>}
    </article>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-ink-mute">{label}</p>
      <p className="mt-1 text-ink-soft">{children}</p>
    </div>
  );
}

export function RecList({ recs }: { recs: Recommendation[] }) {
  if (!recs.length) return null;
  return (
    <div className="mt-8 grid gap-4">
      {recs.map((r) => <RecommendationCard key={r.title} rec={r} />)}
    </div>
  );
}
