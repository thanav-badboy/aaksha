"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Minus, TrendingDown, TrendingUp } from "lucide-react";
import PhotoUploader from "./PhotoUploader";
import AnalysisProgress, { type Stage } from "./AnalysisProgress";
import ErrorNotice from "./ErrorNotice";
import { EASE } from "./Reveal";
import { postForm, RequestError } from "@/lib/client";
import { attachComparison } from "@/lib/history";
import type { PreparedPhoto } from "@/lib/image";
import type { Analysis, Change, Comparison, GoalId } from "@/lib/types";

const CHANGE: Record<Change, { label: string; cls: string; Icon: typeof TrendingUp }> = {
  better: { label: "Better", cls: "text-sage", Icon: TrendingUp },
  same: { label: "About the same", cls: "text-ink-mute", Icon: Minus },
  worse: { label: "Less strong", cls: "text-rust-deep", Icon: TrendingDown },
  unclear: { label: "Can't tell", cls: "text-ink-mute", Icon: Minus },
};
const VERDICT: Record<Comparison["verdict"], string> = { improved: "Improved", mixed: "Mixed results", similar: "Similar", declined: "Not quite yet" };

export default function RetakeCompare({ original, analysis, goal, sessionId }: { original: PreparedPhoto; analysis: Analysis; goal: GoalId; sessionId: string | null }) {
  const [retake, setRetake] = useState<PreparedPhoto | null>(null);
  const [stage, setStage] = useState<Stage | null>(null);
  const [upload, setUpload] = useState(0);
  const [error, setError] = useState<RequestError | null>(null);
  const [result, setResult] = useState<Comparison | null>(null);

  useEffect(() => () => { if (retake) URL.revokeObjectURL(retake.url); }, [retake]);

  async function compare() {
    if (!retake) return;
    setError(null);
    setResult(null);
    setStage("uploading");
    setUpload(0);
    const form = new FormData();
    form.append("goal", goal);
    form.append("original", original.blob, "original.jpg");
    form.append("retake", retake.blob, "retake.jpg");
    analysis.priorities.forEach((p) => form.append("priority", `${p.title}: ${p.action}`));
    try {
      const { comparison } = await postForm<{ comparison: Comparison }>("/api/compare", form, { onProgress: setUpload, onUploaded: () => setStage("studying") });
      setResult(comparison);
      if (sessionId) attachComparison(sessionId, comparison);
    } catch (e) {
      if ((e as Error).name !== "AbortError") setError(e instanceof RequestError ? e : new RequestError("unknown", "Something went wrong."));
    } finally {
      setStage(null);
    }
  }

  return (
    <section id="better" className="scroll-mt-24 bg-sand/60">
      <div className="mx-auto max-w-7xl px-5 py-20 md:px-10 md:py-24">
        <p className="eyebrow">Retake & compare</p>
        <h2 className="mt-4 max-w-3xl font-serif text-5xl leading-[1.02] md:text-7xl">Make your next shot <em className="text-rust">better.</em></h2>
        <p className="mt-6 max-w-xl text-ink-soft">Take the photo again using your checklist, add it here, and the coach will compare it with the original — honestly, including what still needs work.</p>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow mb-3">Original</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={original.url} alt="Your original photograph" className="max-h-[440px] w-full bg-paper object-contain" />
            <ul className="mt-6 grid gap-3">
              {analysis.priorities.map((p, i) => (
                <li key={p.title} className="flex gap-3 text-sm"><span className="font-mono text-rust">{i + 1}</span>{p.title}</li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-8">
            <p className="eyebrow mb-3">Your retake</p>
            <PhotoUploader photo={retake} title="Add your retake" disabled={stage !== null} onPhoto={(p) => { setRetake(p); setResult(null); setError(null); }} onRemove={() => { setRetake(null); setResult(null); }} />
            {retake && !stage && !result && (
              <button onClick={compare} className="btn btn-primary group mt-6 w-full sm:w-auto">
                Compare with original <ArrowRight size={18} strokeWidth={1.5} className="transition-transform group-hover:translate-x-1" />
              </button>
            )}
            {stage && <AnalysisProgress stage={stage} upload={upload} label="Comparing both photographs" />}
            {error && <div className="mt-6"><ErrorNotice error={error} onRetry={compare} /></div>}
          </div>
        </div>

        <AnimatePresence>
          {result && (
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE }} className="mt-16 bg-paper p-6 md:p-12" aria-live="polite">
              <p className="eyebrow"><span className="text-rust">{VERDICT[result.verdict]}</span> — comparison</p>
              <h3 className="mt-4 font-serif text-4xl leading-tight md:text-5xl">{result.headline}</h3>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-soft">{result.summary}</p>
              {!result.sameScene && <p className="mt-4 text-sm text-rust-deep">The retake looks like a different scene, so this compares general photographic quality.</p>}

              <motion.dl className="mt-10 grid grid-cols-1 border-t hairline" initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.08 } } }}>
                {result.areas.map((a) => {
                  const c = CHANGE[a.change];
                  return (
                    <motion.div key={a.area} variants={{ h: { opacity: 0, y: 10 }, s: { opacity: 1, y: 0 } }} className="grid grid-cols-1 gap-2 border-b hairline py-5 md:grid-cols-[12rem_10rem_1fr] md:gap-6">
                      <dt className="font-serif text-2xl">{a.area}</dt>
                      <dd className={`flex items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] ${c.cls}`}><c.Icon size={15} />{c.label}</dd>
                      <dd className="leading-relaxed text-ink-soft">{a.observation}</dd>
                    </motion.div>
                  );
                })}
              </motion.dl>

              {result.prioritiesFollowed.length > 0 && (
                <div className="mt-10">
                  <p className="eyebrow">Your three priorities</p>
                  <ul className="mt-4 grid gap-3">
                    {result.prioritiesFollowed.map((p) => (
                      <li key={p.priority} className="grid grid-cols-[6rem_1fr] gap-4 text-sm">
                        <span className={`font-mono uppercase tracking-[0.12em] ${p.status === "done" ? "text-sage" : p.status === "partly" ? "text-ink" : "text-rust-deep"}`}>{p.status}</span>
                        <span><strong className="font-medium">{p.priority.split(":")[0]}</strong>{p.note && <span className="text-ink-soft"> — {p.note}</span>}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {result.nextTip && <p className="mt-10 border-l-2 border-rust pl-5 font-serif text-2xl italic leading-snug">{result.nextTip}</p>}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
