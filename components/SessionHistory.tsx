"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Trash2 } from "lucide-react";
import { clearSessions, deleteSession, loadSessions } from "@/lib/history";
import { GOALS, type SessionRecord } from "@/lib/types";
import { RatingTag } from "./ResultParts";

export default function SessionHistory() {
  const [sessions, setSessions] = useState<SessionRecord[] | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- reading localStorage after mount avoids a hydration mismatch
  useEffect(() => setSessions(loadSessions()), []);

  if (sessions === null) return <div className="h-40" aria-busy="true" />;

  if (sessions.length === 0) {
    return (
      <div className="border border-dashed border-stone px-6 py-20 text-center">
        <p className="font-serif text-4xl">No sessions yet.</p>
        <p className="mx-auto mt-3 max-w-sm text-ink-soft">After your first analysis, a short summary will appear here so you can track your progress. Photos are never saved.</p>
        <Link href="/coach" className="btn btn-primary mt-8">Start your first session</Link>
      </div>
    );
  }

  return (
    <div>
      <ul className="border-t hairline">
        <AnimatePresence initial={false}>
          {sessions.map((s, i) => (
            <motion.li key={s.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0, transition: { delay: i * 0.05 } }} exit={{ opacity: 0, height: 0 }} className="grid grid-cols-1 gap-4 border-b hairline py-8 md:grid-cols-[11rem_1fr_auto] md:gap-8">
              <div>
                <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-ink-mute">{new Date(s.createdAt).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}</p>
                <p className="mt-1 font-serif text-2xl">{GOALS.find((g) => g.id === s.goal)?.label}</p>
              </div>
              <div>
                <h2 className="font-serif text-3xl leading-tight">{s.headline}</h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">{s.summary}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <RatingTag label="Composition" rating={s.ratings.composition} />
                  <RatingTag label="Light" rating={s.ratings.lighting} />
                </div>
                {s.priorities.length > 0 && (
                  <ol className="mt-4 grid gap-1 text-sm">
                    {s.priorities.map((p, j) => <li key={p}><span className="mr-2 font-mono text-rust">{j + 1}</span>{p}</li>)}
                  </ol>
                )}
                {s.comparison && <p className="mt-4 text-sm"><span className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-sage">Retake · {s.comparison.verdict} · </span>{s.comparison.headline}</p>}
              </div>
              <button onClick={() => { deleteSession(s.id); setSessions(loadSessions()); }} className="flex h-11 w-11 items-center justify-center self-start text-ink-mute hover:text-rust" aria-label={`Delete session from ${new Date(s.createdAt).toLocaleDateString()}`}>
                <Trash2 size={17} strokeWidth={1.5} />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <button onClick={() => { clearSessions(); setSessions([]); }} className="mt-8 text-sm text-ink-mute underline-offset-4 hover:text-rust hover:underline">Clear all sessions</button>
    </div>
  );
}
