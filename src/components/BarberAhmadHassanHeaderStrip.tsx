"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Scissors,
  Sparkles,
  Star,
  ShieldCheck,
  Clock,
  MapPin,
  ArrowRight,
  Menu,
  X,
  PhoneCall,
  MessageCircle,
} from "lucide-react";
import { buildWhatsAppUrl, sanitizeImageSrc } from "../config/barberConfig";
import { useBarberConfig } from "../context/BarberConfigContext";

interface GroomingHighlight {
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface SalonTheme {
  id: string;
  name: string;
  subName: string;
  color: string;
  textColor: string;
  bgColor: string;
  borderColor: string;
  glowColor: string;
  title: string;
  badge: string;
  description: string;
  highlights: GroomingHighlight[];
}

const SALON_THEME: SalonTheme = {
  id: "ahmad-hassan-gold",
  name: "Ahmad Hassan Barber",
  subName: "صالون أحمد حسن",
  color: "#D4AF37",
  textColor: "text-[#9E7711]",
  bgColor: "bg-[#D4AF37]",
  borderColor: "border-[#D4AF37]",
  glowColor: "shadow-[#D4AF37]/20",
  title: "Jadra Luxury Grooming",
  badge: "✦ JADRA · MONT-LIBAN",
  description:
    "2027 precision barbering in Jadra, Mount Lebanon — classic haircuts, skin fades, beard sculpting, and hot towel shaves.",
  highlights: [
    {
      title: "Precision Haircuts & Fades",
      desc: "Classic cuts & modern skin fades starting at 630,000 L.L.",
      icon: Scissors,
    },
    {
      title: "Beard Sculpting & Hot Towel",
      desc: "Straight-razor line-ups & aromatic steam ritual from 360,000 L.L.",
      icon: Sparkles,
    },
    {
      title: "5.0★ Rated Grooming in Jadra",
      desc: "Open Tue–Sun · 10:00 AM – 8:00 PM · Closed Mondays",
      icon: Star,
    },
  ],
};

const DRAWER_SECTIONS = [
  { id: "walkthrough", label: "الجولة ثلاثية الأبعاد · 3D Salon Tour", href: "#walkthrough" },
  { id: "services", label: "الخدمات والأسعار · Services & L.L. Pricing", href: "#services" },
  { id: "gallery", label: "معرض الأعمال · @barber_ahmad_hassan", href: "#gallery" },
  { id: "reviews", label: "آراء العملاء · 5.0★ Reviews", href: "#reviews" },
  { id: "location", label: "الموقع والأوقات · Jadra Location", href: "#location" },
];

export default function BarberAhmadHassanHeaderStrip({ className }: { className?: string }) {
  const { config } = useBarberConfig();
  const { business, brandImages } = config;

  const [activeTheme] = useState<SalonTheme>(SALON_THEME);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("walkthrough");
  const [showNotification, setShowNotification] = useState<string | null>(null);
  const notificationTimerRef = useRef<number | null>(null);

  const whatsappHref = buildWhatsAppUrl(business);
  const ctaText = business.ctaLabel?.trim() || "تواصل معنا";
  const heroBgPhoto = sanitizeImageSrc(
    brandImages.salonInterior ||
      "/assets/aistudio/938067686_1168138162239264_7815526765408240991_n_f0bc63df.jpg"
  );

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
        setContactOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (notificationTimerRef.current !== null) {
        window.clearTimeout(notificationTimerRef.current);
      }
    };
  }, []);

  const triggerNotification = (message: string) => {
    setShowNotification(message);
    if (notificationTimerRef.current !== null) {
      window.clearTimeout(notificationTimerRef.current);
    }
    notificationTimerRef.current = window.setTimeout(() => {
      setShowNotification(null);
    }, 3000);
  };

  const scrollToSection = (href: string, id: string, label: string) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
    triggerNotification(label);
  };

  return (
    <>
      <div
        id="top"
        dir="ltr"
        className={
          "relative min-h-screen bg-[#FFFFFF] text-[#111111] selection:bg-[#D4AF37] selection:text-[#0A0A0A] overflow-x-clip " +
          (className || "")
        }
        style={{ fontFamily: "Inter, Cairo, sans-serif" }}
      >
        {/* Soft Brushed-Gold Ambient Radial Gradient */}
        <div
          className="absolute inset-0 pointer-events-none transition-all duration-1000 ease-in-out -z-10"
          style={{
            backgroundImage:
              "radial-gradient(circle 540px at 50% 50%, " + activeTheme.color + "22, transparent)",
          }}
        />

        {/* Custom Notification Toast */}
        <AnimatePresence>
          {showNotification && (
            <motion.div
              key="notification"
              initial={{ opacity: 0, y: -50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-[#FFFFFF]/95 backdrop-blur-xl border border-[#D4AF37]/40 px-6 py-3 rounded-2xl shadow-[0_18px_42px_rgba(0,0,0,0.12)] flex items-center gap-3"
            >
              <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: activeTheme.color }}
              />
              <span dir="rtl" className="text-sm font-medium text-[#111111]">
                {showNotification}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* --- HEADER NAVBAR (Shrinks into Blurred White Bar on Scroll) --- */}
        <header
          className={
            "fixed top-0 left-0 w-full z-40 transition-all duration-300 " +
            (isScrolled
              ? "bg-[#FFFFFF]/90 backdrop-blur-xl py-4 border-b border-black/[0.08] shadow-[0_10px_34px_rgba(0,0,0,0.05)]"
              : "bg-transparent py-6")
          }
        >
          <div className="max-w-[1680px] mx-auto px-6 sm:px-8 lg:px-12 flex items-center justify-between gap-4">
            {/* Brand Logo */}
            <motion.a
              href="#top"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2.5 px-4 py-2 bg-[#FFFFFF]/90 backdrop-blur-md border border-black/[0.08] rounded-xl transition-all hover:bg-[#FFFFFF] hover:border-[#D4AF37]/50 text-[#111111] shadow-[0_4px_18px_rgba(0,0,0,0.04)]"
            >
              <div className="flex items-center justify-center text-[#9E7711]">
                <Scissors className="w-[18px] h-[18px]" aria-hidden="true" />
              </div>
              <span
                className="font-bold tracking-tight text-[#111111] whitespace-nowrap"
                style={{ fontSize: "15px", lineHeight: "20px" }}
              >
                {business.brandEn || "Ahmad Hassan Barber"}
              </span>
              <span className="hidden sm:inline text-xs font-mono text-[#9E7711]">
                {business.handle}
              </span>
            </motion.a>

            <div className="hidden md:block" />

            {/* Action Row */}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="p-2.5 rounded-xl bg-[#FFFFFF]/90 backdrop-blur-md border border-black/[0.08] text-[#111111] hover:border-[#D4AF37]/60 hover:bg-[#FFFFFF] transition-colors cursor-pointer shadow-sm"
                aria-label="Menu"
              >
                <Menu className="w-[18px] h-[18px]" />
              </button>

              <motion.a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                dir="rtl"
                className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-b from-[#E7C660] to-[#C69C2B] hover:from-[#F2D578] hover:to-[#D4AF37] text-[#0A0A0A] border border-[#D4AF37]/60 font-bold transition-all shadow-[0_8px_22px_rgba(212,175,55,0.28)] cursor-pointer whitespace-nowrap"
                style={{ fontSize: "15px" }}
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{ctaText}</span>
              </motion.a>
            </div>
          </div>
        </header>

        {/* --- SLIDE-OUT DRAWER MENU --- */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <React.Fragment key="mobile-menu">
              <motion.div
                key="mobile-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileMenuOpen(false)}
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
              />
              <motion.div
                key="mobile-drawer"
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring" as const, damping: 25, stiffness: 200 }}
                className="fixed top-0 right-0 w-80 max-w-[90vw] h-full bg-[#FFFFFF] border-l border-black/10 z-50 p-6 flex flex-col justify-between shadow-2xl text-[#111111]"
              >
                <div>
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-b from-[#E7C660] to-[#C69C2B] flex items-center justify-center shadow-sm">
                        <Scissors className="w-4 h-4 text-[#0A0A0A]" aria-hidden="true" />
                      </div>
                      <span className="text-base font-bold tracking-tight text-[#111111]">
                        {business.brandEn || "Ahmad Hassan"}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMobileMenuOpen(false)}
                      aria-label="إغلاق القائمة"
                      className="p-1.5 rounded-full bg-black/5 border border-black/10 hover:bg-black/10 text-[#111111]/60 hover:text-[#111111] cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="flex flex-col gap-2">
                    {DRAWER_SECTIONS.map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => scrollToSection(tab.href, tab.id, tab.label)}
                        className={
                          "text-left text-sm font-semibold py-2.5 px-3 rounded-xl transition-colors cursor-pointer " +
                          (activeTab === tab.id
                            ? "bg-[#D4AF37]/15 text-[#9E7711]"
                            : "text-[#111111]/75 hover:text-[#111111] hover:bg-black/[0.04]")
                        }
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-black/10 pt-5 flex flex-col gap-4">
                  <div className="space-y-2.5 text-xs text-[#111111]/70">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-full bg-[#F9F7F1] flex items-center justify-center border border-[#D4AF37]/30 shrink-0">
                        <PhoneCall className="w-4 h-4 text-[#9E7711]" />
                      </div>
                      <div>
                        <p className="text-[11px] text-[#111111]/55 font-mono uppercase">
                          WhatsApp & Phone
                        </p>
                        <p className="text-sm font-semibold text-[#111111] font-mono tabular-nums">
                          {business.phoneDisplay}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 ps-1">
                      <Clock className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                      <span>10:00 AM – 8:00 PM · Closed Mondays</span>
                    </div>

                    <div className="flex items-center gap-2 ps-1">
                      <MapPin className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                      <span>Jadra, Mont-Liban, Lebanon</span>
                    </div>
                  </div>

                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    dir="rtl"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-[#0A0A0A] font-bold text-sm hover:opacity-95 transition-all shadow-md"
                    style={{ backgroundColor: activeTheme.color }}
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{ctaText}</span>
                    <ArrowRight className="w-4 h-4 rotate-180" />
                  </a>
                </div>
              </motion.div>
            </React.Fragment>
          )}
        </AnimatePresence>

        {/* --- MAIN HERO SECTION --- */}
        <section
          aria-label={`${business.name} — واجهة الصالون`}
          className="relative min-h-screen pt-28 pb-16 lg:py-24 flex items-center justify-center z-10 overflow-hidden"
        >
          {/* Full-Bleed Real Salon Interior Background Showcase with Luminous White Architectural Veil */}
          <div className="absolute inset-0 w-full h-full pointer-events-none select-none -z-10 flex items-center justify-center">
            <img
              src={heroBgPhoto}
              alt={`${business.name} — Jadra Salon Interior`}
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center transition-all duration-1000 ease-in-out opacity-90 scale-100"
            />
            {/* Soft Luminous Editorial Scrim framing the center salon showcase */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.92)_0%,rgba(255,255,255,0.45)_50%,rgba(255,255,255,0.92)_100%)]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-[#FFFFFF]/75 via-transparent to-[#FFFFFF]/88"
            />
            {/* Soft Brushed-Gold Glow */}
            <div
              className="absolute w-96 h-96 rounded-full blur-[140px] opacity-30 transition-all duration-1000 -z-20"
              style={{ backgroundColor: activeTheme.color }}
            />
          </div>

          <div className="max-w-[1680px] mx-auto w-full px-6 sm:px-8 lg:px-12 h-full flex items-center relative">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center w-full relative">
              {/* LEFT COLUMN: 5-Line Condensed Luxury Headline */}
              <div className="col-span-1 lg:col-span-5 flex flex-col justify-center text-left order-2 lg:order-1 z-20 space-y-5">
                <div className="inline-flex flex-wrap items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#9E7711] font-semibold">
                  <span>{activeTheme.badge}</span>
                  <span>·</span>
                  <span dir="rtl" className="font-sans text-sm font-bold text-[#111111]">
                    {business.name}
                  </span>
                </div>

                <h1
                  className="text-[2.6rem] sm:text-[3.8rem] lg:text-[67px] font-normal tracking-tight lg:leading-[78px] leading-[1.08] text-[#111111] uppercase max-w-3xl"
                  style={{ fontFamily: "Oswald, sans-serif", fontWeight: "normal" }}
                >
                  AHMAD
                  <br />
                  HASSAN
                  <br />
                  BARBER.
                  <br />
                  JADRA,
                  <br />
                  LEBANON.
                </h1>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <motion.a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    dir="rtl"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-b from-[#E7C660] to-[#C69C2B] hover:from-[#F2D578] hover:to-[#D4AF37] text-[#0A0A0A] border border-[#D4AF37]/60 font-bold text-sm shadow-[0_10px_28px_rgba(212,175,55,0.3)] transition-all whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{ctaText}</span>
                  </motion.a>

                  <a
                    href="#walkthrough"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FFFFFF]/90 hover:bg-[#FFFFFF] text-[#111111] border border-black/15 hover:border-[#D4AF37] text-xs font-semibold backdrop-blur-md transition-colors shadow-sm"
                  >
                    <span dir="rtl">دخول الجولة ثلاثية الأبعاد</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#9E7711]" aria-hidden="true" />
                  </a>
                </div>

                <p className="text-xs sm:text-sm text-[#111111]/75 font-medium">
                  <span className="font-mono text-[#9E7711] font-semibold">{business.handle}</span>
                  {" · "}
                  <span>Jadra, Mont-Liban</span>
                  {" · "}
                  <span className="tabular-nums">10:00 AM – 8:00 PM</span>
                </p>
              </div>

              {/* MIDDLE SPACER: Reveals Full-Bleed Interior Salon Centerpiece */}
              <div className="col-span-1 lg:col-span-3 h-[200px] sm:h-[260px] lg:h-full relative flex items-end justify-center order-1 lg:order-2" />

              {/* RIGHT COLUMN: 3 Frosted Brushed-Gold Grooming Cards */}
              <div className="col-span-1 lg:col-span-4 flex flex-col justify-center items-start lg:items-end text-left lg:text-right order-3 z-20 space-y-6">
                <h2
                  className="text-3xl lg:text-[32px] font-semibold tracking-tight text-[#111111] leading-[1.15]"
                  style={{ fontFamily: "Oswald, sans-serif" }}
                >
                  Precision Cuts.
                  <br />
                  <span className="text-[#9E7711]">Jadra Luxury.</span>
                </h2>

                <div className="flex flex-col gap-3.5 items-start lg:items-end">
                  {activeTheme.highlights.map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <motion.div
                        key={"salon-card-" + idx}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.4, delay: idx * 0.1 }}
                        className="flex items-center gap-4 bg-[#FFFFFF]/88 backdrop-blur-md border border-black/[0.08] hover:border-[#D4AF37]/65 hover:bg-[#FFFFFF]/95 rounded-[20px] p-[18px] transition-all duration-300 text-left shadow-[0_12px_32px_rgba(0,0,0,0.06)]"
                        style={{ width: "300px", maxWidth: "100%" }}
                      >
                        <div
                          className="w-11 h-11 rounded-full bg-[#FBF8EE] border border-[#D4AF37]/40 flex items-center justify-center shrink-0 shadow-[0_4px_12px_rgba(212,175,55,0.16)]"
                          style={{ color: "#9E7711" }}
                        >
                          <Icon className="w-[18px] h-[18px]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4
                            className="font-semibold text-[#111111] leading-tight"
                            style={{ fontSize: "16px" }}
                          >
                            {item.title}
                          </h4>
                          <p
                            className="text-[#111111]/65 mt-1"
                            style={{ fontSize: "13px", lineHeight: "18px" }}
                          >
                            {item.desc}
                          </p>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Minimalist Studio Signature */}
            <div className="absolute bottom-6 right-8 z-30 select-none text-[11px] font-mono tracking-widest text-[#9E7711]/80 font-semibold uppercase">
              {business.handle} · JADRA
            </div>
          </div>
        </section>

        {/* --- QUICK INQUIRY MODAL (If toggled internally) --- */}
        <AnimatePresence>
          {contactOpen && (
            <React.Fragment key="contact">
              <motion.div
                key="contact-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setContactOpen(false)}
                className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4"
              />
              <motion.div
                key="contact-modal"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="fixed z-50 max-w-md w-full bg-[#FFFFFF] border border-black/10 rounded-3xl p-6 sm:p-8 shadow-2xl text-[#111111] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
              >
                <div className="flex items-center justify-between mb-6 pb-3 border-b border-black/10">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-[#D4AF37]" />
                    <h3 className="text-lg font-bold">{business.brandEn || "Ahmad Hassan Barber"}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setContactOpen(false)}
                    className="p-1.5 rounded-full bg-black/5 hover:bg-black/10 text-[#111111]/60 hover:text-[#111111] cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-4 text-sm text-[#111111]/75">
                  <p>
                    Visit us in Jadra, Mont-Liban ({business.plusCode}) from 10:00 AM to 8:00 PM
                    (Closed Mondays) or message Ahmad directly on WhatsApp.
                  </p>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    dir="rtl"
                    onClick={() => setContactOpen(false)}
                    className="w-full flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-[#0A0A0A] font-bold text-sm shadow-md"
                    style={{ backgroundColor: activeTheme.color }}
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>{ctaText}</span>
                  </a>
                </div>
              </motion.div>
            </React.Fragment>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
