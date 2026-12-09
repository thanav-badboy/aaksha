"use client";
import { AlertCircle, RotateCcw } from "lucide-react";
import type { RequestError } from "@/lib/client";

const TITLES: Record<string, string> = {
  missing_key: "The coach isn't set up yet",
  bad_key: "The coach isn't set up correctly",
  model: "The AI model isn't available",
  quota: "The coach is busy",
  offline: "You seem to be offline",
  timeout: "That took too long",
  invalid_response: "The reply was incomplete",
  bad_type: "Unsupported file",
  too_large: "Photo too large",
  blocked: "Photo couldn't be analysed",
};

export default function ErrorNotice({ error, onRetry }: { error: RequestError; onRetry?: () => void }) {
  const retryable = !["missing_key", "bad_key", "model", "bad_type", "blocked"].includes(error.code);
  return (
    <div role="alert" className="flex gap-4 border border-rust/30 bg-rust/5 p-5">
      <AlertCircle size={20} strokeWidth={1.5} className="mt-0.5 shrink-0 text-rust" />
      <div className="flex-1">
        <p className="font-medium text-ink">{TITLES[error.code] ?? "Something went wrong"}</p>
        <p className="mt-1 text-sm leading-relaxed text-ink-soft">{error.message}</p>
        <p className="mt-2 text-xs text-ink-mute">No analysis was produced, so nothing is shown in its place.</p>
        {onRetry && retryable && (
          <button onClick={onRetry} className="btn btn-ghost mt-4 !min-h-10 text-sm"><RotateCcw size={15} strokeWidth={1.5} /> Try again</button>
        )}
      </div>
    </div>
  );
}
