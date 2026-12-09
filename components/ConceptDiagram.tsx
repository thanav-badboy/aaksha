/** Minimal line diagrams for photography concepts. */
export default function ConceptDiagram({ kind }: { kind: string }) {
  const s = { fill: "none", stroke: "currentColor", strokeWidth: 1 } as const;
  const accent = "var(--rust)";
  return (
    <svg viewBox="0 0 160 120" className="h-full w-full text-ink/70" aria-hidden>
      <rect x="4" y="4" width="152" height="112" {...s} />
      {kind === "thirds" && (
        <>
          <path d="M54.7 4v112M105.3 4v112M4 41.3h152M4 78.7h152" {...s} strokeDasharray="2 3" />
          <circle cx="105.3" cy="41.3" r="6" fill={accent} />
        </>
      )}
      {kind === "light" && (
        <>
          <rect x="10" y="20" width="26" height="60" {...s} />
          {[30, 45, 60].map((y) => <path key={y} d={`M40 ${y} L92 ${y + 8}`} {...s} strokeDasharray="3 3" />)}
          <circle cx="110" cy="52" r="14" {...s} />
          <path d="M110 38 a14 14 0 0 0 0 28" fill={accent} opacity=".85" />
          <path d="M96 104 q14 -24 28 0" {...s} />
        </>
      )}
      {kind === "angles" && (
        <>
          <circle cx="110" cy="60" r="10" {...s} />
          <path d="M110 70v30" {...s} />
          <rect x="22" y="22" width="16" height="10" {...s} /><path d="M38 27 L98 55" {...s} strokeDasharray="2 3" />
          <rect x="22" y="55" width="16" height="10" stroke={accent} fill="none" /><path d="M38 60 L98 60" stroke={accent} />
          <rect x="22" y="88" width="16" height="10" {...s} /><path d="M38 93 L98 65" {...s} strokeDasharray="2 3" />
        </>
      )}
      {kind === "background" && (
        <>
          <path d="M60 4v112" {...s} strokeWidth="3" opacity=".35" />
          <circle cx="60" cy="48" r="11" {...s} />
          <path d="M44 116 q16 -40 32 0" {...s} />
          <path d="M60 30 L60 10" stroke={accent} strokeWidth="2" />
          <path d="M80 60 h40" stroke={accent} markerEnd="url(#arr)" />
          <circle cx="128" cy="48" r="11" fill={accent} opacity=".85" />
          <defs><marker id="arr" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6" fill="none" stroke={accent} /></marker></defs>
        </>
      )}
      {kind === "framing" && (
        <>
          <path d="M20 116 V40 q60 -50 120 0 V116" {...s} />
          <path d="M34 116 V46 q46 -38 92 0 V116" {...s} />
          <circle cx="80" cy="74" r="8" fill={accent} />
          <path d="M68 116 q12 -30 24 0" {...s} />
        </>
      )}
      {kind === "lines" && (
        <>
          <path d="M10 116 L74 44 M150 116 L86 44" {...s} />
          <path d="M40 116 L77 52 M120 116 L83 52" {...s} strokeDasharray="2 3" />
          <circle cx="80" cy="40" r="6" fill={accent} />
        </>
      )}
    </svg>
  );
}
