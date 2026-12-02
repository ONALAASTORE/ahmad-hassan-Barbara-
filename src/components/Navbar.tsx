import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Clock, Menu, X } from "lucide-react";
import { buildWhatsAppUrl } from "../config/barberConfig";
import { useBarberConfig } from "../context/BarberConfigContext";

const NAV_LINKS = [
  { id: "services", label: "الخدمات", href: "#services" },
  { id: "gallery", label: "المعرض", href: "#gallery" },
  { id: "reviews", label: "التقييمات", href: "#reviews" },
  { id: "location", label: "الموقع", href: "#location" },
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("services");
  const prefersReducedMotion = useReducedMotion();

  const { config } = useBarberConfig();
  const { business } = config;

  const whatsappHref = buildWhatsAppUrl(business);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onScroll = () => {
      setScrolled(window.scrollY > 18);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") return;
    const ids = NAV_LINKS.map((l) => l.id);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.05, 0.25, 0.5] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 border-b ${
        scrolled
          ? "bg-[#FFFFFF]/92 backdrop-blur-xl border-black/[0.08] shadow-[0_10px_34px_rgba(0,0,0,0.045)]"
          : "bg-[#FFFFFF]/96 backdrop-blur-md border-black/[0.07]"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="font-serif text-lg sm:text-xl font-bold tracking-tight text-[#111111] hover:text-[#9E7711] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded"
        >
          {business.name}
        </a>

        {/* Zone 2: Concise single-line text links with 2027 shared-element active indicator */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#111111]/70"
        >
          {NAV_LINKS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setActiveSection(item.id)}
                className={`relative py-1.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded ${
                  isActive ? "text-[#111111] font-semibold" : "hover:text-[#111111]"
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="navActiveUnderline"
                    transition={{ type: "spring", stiffness: 360, damping: 32 }}
                    className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#D4AF37] rounded-full"
                    aria-hidden="true"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Crisp hours indicator + High-contrast Primary Action */}
        <div className="flex items-center gap-4 shrink-0">
          <div className="hidden xl:inline-flex items-center gap-1.5 text-xs text-[#111111]/65 tabular-nums whitespace-nowrap">
            <Clock className="w-3.5 h-3.5 text-[#9E7711] shrink-0" aria-hidden="true" />
            <span>{business.hours}</span>
          </div>

          <span className="hidden xl:block w-px h-4 bg-black/10" aria-hidden="true" />

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center justify-center px-5 py-2 text-xs font-bold bg-[#D4AF37] hover:bg-[#E6C575] text-[#0A0A0A] rounded-lg shadow-[0_4px_14px_rgba(212,175,55,0.25)] transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
          >
            {business.ctaLabel?.trim() || "تواصل معنا"}
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "إغلاق القائمة" : "فتح القائمة"}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-black/15 text-[#111111] hover:border-[#D4AF37] hover:text-[#9E7711] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="md:hidden border-t border-black/10 bg-[#FFFFFF]/98 backdrop-blur-xl px-4 py-4 space-y-2 shadow-lg"
          >
            <nav aria-label="قائمة الجوال" className="flex flex-col space-y-1">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => {
                    setActiveSection(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className="px-3 py-3 text-sm font-medium text-[#111111]/85 hover:text-[#9E7711] hover:bg-black/[0.03] rounded-lg transition-colors min-h-[44px] flex items-center"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="pt-2 border-t border-black/[0.08] space-y-2.5">
              <div className="px-3 flex items-center gap-2 text-xs text-[#111111]/65 tabular-nums">
                <Clock className="w-3.5 h-3.5 text-[#9E7711] shrink-0" aria-hidden="true" />
                <span>{business.hours} · مغلق الإثنين</span>
              </div>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full inline-flex items-center justify-center px-4 py-3 text-sm font-bold bg-[#D4AF37] hover:bg-[#E6C575] text-[#0A0A0A] rounded-lg transition-colors min-h-[44px] whitespace-nowrap"
              >
                {business.ctaLabel?.trim() || "تواصل معنا"}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
