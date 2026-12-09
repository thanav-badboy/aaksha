"use client";
import { useState } from "react";

/** Plain <img> with a warm tonal placeholder, a gentle fade-in, and a graceful fallback if it fails. */
export default function Photo({ src, alt, className = "", imgClassName = "", priority = false }: {
  src: string; alt: string; className?: string; imgClassName?: string; priority?: boolean;
}) {
  const [state, setState] = useState<"loading" | "loaded" | "error">("loading");
  return (
    <div className={`photo-fallback relative overflow-hidden ${className}`}>
      {state !== "error" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          ref={(el) => { if (el?.complete && el.naturalWidth > 0 && state === "loading") setState("loaded"); }}
          onLoad={() => setState("loaded")}
          onError={() => setState("error")}
          className={`h-full w-full object-cover transition-opacity duration-700 ${state === "loaded" ? "opacity-100" : "opacity-0"} ${imgClassName}`}
        />
      )}
      {state === "error" && <span className="sr-only">{alt}</span>}
    </div>
  );
}
