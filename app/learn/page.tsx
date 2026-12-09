import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import ConceptDiagram from "@/components/ConceptDiagram";

export const metadata: Metadata = { title: "Learn photography" };

const CONCEPTS = [
  { kind: "thirds", t: "Rule of thirds", d: "Imagine two lines across and two down, like a noughts-and-crosses grid. Placing your subject — or someone's eyes — on one of those lines usually feels more natural than dead centre.", tryIt: "Turn on the grid in your phone's camera settings." },
  { kind: "light", t: "Natural light", d: "Light from a window or open sky is soft and flattering. Face your subject toward it. Strong midday sun overhead makes harsh shadows under eyes; shade or a cloudy sky is gentler.", tryIt: "Stand someone a metre from a window, facing it at an angle." },
  { kind: "angles", t: "Camera angles", d: "Hold the phone at the subject's eye level for a natural, honest look. From below makes things feel big and powerful; from above makes them feel small.", tryIt: "For people, bring the lens to their eye height." },
  { kind: "background", t: "Background", d: "Before you shoot, look behind your subject. A pole 'growing' out of a head or a bright window pulls attention. Often one step sideways fixes it.", tryIt: "Scan all four edges and behind the head before pressing." },
  { kind: "framing", t: "Framing", d: "Use doorways, arches, branches or windows to make a frame within your frame. It guides the eye to the subject and adds depth.", tryIt: "Shoot through a doorway toward someone in the next room." },
  { kind: "lines", t: "Leading lines", d: "Roads, rails, fences and shorelines draw the eye along them. Let them lead toward your subject rather than out of the picture.", tryIt: "Crouch low on a path so it runs from the corner toward the subject." },
];

const TIPS = [
  "Wipe your lens. A smudge is the most common cause of hazy phone photos.",
  "Tap the screen on your subject's face to set focus and brightness.",
  "Take three steps closer. Most beginner photos have the subject too small.",
  "Keep the horizon level — use the grid lines as a guide.",
  "Hold still and breathe out as you press the shutter.",
  "Avoid digital zoom; move your feet instead.",
  "Shoot a few versions: a little higher, lower, left and right.",
  "Golden hour — the hour after sunrise and before sunset — gives warm, soft light.",
];

export default function LearnPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-10 md:px-10 md:pt-14">
      <Reveal className="border-b hairline pb-10">
        <p className="eyebrow">Photography, simply explained</p>
        <h1 className="mt-4 max-w-3xl font-serif text-5xl leading-[1] md:text-7xl">Six ideas that change every photo you take.</h1>
      </Reveal>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {CONCEPTS.map((c, i) => (
          <Reveal key={c.t} delay={(i % 3) * 0.08} className="border-b hairline py-10 md:px-6 md:odd:border-r lg:border-r lg:[&:nth-child(3n)]:border-r-0 lg:[&:nth-child(3n+1)]:pl-0">
            <article>
              <div className="aspect-[4/3] w-full max-w-[220px]"><ConceptDiagram kind={c.kind} /></div>
              <h2 className="mt-6 font-serif text-3xl">{c.t}</h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">{c.d}</p>
              <p className="mt-4 text-sm"><span className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-rust">Try it · </span>{c.tryIt}</p>
            </article>
          </Reveal>
        ))}
      </div>

      <section className="mt-20 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <Reveal className="lg:col-span-4">
          <p className="eyebrow">Quick tips</p>
          <h2 className="mt-4 font-serif text-5xl leading-[1.02]">Eight habits for better phone photos.</h2>
          <Link href="/coach" className="btn btn-primary mt-8">Practise with your coach</Link>
        </Reveal>
        <ol className="border-t hairline lg:col-span-8">
          {TIPS.map((t, i) => (
            <Reveal key={t} delay={i * 0.04} y={12}>
              <li className="flex gap-6 border-b hairline py-5">
                <span className="font-mono text-xs text-rust">{String(i + 1).padStart(2, "0")}</span>
                <span className="leading-relaxed">{t}</span>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>
    </div>
  );
}
