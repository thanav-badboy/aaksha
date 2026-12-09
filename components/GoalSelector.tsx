"use client";
import { motion } from "framer-motion";
import { GOALS, type GoalId } from "@/lib/types";

export default function GoalSelector({ value, onChange }: { value: GoalId | null; onChange: (g: GoalId) => void }) {
  return (
    <fieldset>
      <legend className="sr-only">What kind of photo are you aiming for?</legend>
      <div role="radiogroup" className="grid grid-cols-1 border-t hairline sm:grid-cols-2">
        {GOALS.map((g, i) => {
          const selected = value === g.id;
          return (
            <motion.button
              key={g.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(g.id)}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * i, duration: 0.4 }}
              className={`group relative flex min-h-[4.5rem] items-start gap-4 border-b hairline px-1 py-4 text-left transition-colors sm:odd:pr-5 sm:even:border-l sm:even:pl-5 ${selected ? "text-ink" : "text-ink-soft hover:text-ink"}`}
            >
              <span className={`mt-1.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors ${selected ? "border-rust" : "border-stone group-hover:border-ink-mute"}`}>
                {selected && <motion.span layoutId="goal-dot" className="h-2 w-2 rounded-full bg-rust" />}
              </span>
              <span>
                <span className="block font-serif text-2xl leading-tight">{g.label}</span>
                <span className="mt-1 block text-xs leading-snug text-ink-mute">{g.hint}</span>
              </span>
            </motion.button>
          );
        })}
      </div>
    </fieldset>
  );
}
