"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";

export type Stage = "uploading" | "studying";

/** Honest progress: real upload progress, then an indeterminate wait while Gemini works. */
export default function AnalysisProgress({ stage, upload, label = "Studying composition, light and pose" }: { stage: Stage; upload: number; label?: string }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const steps = [
    { label: "Photo resized on your device", state: "done" },
    { label: stage === "uploading" ? `Sending securely · ${Math.round(upload * 100)}%` : "Sent securely", state: stage === "uploading" ? "active" : "done" },
    { label, state: stage === "studying" ? "active" : "waiting" },
  ] as const;

  return (
    <div role="status" aria-live="polite" className="py-4">
      <ol className="grid gap-4">
        {steps.map((s) => (
          <li key={s.label.split(" ·")[0]} className={`flex items-center gap-4 transition-colors ${s.state === "waiting" ? "text-ink-mute" : "text-ink"}`}>
            <span className={`flex h-6 w-6 items-center justify-center rounded-full border ${s.state === "done" ? "border-sage bg-sage text-paper" : s.state === "active" ? "border-rust" : "border-stone"}`}>
              {s.state === "done" ? <Check size={13} strokeWidth={2} /> : s.state === "active" ? <motion.span className="h-2 w-2 rounded-full bg-rust" animate={{ opacity: [1, 0.25, 1] }} transition={{ duration: 1.2, repeat: Infinity }} /> : null}
            </span>
            <span className="text-sm">{s.label}</span>
          </li>
        ))}
      </ol>
      <div className="relative mt-8 h-px overflow-hidden bg-line">
        <span className="absolute inset-y-0 left-0 w-1/3 bg-rust" style={{ animation: "indeterminate 1.6s cubic-bezier(.4,0,.2,1) infinite" }} />
      </div>
      <p className="mt-3 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-ink-mute">
        {seconds}s · usually 10–25 seconds
      </p>
    </div>
  );
}
