import React, { useState } from "react";
import { Menu, X } from "lucide-react";
import { buildWhatsAppUrl } from "../config/barberConfig";
import { useBarberConfig } from "../context/BarberConfigContext";

const NAV_LINKS = [
  { label: "الخدمات", href: "#services" },
  { label: "المعرض", href: "#gallery" },
  { label: "التقييمات", href: "#reviews" },
  { label: "الموقع", href: "#location" },
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { config } = useBarberConfig();
  const { business } = config;

  const whatsappHref = buildWhatsAppUrl(business);

  return (
    <header className="sticky top-0 z-40 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-black/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="font-serif text-lg sm:text-xl font-bold tracking-tight text-[#111111] hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded"
        >
          {business.name}
        </a>

        {/* Zone 2: Concise single-line text links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#111111]/75"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1 hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0 after:absolute after:right-0 after:bottom-0 after:h-[1px] after:w-0 after:bg-[#D4AF37] hover:after:w-full after:transition-all after:duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold bg-[#D4AF37] hover:bg-[#E6C575] text-[#0A0A0A] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
          >
            {business.ctaLabel?.trim() || "تواصل معنا"}
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "إغلاق القائمة" : "فتح القائمة"}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-black/15 text-[#111111] hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-black/10 bg-[#FFFFFF] px-4 py-4 space-y-2">
          <nav aria-label="قائمة الجوال" className="flex flex-col space-y-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-3 text-sm font-medium text-[#111111]/85 hover:text-[#D4AF37] hover:bg-black/5 rounded-lg transition-colors min-h-[44px] flex items-center"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="pt-2 border-t border-black/10">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full inline-flex items-center justify-center px-4 py-3 text-sm font-semibold bg-[#D4AF37] hover:bg-[#E6C575] text-[#0A0A0A] rounded-lg transition-colors min-h-[44px] whitespace-nowrap"
            >
              {business.ctaLabel?.trim() || "تواصل معنا"}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
