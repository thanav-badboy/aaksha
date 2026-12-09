"use client";
import { motion } from "framer-motion";
import { AlertTriangle } from "lucide-react";
import type { Analysis } from "@/lib/types";
import { RatingTag, Section, sectionVariants } from "./ResultParts";
import CompositionAnalysis from "./CompositionAnalysis";
import LightingAnalysis from "./LightingAnalysis";
import PoseRecommendations from "./PoseRecommendations";
import { Checklist, CoachNotes, NextShot } from "./ImprovementGuide";

export default function AnalysisResults({ a }: { a: Analysis }) {
  return (
    <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.12 } } }}>
      {!a.imageUsable && (
        <motion.div variants={sectionVariants} role="alert" className="mb-8 flex gap-3 bg-rust/10 p-5 text-sm text-rust-deep">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" />
          <p><strong>This photo is hard to assess.</strong> {a.unusableReason} The advice below is limited — try another photo for a fuller review.</p>
        </motion.div>
      )}

      <Section id="glance" index="A" eyebrow="Your photo at a glance" title={a.overall.headline}>
        <p className="max-w-2xl text-lg leading-relaxed text-ink-soft">{a.overall.summary}</p>
        <div className="mt-6 flex flex-wrap gap-2">
          <RatingTag label="Goal fit" rating={a.goalFit.rating} />
          <RatingTag label="Composition" rating={a.composition.rating} />
          <RatingTag label="Light" rating={a.lighting.rating} />
        </div>
        {a.overall.strengths.length > 0 && (
          <div className="mt-8">
            <p className="eyebrow">Already working</p>
            <ul className="mt-3 grid gap-2">
              {a.overall.strengths.map((s) => (
                <li key={s} className="flex gap-3 leading-relaxed"><span className="mt-2.5 h-1 w-3 shrink-0 bg-sage" />{s}</li>
              ))}
            </ul>
          </div>
        )}
        {a.sceneSummary && <p className="mt-8 text-sm text-ink-mute"><span className="font-mono text-[0.62rem] uppercase tracking-[0.14em]">What the coach sees · </span>{a.sceneSummary}</p>}
      </Section>

      <CompositionAnalysis c={a.composition} />
      <LightingAnalysis l={a.lighting} />
      <PoseRecommendations p={a.pose} />
      <NextShot a={a} />
      <CoachNotes a={a} />
      <Checklist items={a.checklist} />
    </motion.div>
  );
}
