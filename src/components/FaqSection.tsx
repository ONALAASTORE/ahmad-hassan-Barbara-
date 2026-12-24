import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, HelpCircle, MessageCircle } from "lucide-react";
import {
  buildWhatsAppUrl,
  DEFAULT_FAQS,
  FaqCategoryId,
  formatWorkingDaysSummary,
} from "../config/barberConfig";
import { useBarberConfig } from "../context/BarberConfigContext";
import { usePreferences } from "../context/PreferencesContext";
import { DepthReveal3D, Tilt3DCard } from "./Motion3D";

type FaqCategory = "all" | FaqCategoryId;

const FAQ_TABS: { id: FaqCategory; label: string }[] = [
  { id: "all", label: "جميع الأسئلة" },
  { id: "booking", label: "المواعيد والتواصل" },
  { id: "grooming", label: "نصائح العناية" },
  { id: "policies", label: "سياسات الصالون" },
];

export default function FaqSection() {
  const { config } = useBarberConfig();
  const { business, faqs, workingDays } = config;
  const { prefersCalmMotion, playClick, triggerHaptic } = usePreferences();

  const [activeCategory, setActiveCategory] = useState<FaqCategory>("all");

  const resolvedFaqs = useMemo(() => {
    const source = Array.isArray(faqs) && faqs.length > 0 ? faqs : DEFAULT_FAQS;
    const scheduleSummary = formatWorkingDaysSummary(workingDays);
    const ctaText = business.ctaLabel?.trim() || "تواصل معنا";

    return source.map((item) => ({
      ...item,
      answer: item.answer
        .replace(/\{cta\}/g, ctaText)
        .replace(/\{phone\}/g, business.phoneDisplay)
        .replace(/\{hours\}/g, business.hours)
        .replace(/\{address\}/g, business.addressFull)
        .replace(/\{plusCode\}/g, business.plusCode)
        .replace(/\{schedule\}/g, scheduleSummary),
    }));
  }, [faqs, workingDays, business]);

  const [openId, setOpenId] = useState<string | null>(
    () => (resolvedFaqs[0] ? resolvedFaqs[0].id : null)
  );

  const visibleItems =
    activeCategory === "all"
      ? resolvedFaqs
      : resolvedFaqs.filter((item) => item.category === activeCategory);

  const handleCategoryChange = (cat: FaqCategory) => {
    playClick();
    triggerHaptic(6);
    setActiveCategory(cat);
    const firstMatch =
      cat === "all"
        ? resolvedFaqs[0]
        : resolvedFaqs.find((item) => item.category === cat);
    setOpenId(firstMatch ? firstMatch.id : null);
  };

  const toggleItem = (id: string) => {
    playClick();
    triggerHaptic(6);
    setOpenId((prev) => (prev === id ? null : id));
  };

  const openDaysList = (workingDays || []).filter((d) => d.isOpen);
  const closedDaysList = (workingDays || []).filter((d) => !d.isOpen);

  return (
    <section
      id="faq"
      className="ultra-8k-container py-16 md:py-24 border-t border-black/[0.08]"
    >
      {/* Section Header + Category Tabs */}
      <DepthReveal3D yOffset={20} rotateXDeg={6}>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="space-y-2.5 max-w-2xl bg-[#FFFFFF]/88 backdrop-blur-md border border-black/[0.08] rounded-2xl px-6 py-5 shadow-[0_10px_32px_rgba(0,0,0,0.04)]">
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#111111] tracking-tight text-balance">
              02. الأسئلة الشائعة ونصائح العناية
            </h2>
            <p className="text-sm sm:text-base text-[#111111]/75 leading-relaxed">
              كل ما تحتاج معرفته عن المواعيد، نصائح الحلاقة والعناية بالشعر واللحية، وسياسات
              التعقيم والعمل في {business.name}.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="تصفية الأسئلة الشائعة"
            className="flex flex-wrap items-center gap-1 p-1 bg-[#FFFFFF]/92 backdrop-blur-md border border-black/[0.08] rounded-xl self-start lg:self-auto shadow-[0_6px_24px_rgba(0,0,0,0.04)]"
          >
            {FAQ_TABS.map((tab) => {
              const isActive = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleCategoryChange(tab.id)}
                  className={`relative px-3.5 py-2 text-xs rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                    isActive
                      ? "text-[#0A0A0A] font-bold"
                      : "text-[#111111]/70 hover:text-[#111111] font-medium"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeFaqCategory"
                      transition={{ type: "spring", stiffness: 360, damping: 32 }}
                      className="absolute inset-0 bg-[#D4AF37] rounded-lg shadow-[0_2px_10px_rgba(212,175,55,0.28)]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </DepthReveal3D>

      {/* Accordion List + Side Support Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <DepthReveal3D yOffset={22} rotateXDeg={5} className="lg:col-span-8">
          <div className="bg-[#FFFFFF]/94 backdrop-blur-md border border-black/[0.08] rounded-2xl divide-y divide-black/[0.08] shadow-[0_12px_36px_rgba(0,0,0,0.05)] overflow-hidden">
            {visibleItems.map((item) => {
              const isOpen = openId === item.id;
              const panelId = `faq-panel-${item.id}`;
              const buttonId = `faq-button-${item.id}`;

              return (
                <div
                  key={item.id}
                  className={`transition-colors ${
                    isOpen ? "bg-[#FBF9F2]/75" : "hover:bg-black/[0.015]"
                  }`}
                >
                  <h3>
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleItem(item.id)}
                      className="w-full px-5 sm:px-7 py-5 flex items-center justify-between gap-4 text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D4AF37]"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <span className="inline-block text-[11px] font-semibold text-[#9E7711]">
                          {item.categoryLabel}
                        </span>
                        <p className="font-serif text-base sm:text-lg font-bold text-[#111111] leading-snug text-balance">
                          {item.question}
                        </p>
                      </div>

                      <span
                        aria-hidden="true"
                        className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 transition-all duration-300 ${
                          isOpen
                            ? "bg-[#D4AF37] border-[#D4AF37] text-[#0A0A0A] rotate-180 shadow-[0_4px_14px_rgba(212,175,55,0.28)]"
                            : "bg-[#FFFFFF] border-black/15 text-[#111111]/70"
                        }`}
                      >
                        <ChevronDown className="w-4 h-4" />
                      </span>
                    </button>
                  </h3>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        role="region"
                        aria-labelledby={buttonId}
                        initial={
                          prefersCalmMotion ? { opacity: 1 } : { height: 0, opacity: 0 }
                        }
                        animate={
                          prefersCalmMotion ? { opacity: 1 } : { height: "auto", opacity: 1 }
                        }
                        exit={
                          prefersCalmMotion ? { opacity: 0 } : { height: 0, opacity: 0 }
                        }
                        transition={{
                          height: { type: "spring", stiffness: 320, damping: 32 },
                          opacity: { duration: 0.2 },
                        }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 sm:px-7 pb-5 pt-0.5 text-sm sm:text-base text-[#111111]/75 leading-relaxed">
                          {item.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </DepthReveal3D>

        {/* Quick WhatsApp Assistance Card */}
        <DepthReveal3D delay={0.1} yOffset={24} rotateXDeg={6} className="lg:col-span-4">
          <Tilt3DCard
            maxTilt={5.5}
            glowOpacity={0.16}
            className="bg-[#FFFFFF]/94 backdrop-blur-md border border-[#D4AF37]/35 rounded-2xl p-6 sm:p-7 space-y-5 shadow-[0_12px_36px_rgba(0,0,0,0.05)]"
          >
            <div className="w-12 h-12 rounded-xl bg-[#FBF8EE] border border-[#D4AF37]/40 flex items-center justify-center shadow-[0_6px_18px_rgba(212,175,55,0.16)]">
              <HelpCircle className="w-6 h-6 text-[#9E7711]" aria-hidden="true" />
            </div>

            <div className="space-y-2">
              <h3 className="font-serif text-xl font-bold text-[#111111] text-balance">
                هل لديك استفسار آخر؟
              </h3>
              <p className="text-sm text-[#111111]/70 leading-relaxed">
                سواء كنت ترغب باستشارة حول القصة المناسبة لشعرك أو تحديد موعد، يسعدنا تواصلك
                مباشرة مع {business.name}.
              </p>
            </div>

            <div className="pt-3 border-t border-black/[0.08] space-y-2 text-xs text-[#111111]/65">
              <p className="flex items-center justify-between gap-2">
                <span>أيام العمل</span>
                <span className="font-semibold text-[#111111]">
                  {openDaysList.length} أيام أسبوعياً
                </span>
              </p>
              <p className="flex items-center justify-between gap-2">
                <span>العطلة الأسبوعية</span>
                <span className="font-semibold text-[#9E7711]">
                  {closedDaysList.length > 0
                    ? closedDaysList.map((d) => d.labelAr).join("، ")
                    : "مفتوح يومياً"}
                </span>
              </p>
              <p className="flex items-center justify-between gap-2">
                <span>العملة المعتمدة</span>
                <span className="font-semibold text-[#111111]">
                  الليرة اللبنانية (L.L.)
                </span>
              </p>
            </div>

            <a
              href={buildWhatsAppUrl(business)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => playClick()}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-[#D4AF37] hover:bg-[#E6C575] text-[#0A0A0A] font-bold text-xs sm:text-sm rounded-xl transition-colors shadow-[0_8px_24px_rgba(212,175,55,0.25)] min-h-[46px] whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{business.ctaLabel?.trim() || "تواصل معنا"}</span>
            </a>
          </Tilt3DCard>
        </DepthReveal3D>
      </div>
    </section>
  );
}
