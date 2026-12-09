import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t hairline">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-10 md:flex-row md:items-end md:justify-between md:px-10">
        <div>
          <p className="font-serif text-2xl tracking-[0.06em]">AAKSHA</p>
          <p className="mt-1 text-sm text-ink-soft">See better. Frame better. Capture beautifully.</p>
        </div>
        <div className="flex flex-col gap-2 text-sm text-ink-soft md:items-end">
          <div className="flex gap-6">
            <Link href="/coach" className="link-underline">Coach</Link>
            <Link href="/learn" className="link-underline">Learn</Link>
            <Link href="/history" className="link-underline">My sessions</Link>
          </div>
          <p className="max-w-md text-xs text-ink-mute md:text-right">
            Photos are analysed by Google Gemini only when you press Analyse, and are never stored by AAKSHA.
          </p>
        </div>
      </div>
    </footer>
  );
}
