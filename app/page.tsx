import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Hero from "@/components/Hero";
import Reveal from "@/components/Reveal";
import Photo from "@/components/Photo";
import CapabilityDemo from "@/components/CapabilityDemo";
import { IMAGES } from "@/lib/images";

const STEPS = [
  { n: "01", t: "Choose your goal", d: "Portrait, travel, a profile photo, a group shot — advice changes with what you're aiming for." },
  { n: "02", t: "Add a photo", d: "Upload one you've taken or use your camera. Nothing is sent until you press Analyse." },
  { n: "03", t: "Get your coaching", d: "Composition, light, pose and background — explained in plain words, specific to your photo." },
  { n: "04", t: "Retake & compare", d: "Follow the checklist, take the shot again and see exactly what improved." },
];

const EXAMPLES = [
  { img: IMAGES.travel, goal: "Travel", title: "Put something in the foreground", why: "A rock, a railing or a friend in front gives the view depth and scale.", act: "Crouch until the nearest rock fills the bottom third of the frame." },
  { img: IMAGES.group, goal: "Group", title: "Lift the phone to eye level", why: "Shooting from the waist makes the group look down at the lens.", act: "Raise the phone to eye height and step back one pace so no one is cut off." },
  { img: IMAGES.landscape, goal: "Creative", title: "Lower the horizon", why: "A centred horizon splits the photo in two; the sky here is the story.", act: "Tilt down until the horizon sits on the bottom grid line." },
];

export default function Home() {
  return (
    <>
      <Hero />

      <section id="how-it-works" className="scroll-mt-20 border-t hairline">
        <div className="mx-auto max-w-7xl px-5 py-20 md:px-10 md:py-28">
          <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <h2 className="max-w-xl font-serif text-5xl leading-[1.02] md:text-6xl">A coach that looks at <em>your</em> photo — not a chatbot.</h2>
            <p className="max-w-sm text-ink-soft">Four simple steps. No camera jargon, no settings to learn first. Works with the phone in your pocket.</p>
          </Reveal>
          <ol className="mt-16 grid grid-cols-1 border-t hairline sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={i * 0.08} className={`border-b hairline py-8 sm:pr-8 lg:border-b-0 ${i > 0 ? "lg:border-l lg:pl-8" : ""} ${i % 2 === 1 ? "sm:border-l sm:pl-8 lg:pl-8" : ""}`}>
                <li className="list-none">
                  <span className="font-mono text-xs text-rust">{s.n}</span>
                  <h3 className="mt-6 font-serif text-3xl">{s.t}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-ink-soft">{s.d}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-sand/60">
        <div className="mx-auto max-w-7xl px-5 py-20 md:px-10 md:py-28">
          <Reveal>
            <p className="eyebrow">What the coach looks at</p>
          </Reveal>
          <div className="mt-10">
            <CapabilityDemo />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 md:px-10 md:py-28">
        <Reveal className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Example advice</p>
            <h2 className="mt-4 font-serif text-5xl leading-[1.02] md:text-6xl">Small moves. Visible difference.</h2>
          </div>
          <p className="max-w-sm text-sm text-ink-mute">Examples of the kind of guidance you receive. Your coaching is written for your own photograph.</p>
        </Reveal>
        <div className="mt-14 grid grid-cols-1 gap-12 md:grid-cols-3 md:gap-8">
          {EXAMPLES.map((e, i) => (
            <Reveal key={e.title} delay={i * 0.1} className={i === 1 ? "md:mt-16" : ""}>
              <article className="group">
                <div className="relative overflow-hidden">
                  <Photo src={e.img} alt={`${e.goal} photo example`} className="aspect-[4/5] w-full" imgClassName="transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]" />
                  <span className="absolute left-4 top-4 bg-paper px-2.5 py-1 font-mono text-[0.6rem] uppercase tracking-[0.18em]">{e.goal}</span>
                </div>
                <h3 className="mt-6 font-serif text-3xl leading-tight">{e.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-soft">{e.why}</p>
                <p className="mt-4 flex gap-2 border-t hairline pt-4 text-sm"><ArrowUpRight size={16} className="mt-0.5 shrink-0 text-rust" />{e.act}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden bg-ink text-paper">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-5 py-24 md:px-10 lg:grid-cols-12 lg:py-32">
          <Reveal className="lg:col-span-7">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-paper/60">Your next shot</p>
            <h2 className="mt-6 font-serif text-6xl leading-[0.98] md:text-8xl">See better.<br />Frame better.<br /><em className="text-[#d98a68]">Capture beautifully.</em></h2>
          </Reveal>
          <Reveal delay={0.15} className="lg:col-span-5">
            <p className="text-lg leading-relaxed text-paper/75">Bring one photo. Leave knowing exactly what to change — and why it works.</p>
            <Link href="/coach" className="btn group mt-8 bg-paper text-ink hover:bg-[#d98a68]">
              Start Your Photography Session
              <ArrowRight size={18} strokeWidth={1.5} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <p className="mt-6 text-xs text-paper/50">Free to try · Photos are never stored</p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
