/** Camera-style overlay: rule-of-thirds grid and corner brackets. Purely decorative. */
export default function Viewfinder({ grid = true, className = "", tone = "light" }: { grid?: boolean; className?: string; tone?: "light" | "dark" }) {
  const c = tone === "light" ? "border-white/80" : "border-ink/70";
  const g = tone === "light" ? "bg-white/35" : "bg-ink/25";
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 ${className}`}>
      {grid && (
        <>
          <span className={`absolute top-0 bottom-0 left-1/3 w-px ${g}`} />
          <span className={`absolute top-0 bottom-0 left-2/3 w-px ${g}`} />
          <span className={`absolute left-0 right-0 top-1/3 h-px ${g}`} />
          <span className={`absolute left-0 right-0 top-2/3 h-px ${g}`} />
        </>
      )}
      <span className={`absolute left-4 top-4 h-6 w-6 border-l border-t ${c}`} />
      <span className={`absolute right-4 top-4 h-6 w-6 border-r border-t ${c}`} />
      <span className={`absolute bottom-4 left-4 h-6 w-6 border-b border-l ${c}`} />
      <span className={`absolute bottom-4 right-4 h-6 w-6 border-b border-r ${c}`} />
    </div>
  );
}
