import type { Metadata } from "next";
import SessionHistory from "@/components/SessionHistory";

export const metadata: Metadata = { title: "My sessions" };

export default function HistoryPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-10 md:px-10 md:pt-14">
      <div className="border-b hairline pb-10">
        <p className="eyebrow">My sessions</p>
        <h1 className="mt-4 font-serif text-5xl leading-[1] md:text-7xl">Your progress, shot by shot.</h1>
        <p className="mt-4 max-w-xl text-ink-soft">Saved only in this browser, as text. Your photographs are never stored.</p>
      </div>
      <div className="mt-10"><SessionHistory /></div>
    </div>
  );
}
