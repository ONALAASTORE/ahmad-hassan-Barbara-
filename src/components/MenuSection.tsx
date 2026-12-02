import React, { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpLeft, Feather, Scissors, SlidersHorizontal, Sparkles } from "lucide-react";
import {
  buildServiceWhatsAppUrl,
  getServicePriceDisplay,
  sanitizeImageSrc,
  ServiceCategory,
  ToolIconKey,
} from "../config/barberConfig";
import { useBarberConfig } from "../context/BarberConfigContext";

type FilterOption = "all" | ServiceCategory;

const FILTER_TABS: { id: FilterOption; label: string }[] = [
  { id: "all", label: "جميع الخدمات" },
  { id: "classic", label: "قصات كلاسيكية" },
  { id: "fades", label: "تدريج وتصفيف" },
  { id: "beard", label: "العناية باللحية" },
  { id: "shaves", label: "المنشفة الساخنة" },
];

function renderToolIcon(iconKey: ToolIconKey) {
  switch (iconKey) {
    case "clippers":
      return <SlidersHorizontal className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />;
    case "shears":
      return <Scissors className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />;
    case "razor":
      return <Feather className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />;
    case "styling":
      return <Sparkles className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />;
  }
}

export default function MenuSection() {
  const [activeFilter, setActiveFilter] = useState<FilterOption>("all");
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const { config } = useBarberConfig();
  const { business, services, tools } = config;
  const prefersReducedMotion = useReducedMotion();

  const easeOutCurve = [0.22, 1, 0.36, 1] as const;

  const visibleItems =
    activeFilter === "all"
      ? services
      : services.filter((item) => item.category === activeFilter);

  const featuredCards = services.filter(
    (item) =>
      item.featuredImage &&
      (activeFilter === "all" || item.category === activeFilter)
  );

  return (
    <section
      id="services"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20 border-t border-black/10"
    >
      {/* Section Header */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.5, ease: easeOutCurve }}
        className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10"
      >
        <div className="space-y-2 max-w-2xl">
          <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#111111] tracking-tight">
            01. قائمة الخدمات وتصفيف الشعر
          </h2>
          <p className="text-sm sm:text-base text-[#111111]/70 leading-relaxed">
            قصات شعر كلاسيكية، تدريج عصري دقيق، تحديد اللحية وحلاقة بالمنشفة الساخنة. يمكن تعديل
            الأسعار والخدمات مباشرة وتحديث رسائل التواصل تلقائياً.
          </p>
        </div>

        {/* Interactive Category Filter Control */}
        <div
          role="tablist"
          aria-label="تصفية الخدمات حسب الفئة"
          className="flex flex-wrap items-center gap-1.5 p-1 bg-[#FFFFFF] border border-black/10 rounded-lg self-start lg:self-auto shadow-sm"
        >
          {FILTER_TABS.map((tab) => {
            const isActive = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveFilter(tab.id)}
                className={`px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                  isActive
                    ? "bg-[#D4AF37] text-[#0A0A0A] font-bold"
                    : "text-[#111111]/70 hover:text-[#111111] hover:bg-black/5"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* Featured Visual Signature Cards */}
      {featuredCards.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {featuredCards.map((item, index) => {
            const price = getServicePriceDisplay(item);
            return (
              <motion.article
                key={`${activeFilter}-${item.id}`}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: 0.48,
                  delay: prefersReducedMotion ? 0 : (index % 3) * 0.08,
                  ease: easeOutCurve,
                }}
                className="bg-[#FFFFFF] border border-black/10 rounded-xl overflow-hidden flex flex-col justify-between shadow-sm transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#D4AF37]/60"
              >
                <div>
                  <div className="aspect-[4/5] bg-[#FFFFFF] overflow-hidden relative">
                    {!failedImages[item.id] && item.featuredImage ? (
                      <img
                        src={sanitizeImageSrc(item.featuredImage)}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="w-full h-full object-cover object-top transition-transform duration-300 hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#FFFFFF]">
                        <Scissors className="w-8 h-8 text-[#D4AF37] mb-2" aria-hidden="true" />
                        <span className="text-xs text-[#111111]/60">{item.categoryLabel}</span>
                      </div>
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"
                    />
                  </div>

                  <div className="p-5 sm:p-6 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs text-[#111111]/55">
                      <span className="text-[#9E7711] font-semibold">{item.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{item.duration}</span>
                    </div>

                    <h3 className="font-serif text-lg sm:text-xl font-bold text-[#111111] leading-snug">
                      {item.name}
                    </h3>

                    <p className="text-sm text-[#111111]/70 leading-relaxed">{item.description}</p>
                  </div>
                </div>

                <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-3 border-t border-black/10 flex items-center justify-between gap-4">
                  <div className={price.isConsultation ? "" : "font-mono tabular-nums"}>
                    <span
                      dir={price.isConsultation ? "rtl" : "ltr"}
                      className="text-base font-bold text-[#9E7711] inline-block"
                    >
                      {price.primary}
                    </span>
                    {price.secondary && (
                      <span className="text-xs text-[#111111]/55 block font-sans">
                        {price.secondary}
                      </span>
                    )}
                  </div>

                  <a
                    href={buildServiceWhatsAppUrl(business, item)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#FFFFFF] hover:bg-[#D4AF37] text-[#111111] hover:text-[#0A0A0A] border border-black/15 hover:border-[#D4AF37] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
                  >
                    <span>{business.ctaLabel?.trim() || "تواصل معنا"}</span>
                    <ArrowUpLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {/* Clean Editorial Price List */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.5, ease: easeOutCurve }}
        className="bg-[#FFFFFF] border border-black/10 rounded-xl divide-y divide-black/10 shadow-sm"
      >
        {visibleItems.map((item, index) => {
          const price = getServicePriceDisplay(item);
          return (
            <motion.div
              key={`${activeFilter}-${item.id}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{
                duration: 0.4,
                delay: prefersReducedMotion ? 0 : Math.min(index, 5) * 0.045,
                ease: easeOutCurve,
              }}
              className="p-5 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-black/[0.02] transition-colors"
            >
              <div className="space-y-1 max-w-2xl">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <h3 className="text-base font-semibold text-[#111111]">{item.name}</h3>
                  <span aria-hidden="true" className="text-black/25">
                    ·
                  </span>
                  <span className="text-xs font-semibold text-[#9E7711]">{item.categoryLabel}</span>
                  <span aria-hidden="true" className="text-black/25">
                    ·
                  </span>
                  <span className="text-xs tabular-nums text-[#111111]/55">{item.duration}</span>
                </div>
                <p className="text-sm text-[#111111]/65 leading-relaxed">{item.description}</p>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-5 shrink-0 pt-2 sm:pt-0">
                <div className="sm:text-end tabular-nums">
                  <span
                    dir={price.isConsultation ? "rtl" : "ltr"}
                    className={`${
                      price.isConsultation ? "font-sans text-sm" : "font-mono text-base"
                    } font-bold text-[#9E7711] inline-block`}
                  >
                    {price.primary}
                  </span>
                  {price.secondary && (
                    <span className="text-xs text-[#111111]/55 block">{price.secondary}</span>
                  )}
                </div>

                <a
                  href={buildServiceWhatsAppUrl(business, item)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#111111] hover:text-[#0A0A0A] bg-[#FFFFFF] hover:bg-[#D4AF37] border border-black/15 hover:border-[#D4AF37] rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
                >
                  <span>{business.ctaLabel?.trim() || "تواصل معنا"}</span>
                  <ArrowUpLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Barber Tools & Hygiene Standards Strip (Clippers, Shears, Straight Razor, Styling Tools) */}
      {tools.length > 0 && (
        <div className="mt-12 space-y-5">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: easeOutCurve }}
            className="flex flex-col sm:flex-row sm:items-end justify-between gap-2"
          >
            <div>
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#111111]">
                أدوات الحلاقة والعناية الاحترافية
              </h3>
              <p className="text-xs sm:text-sm text-[#111111]/65 mt-1">
                تجهيزات دقيقة ومعقمة تضمن نتائج مثالية في كل زيارة.
              </p>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {tools.map((tool, index) => (
              <motion.div
                key={tool.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.45,
                  delay: prefersReducedMotion ? 0 : index * 0.07,
                  ease: easeOutCurve,
                }}
                className="bg-[#FFFFFF] border border-black/10 hover:border-[#D4AF37]/60 rounded-xl p-5 flex flex-col justify-between gap-4 shadow-[0_10px_28px_rgba(0,0,0,0.06)] hover:-translate-y-1 transition-all duration-200"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded-lg bg-[#FFFFFF] border border-black/10 flex items-center justify-center shrink-0">
                      {renderToolIcon(tool.iconKey)}
                    </div>
                    <span dir="ltr" className="text-[11px] font-mono text-[#111111]/55">
                      {tool.subtitle}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-serif text-base font-bold text-[#111111]">
                      {tool.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-[#111111]/65 leading-relaxed mt-1.5">
                      {tool.description}
                    </p>
                  </div>
                </div>

                <p className="pt-3 border-t border-black/10 text-xs font-semibold text-[#9E7711]">
                  {tool.specLabel}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
