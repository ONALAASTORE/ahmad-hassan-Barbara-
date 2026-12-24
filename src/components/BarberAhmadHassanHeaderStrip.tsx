"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Scissors,
  Clock,
  MapPin,
  ArrowLeft,
  Menu,
  X,
  PhoneCall,
  MessageCircle,
  Sparkles,
  PauseCircle,
} from "lucide-react";
import { buildWhatsAppUrl, formatWorkingDaysSummary } from "../config/barberConfig";
import { useBarberConfig } from "../context/BarberConfigContext";
import { usePreferences } from "../context/PreferencesContext";
import PWAInstallButton from "./PWAInstallButton";
import SensoryToggleBar from "./SensoryToggleBar";

const DRAWER_SECTIONS = [
  { id: "walkthrough", label: "الجولة ثلاثية الأبعاد داخل الصالون", href: "#walkthrough" },
  { id: "services", label: "قائمة الخدمات والأسعار", href: "#services" },
  { id: "booking", label: "طلب موعد مباشر", href: "#booking" },
  { id: "faq", label: "الأسئلة الشائعة ونصائح العناية", href: "#faq" },
  { id: "gallery", label: "معرض أعمال الصالون", href: "#gallery" },
  { id: "reviews", label: "آراء وتقييمات العملاء", href: "#reviews" },
  { id: "location", label: "الموقع وأوقات العمل", href: "#location" },
];

