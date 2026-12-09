"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";

const LINKS = [
  { href: "/coach", label: "Coach" },
  { href: "/learn", label: "Learn" },
  { href: "/history", label: "My sessions" },
];

export default function Navbar() {
  const pathname = usePathname();
  // Menu is open only for the path it was opened on, so navigating closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`sticky top-0 z-50 transition-colors duration-300 ${scrolled || open ? "bg-ivory/92 backdrop-blur-sm border-b hairline" : "border-b border-transparent"}`}>
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-10" aria-label="Main">
        <Link href="/" className="group flex items-baseline gap-2" aria-label="AAKSHA home">
          <span className="font-serif text-[1.65rem] leading-none tracking-[0.06em]">AAKSHA</span>
          <span className="hidden h-1.5 w-1.5 rounded-full bg-rust transition-transform duration-300 group-hover:scale-150 sm:block" aria-hidden />
        </Link>

        <div className="hidden items-center gap-9 md:flex">
          {LINKS.map((l) => {
            const active = pathname.startsWith(l.href);
            return (
              <Link key={l.href} href={l.href} className={`relative text-sm transition-colors ${active ? "text-ink" : "text-ink-soft hover:text-ink"}`} aria-current={active ? "page" : undefined}>
                {l.label}
                {active && <motion.span layoutId="nav-underline" className="absolute -bottom-1.5 left-0 right-0 h-px bg-rust" />}
              </Link>
            );
          })}
          <Link href="/coach" className="btn btn-primary !min-h-10 !px-5 text-sm">Start a session</Link>
        </div>

        <button className="-mr-2 flex h-11 w-11 items-center justify-center md:hidden" onClick={() => setOpenOn(open ? null : pathname)} aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"}>
          {open ? <X size={22} strokeWidth={1.5} /> : <Menu size={22} strokeWidth={1.5} />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden md:hidden">
            <div className="flex flex-col px-5 pb-6">
              {LINKS.map((l) => (
                <Link key={l.href} href={l.href} className="border-b hairline py-4 font-serif text-3xl">{l.label}</Link>
              ))}
              <Link href="/coach" className="btn btn-primary mt-6">Start your photography session</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
