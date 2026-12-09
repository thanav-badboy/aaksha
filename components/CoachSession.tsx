"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Lock, Plus } from "lucide-react";
import GoalSelector from "./GoalSelector";
import PhotoUploader from "./PhotoUploader";
import AnalysisProgress, { type Stage } from "./AnalysisProgress";
import AnalysisResults from "./AnalysisResults";
import RetakeCompare from "./RetakeCompare";
import ErrorNotice from "./ErrorNotice";
import Viewfinder from "./Viewfinder";
import { EASE } from "./Reveal";
import { postForm, RequestError } from "@/lib/client";
import { recordSession } from "@/lib/history";
import type { PreparedPhoto } from "@/lib/image";
import { GOALS, type Analysis, type GoalId } from "@/lib/types";
import { MAX_NOTE_LENGTH } from "@/lib/validation";

const JUMP = [
  ["glance", "At a glance"], ["composition", "Composition"], ["lighting", "Lighting"], ["pose", "Pose"],
  ["next-shot", "Next shot"], ["checklist", "Checklist"], ["better", "Retake & compare"],
] as const;

export default function CoachSession() {
  const [goal, setGoal] = useState<GoalId | null>(null);
  const [note, setNote] = useState("");
  const [photo, setPhoto] = useState<PreparedPhoto | null>(null);
  const [stage, setStage] = useState<Stage | null>(null);
  const [upload, setUpload] = useState(0);
  const [error, setError] = useState<RequestError | null>(null);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Free preview memory when a photo is replaced or the page closes.
  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo.url); }, [photo]);
  useEffect(() => () => abortRef.current?.abort(), []);

  const ready = !!goal && !!photo && !stage;
  const goalLabel = GOALS.find((g) => g.id === goal)?.label;

  async function analyse() {
    if (!goal || !photo) return;
    setError(null);
    setStage("uploading");
    setUpload(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
    const form = new FormData();
    form.append("goal", goal);
    form.append("note", note.trim());
    form.append("image", photo.blob, "photo.jpg");
    abortRef.current = new AbortController();
    try {
      const { analysis } = await postForm<{ analysis: Analysis }>("/api/analyze", form, {
        signal: abortRef.current.signal,
        onProgress: setUpload,
        onUploaded: () => setStage("studying"),
      });
      setAnalysis(analysis);
      setSessionId(recordSession(goal, analysis));
      window.scrollTo({ top: 0 });
    } catch (e) {
      if ((e as Error).name !== "AbortError") setError(e instanceof RequestError ? e : new RequestError("unknown", "Something went wrong. Please try again."));
    } finally {
      setStage(null);
    }
  }

  function cancel() {
    abortRef.current?.abort();
    setStage(null);
  }

  function reset() {
    setAnalysis(null);
    setPhoto(null);
    setSessionId(null);
    setError(null);
    window.scrollTo({ top: 0 });
  }

  /* ---------- Results ---------- */
  if (analysis && photo && goal) {
    return (
      <>
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-5 pb-16 pt-8 md:px-10 lg:grid-cols-12 lg:gap-14">
          <aside className="lg:col-span-5">
            <div className="lg:sticky lg:top-24">
              <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, ease: EASE }} className="relative flex items-center justify-center bg-sand">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.url} alt="The photograph you submitted" className="max-h-[60vh] w-auto max-w-full object-contain" />
                <Viewfinder />
              </motion.div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="eyebrow">Goal · <span className="text-ink">{goalLabel}</span></p>
                <button onClick={reset} className="btn btn-ghost !min-h-10 text-sm"><Plus size={15} /> New session</button>
              </div>
              {note && <p className="mt-3 text-sm italic text-ink-soft">“{note}”</p>}
              <nav aria-label="Jump to section" className="mt-8 hidden flex-wrap gap-x-5 gap-y-2 border-t hairline pt-5 lg:flex">
                {JUMP.map(([id, label]) => (id === "pose" && !analysis.peopleVisible) ? null : (
                  <a key={id} href={`#${id}`} className="link-underline text-sm text-ink-soft hover:text-ink">{label}</a>
                ))}
              </nav>
            </div>
          </aside>
          <div className="lg:col-span-7">
            <AnalysisResults a={analysis} />
          </div>
        </div>
        <RetakeCompare original={photo} analysis={analysis} goal={goal} sessionId={sessionId} />
      </>
    );
  }

  /* ---------- Setup + analysing ---------- */
  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-10 md:px-10 md:pt-14">
      <div className="flex flex-col justify-between gap-6 border-b hairline pb-10 md:flex-row md:items-end">
        <div>
          <p className="eyebrow">Photography session</p>
          <h1 className="mt-4 font-serif text-5xl leading-[1] md:text-7xl">{stage ? <>Looking <em>closely</em>…</> : <>Let&apos;s make your <em className="text-rust">next</em> shot better.</>}</h1>
        </div>
        <ol className="flex gap-6 font-mono text-[0.65rem] uppercase tracking-[0.16em]" aria-label="Progress">
          {["Goal", "Photo", "Coaching"].map((s, i) => {
            const done = i === 0 ? !!goal : i === 1 ? !!photo : false;
            const current = i === 2 ? !!stage : !done && (i === 0 || !!goal);
            return (
              <li key={s} className={`flex items-center gap-2 ${done ? "text-sage" : current ? "text-ink" : "text-ink-mute"}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${done ? "bg-sage" : current ? "bg-rust" : "bg-stone"}`} />{s}
              </li>
            );
          })}
        </ol>
      </div>

      <AnimatePresence mode="wait">
        {stage && photo ? (
          <motion.div key="analysing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="relative flex items-center justify-center overflow-hidden bg-sand lg:col-span-7">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.url} alt="Your photograph being analysed" className="max-h-[64vh] w-auto max-w-full object-contain" />
              <Viewfinder />
              <span aria-hidden className="absolute inset-x-0 top-0 h-[10%] bg-gradient-to-b from-transparent via-white/25 to-transparent" style={{ animation: "scan 3.2s linear infinite" }} />
            </div>
            <div className="flex flex-col justify-center lg:col-span-5">
              <p className="eyebrow">Goal · <span className="text-ink">{goalLabel}</span></p>
              <h2 className="mt-4 font-serif text-4xl leading-tight">Your coach is studying the photo.</h2>
              <p className="mt-3 text-ink-soft">Composition, light, background and pose — every note will be specific to this image.</p>
              <div className="mt-8"><AnalysisProgress stage={stage} upload={upload} /></div>
              <button onClick={cancel} className="mt-4 self-start text-sm text-ink-mute underline-offset-4 hover:text-ink hover:underline">Cancel</button>
            </div>
          </motion.div>
        ) : (
          <motion.div key="setup" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-12 grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5">
              <h2 className="flex items-baseline gap-3 font-serif text-3xl"><span className="font-mono text-xs text-rust">01</span>What are you shooting?</h2>
              <p className="mt-2 text-sm text-ink-mute">Advice is tailored to your goal.</p>
              <div className="mt-6"><GoalSelector value={goal} onChange={setGoal} /></div>
              <label htmlFor="note" className="mt-10 block">
                <span className="flex items-baseline justify-between">
                  <span className="text-sm font-medium">Anything specific? <span className="font-normal text-ink-mute">(optional)</span></span>
                  <span className="font-mono text-[0.62rem] text-ink-mute">{note.length}/{MAX_NOTE_LENGTH}</span>
                </span>
                <textarea
                  id="note"
                  value={note}
                  maxLength={MAX_NOTE_LENGTH}
                  onChange={(e) => setNote(e.target.value)}
                  rows={3}
                  placeholder="e.g. A LinkedIn photo that looks friendly but professional"
                  className="mt-3 w-full resize-none border-b border-stone bg-transparent py-2 text-base outline-none transition-colors placeholder:text-ink-mute/70 focus:border-rust focus-visible:outline-none"
                />
              </label>
            </div>

            <div className="lg:col-span-7">
              <h2 className="flex items-baseline gap-3 font-serif text-3xl"><span className="font-mono text-xs text-rust">02</span>Your photograph</h2>
              <p className="mb-6 mt-2 text-sm text-ink-mute">One clear photo works best. People, places, food — anything.</p>
              <PhotoUploader photo={photo} onPhoto={(p) => { setPhoto(p); setError(null); }} onRemove={() => setPhoto(null)} />

              {error && <div className="mt-6"><ErrorNotice error={error} onRetry={analyse} /></div>}

              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <button onClick={analyse} disabled={!ready} className="btn btn-primary group w-full sm:w-auto">
                  Analyse my photo <ArrowRight size={18} strokeWidth={1.5} className="transition-transform group-hover:translate-x-1" />
                </button>
                <p className="text-sm text-ink-mute" aria-live="polite">
                  {!goal && !photo ? "Choose a goal and add a photo to begin." : !goal ? "Now choose what you're shooting." : !photo ? "Now add a photograph." : "Ready when you are."}
                </p>
              </div>
              <p className="mt-8 flex gap-2.5 border-t hairline pt-5 text-xs leading-relaxed text-ink-mute">
                <Lock size={14} className="mt-0.5 shrink-0" />
                Your photo is resized on your device (location data removed), sent to Google Gemini for this one analysis only when you press Analyse, and never stored by AAKSHA. Sessions keep only text notes in this browser.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