export default function BarberAhmadHassanHeaderStrip({ className }: { className?: string }) {
  const { config } = useBarberConfig();
  const { business, workingDays } = config;
  const {
    motionEnabled,
    toggleMotion,
    playClick,
    triggerHaptic,
  } = usePreferences();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeTab, setActiveTab] = useState("walkthrough");
  const [showNotification, setShowNotification] = useState<string | null>(null);
  const notificationTimerRef = useRef<number | null>(null);

  const whatsappHref = buildWhatsAppUrl(business);
  const ctaText = business.ctaLabel?.trim() || "تواصل معنا";
  const scheduleSummary = formatWorkingDaysSummary(workingDays);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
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
    }, 2600);
  };

  const handleToggleMotion = () => {
    triggerHaptic(8);
    const nextLabel = motionEnabled
      ? "تم تفعيل الوضع الهادئ (حركة مخففة)"
      : "تم تفعيل الحركة ثلاثية الأبعاد الكاملة";
    toggleMotion();
    triggerNotification(nextLabel);
  };

  const scrollToSection = (href: string, id: string, label: string) => {
    playClick();
    triggerHaptic(8);
    setActiveTab(id);
    setMobileMenuOpen(false);
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: motionEnabled ? "smooth" : "auto" });
    }
    triggerNotification(label);
  };

  return (
    <div id="top" dir="rtl" className={"relative z-40 " + (className || "")}>
      {/* إشعار تنقّل وتفضيلات أنيق */}
      <AnimatePresence>
        {showNotification && (
          <motion.div
            key="notification"
            role="status"
            initial={{ opacity: 0, y: -32, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[#FFFFFF]/95 backdrop-blur-xl border border-[#D4AF37]/45 px-5 py-2.5 rounded-2xl shadow-[0_14px_34px_rgba(0,0,0,0.12)] flex items-center gap-2.5 whitespace-nowrap"
          >
            <div className="w-2 h-2 rounded-full shrink-0 bg-[#D4AF37]" />
            <span className="text-xs sm:text-sm font-semibold text-[#111111]">
              {showNotification}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- شريط التنقل العلوي الثابت والمختصر --- */}
      <header
        className={
          "fixed top-0 left-0 w-full z-40 h-[4.5rem] flex items-center transition-all duration-300 " +
          (isScrolled
            ? "bg-[#FFFFFF]/92 backdrop-blur-xl border-b border-black/[0.08] shadow-[0_10px_30px_rgba(0,0,0,0.05)]"
            : "bg-[#FFFFFF]/72 backdrop-blur-md border-b border-black/[0.05]")
        }
      >
        <div className="max-w-[1680px] min-[2560px]:max-w-[2160px] min-[3840px]:max-w-[2800px] w-full mx-auto px-3 sm:px-8 lg:px-10 flex items-center justify-between gap-2 sm:gap-3">
          {/* شعار الصالون */}
          <a
            href="#walkthrough"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection("#walkthrough", "walkthrough", "الجولة ثلاثية الأبعاد");
            }}
            className="flex items-center gap-2 px-2.5 sm:px-3.5 py-2 bg-[#FFFFFF]/90 border border-black/[0.08] rounded-xl transition-all hover:bg-[#FFFFFF] hover:border-[#D4AF37]/55 text-[#111111] shadow-[0_4px_14px_rgba(0,0,0,0.04)] min-w-0"
          >
            <div className="flex items-center justify-center text-[#9E7711] shrink-0">
              <Scissors className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" aria-hidden="true" />
            </div>
            <span className="font-bold tracking-tight text-[#111111] text-xs sm:text-[15px] truncate">
              {business.name}
            </span>
            <span dir="ltr" className="hidden md:inline text-xs font-mono text-[#9E7711] shrink-0">
              {business.handle}
            </span>
          </a>

          {/* شريط المؤثرات الصوتية والاهتزاز اللمسي والقائمة والتواصل */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <PWAInstallButton variant="navbar" />

            <SensoryToggleBar
              variant="header"
              onFeedback={triggerNotification}
            />

            {/* زر القائمة الجانبية */}
            <button
              type="button"
              onClick={() => {
                playClick();
                triggerHaptic(8);
                setMobileMenuOpen((prev) => !prev);
              }}
              className="p-2.5 rounded-xl bg-[#FFFFFF]/90 border border-black/[0.08] text-[#111111] hover:border-[#D4AF37]/60 hover:bg-[#FFFFFF] transition-colors cursor-pointer shadow-sm min-h-[40px] min-w-[40px] flex items-center justify-center"
              aria-label="القائمة الرئيسية"
            >
              <Menu className="w-[18px] h-[18px]" />
            </button>

            {/* زر تواصل معنا عبر واتساب */}
            <motion.a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                playClick();
                triggerHaptic(10);
              }}
              whileHover={motionEnabled ? { scale: 1.02 } : undefined}
              whileTap={motionEnabled ? { scale: 0.98 } : undefined}
              className="flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl bg-gradient-to-b from-[#E7C660] to-[#C69C2B] hover:from-[#F2D578] hover:to-[#D4AF37] text-[#0A0A0A] border border-[#D4AF37]/60 font-bold text-xs sm:text-sm transition-all shadow-[0_8px_22px_rgba(212,175,55,0.28)] cursor-pointer whitespace-nowrap min-h-[40px]"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{ctaText}</span>
            </motion.a>
          </div>
        </div>
      </header>

      {/* --- القائمة الجانبية المنزلقة --- */}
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
              transition={
                motionEnabled
                  ? { type: "spring" as const, damping: 26, stiffness: 220 }
                  : { duration: 0.12 }
              }
              className="fixed top-0 right-0 w-80 max-w-[90vw] h-full bg-[#FFFFFF] border-l border-black/10 z-50 p-6 flex flex-col justify-between shadow-2xl text-[#111111] overflow-y-auto"
            >
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-b from-[#E7C660] to-[#C69C2B] flex items-center justify-center shadow-sm">
                      <Scissors className="w-4 h-4 text-[#0A0A0A]" aria-hidden="true" />
                    </div>
                    <span className="text-base font-bold tracking-tight text-[#111111]">
                      {business.name}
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

                <div className="flex flex-col gap-1.5">
                  {DRAWER_SECTIONS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => scrollToSection(tab.href, tab.id, tab.label)}
                      className={
                        "text-right text-sm font-semibold py-2.5 px-3 rounded-xl transition-colors cursor-pointer " +
                        (activeTab === tab.id
                          ? "bg-[#D4AF37]/15 text-[#9E7711]"
                          : "text-[#111111]/75 hover:text-[#111111] hover:bg-black/[0.04]")
                      }
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* إعدادات التجربة التفاعلية (الصوت، الاهتزاز، والحركة) */}
                <div className="mt-6 pt-5 border-t border-black/[0.08] space-y-2.5">
                  <p className="text-[11px] font-bold text-[#9E7711] px-1">
                    تفضيلات التجربة التفاعلية
                  </p>
                  <SensoryToggleBar
                    variant="drawer"
                    onFeedback={triggerNotification}
                  />
                  <button
                    type="button"
                    onClick={handleToggleMotion}
                    aria-pressed={motionEnabled}
                    className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                      motionEnabled
                        ? "bg-[#FBF6E6] border-[#D4AF37]/55 text-[#8A650B]"
                        : "bg-[#FFFFFF] border-black/10 text-[#111111]/70"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      {motionEnabled ? (
                        <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <PauseCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      )}
                      <span>{motionEnabled ? "الحركة ثلاثية الأبعاد مفعّلة" : "وضع الحركة الهادئة"}</span>
                    </span>
                    <span className="text-[11px] opacity-75">
                      {motionEnabled ? "تخفيف" : "تفعيل"}
                    </span>
                  </button>
                </div>

                <div className="mt-4">
                  <PWAInstallButton
                    variant="drawer"
                    onInstalled={() => setMobileMenuOpen(false)}
                  />
                </div>
              </div>

              <div className="border-t border-black/10 pt-5 mt-6 flex flex-col gap-4">
                <div className="space-y-2.5 text-xs text-[#111111]/70">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-[#F9F7F1] flex items-center justify-center border border-[#D4AF37]/30 shrink-0">
                      <PhoneCall className="w-4 h-4 text-[#9E7711]" />
                    </div>
                    <div>
                      <p className="text-[11px] text-[#111111]/55 font-medium">
                        الهاتف والواتساب
                      </p>
                      <p
                        dir="ltr"
                        className="text-sm font-semibold text-[#111111] font-mono tabular-nums text-right"
                      >
                        {business.phoneDisplay}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 ps-1">
                    <Clock className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                    <span>
                      {business.hours} · {scheduleSummary}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 ps-1">
                    <MapPin className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                    <span>{business.addressFull}</span>
                  </div>
                </div>

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    playClick();
                    triggerHaptic(10);
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-[#0A0A0A] font-bold text-sm hover:opacity-95 transition-all shadow-md bg-[#D4AF37]"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{ctaText}</span>
                  <ArrowLeft className="w-4 h-4" />
                </a>
              </div>
            </motion.div>
          </React.Fragment>
        )}
      </AnimatePresence>
    </div>
  );
}
