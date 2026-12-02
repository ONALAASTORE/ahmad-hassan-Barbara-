import React, { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpLeft, Clock, Feather, Scissors, SlidersHorizontal, Sparkles } from "lucide-react";
import {
  buildServiceWhatsAppUrl,
  getServicePriceDisplay,
  sanitizeImageSrc,
  ServiceCategory,
  ToolIconKey,
} from "../config/barberConfig";
import { useBarberConfig } from "../context/BarberConfigContext";
import { DepthReveal3D, FloatingTool3D, Tilt3DCard } from "./Motion3D";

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
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 border-t border-black/[0.08]"
    >
      {/* Section Header */}
      <DepthReveal3D yOffset={20} rotateXDeg={6}>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="space-y-2.5 max-w-2xl bg-[#FFFFFF]/88 backdrop-blur-md border border-black/[0.08] rounded-2xl px-6 py-5 shadow-[0_10px_32px_rgba(0,0,0,0.04)]">
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#111111] tracking-tight text-balance">
              01. قائمة الخدمات وتصفيف الشعر
            </h2>
            <p className="text-sm sm:text-base text-[#111111]/75 leading-relaxed">
              قصات شعر كلاسيكية، تدريج عصري دقيق، تحديد اللحية وحلاقة بالمنشفة الساخنة. يمكن تعديل
              الأسعار والخدمات مباشرة وتحديث رسائل التواصل تلقائياً.
            </p>
          </div>

          {/* Interactive Category Filter Control with Shared-Element Spring */}
          <div
            role="tablist"
            aria-label="تصفية الخدمات حسب الفئة"
            className="flex flex-wrap items-center gap-1 p-1 bg-[#FFFFFF]/92 backdrop-blur-md border border-black/[0.08] rounded-xl self-start lg:self-auto shadow-[0_6px_24px_rgba(0,0,0,0.04)]"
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
                  className={`relative px-3.5 py-2 text-xs rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                    isActive
                      ? "text-[#0A0A0A] font-bold"
                      : "text-[#111111]/70 hover:text-[#111111] font-medium"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeServiceFilter"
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

      {/* Featured Visual Signature Cards */}
      {featuredCards.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
          {featuredCards.map((item, index) => {
            const price = getServicePriceDisplay(item);
            return (
              <DepthReveal3D
                key={`${activeFilter}-${item.id}`}
                delay={(index % 3) * 0.08}
                yOffset={24}
                rotateXDeg={7}
                className="h-full"
              >
                <Tilt3DCard
                  maxTilt={7}
                  glowOpacity={0.18}
                  className="h-full bg-[#FFFFFF]/94 backdrop-blur-md border border-black/[0.08] hover:border-[#D4AF37]/60 rounded-2xl overflow-hidden flex flex-col justify-between shadow-[0_10px_32px_rgba(0,0,0,0.05)]"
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
                          className="w-full h-full object-cover object-top transition-transform duration-500 ease-out hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#FFFFFF]">
                          <Scissors className="w-8 h-8 text-[#D4AF37] mb-2" aria-hidden="true" />
                          <span className="text-xs text-[#111111]/60">{item.categoryLabel}</span>
                        </div>
                      )}
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent"
                      />
                    </div>

                    <div className="p-5 sm:p-6 space-y-2.5">
                      <div className="flex items-center gap-2 text-xs text-[#111111]/55">
                        <span className="text-[#9E7711] font-semibold">{item.categoryLabel}</span>
                      </div>

                      <h3 className="font-serif text-lg sm:text-xl font-bold text-[#111111] leading-snug text-balance">
                        {item.name}
                      </h3>

                      <p className="text-sm text-[#111111]/70 leading-relaxed">{item.description}</p>
                    </div>
                  </div>

                  <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-4 border-t border-black/[0.08] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-3">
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

                      {item.duration?.trim() && (
                        <>
                          <span aria-hidden="true" className="w-px h-3.5 bg-black/15 shrink-0" />
                          <span
                            aria-label={`المدة التقديرية: ${item.duration}`}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#111111]/75 tabular-nums whitespace-nowrap"
                          >
                            <Clock className="w-3.5 h-3.5 text-[#9E7711] shrink-0" aria-hidden="true" />
                            <span>{item.duration}</span>
                          </span>
                        </>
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
                </Tilt3DCard>
              </DepthReveal3D>
            );
          })}
        </div>
      )}

      {/* Clean Editorial Price List */}
      <DepthReveal3D yOffset={22} rotateXDeg={5} amount={0.08}>
        <div className="bg-[#FFFFFF]/94 backdrop-blur-md border border-black/[0.08] rounded-2xl divide-y divide-black/[0.08] shadow-[0_10px_32px_rgba(0,0,0,0.05)] overflow-hidden">
          {visibleItems.map((item, index) => {
            const price = getServicePriceDisplay(item);
            return (
              <motion.div
                key={`${activeFilter}-${item.id}`}
                layout={!prefersReducedMotion}
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, y: 12, rotateX: 3, transformPerspective: 900 }
                }
                whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{
                  type: "spring",
                  stiffness: 240,
                  damping: 26,
                  delay: prefersReducedMotion ? 0 : Math.min(index, 5) * 0.04,
                }}
                className="p-5 sm:px-7 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-black/[0.018] transition-colors"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <h3 className="text-base font-semibold text-[#111111] text-balance">
                      {item.name}
                    </h3>
                    <span aria-hidden="true" className="text-black/25">
                      ·
                    </span>
                    <span className="text-xs font-semibold text-[#9E7711]">{item.categoryLabel}</span>
                  </div>
                  <p className="text-sm text-[#111111]/65 leading-relaxed">{item.description}</p>
                </div>

                <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 sm:gap-5 shrink-0 pt-2 sm:pt-0">
                  <div className="flex flex-wrap items-center gap-3">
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

                    {item.duration?.trim() && (
                      <>
                        <span aria-hidden="true" className="w-px h-3.5 bg-black/15 shrink-0" />
                        <span
                          aria-label={`المدة التقديرية: ${item.duration}`}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#111111]/75 tabular-nums whitespace-nowrap"
                        >
                          <Clock className="w-3.5 h-3.5 text-[#9E7711] shrink-0" aria-hidden="true" />
                          <span>{item.duration}</span>
                        </span>
                      </>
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
        </div>
      </DepthReveal3D>

      {/* Barber Tools & Hygiene Standards Strip (Clippers, Shears, Straight Razor, Styling Tools) */}
      {tools.length > 0 && (
        <div className="mt-16 space-y-6">
          <DepthReveal3D yOffset={18} rotateXDeg={5}>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div className="bg-[#FFFFFF]/88 backdrop-blur-md border border-black/[0.08] rounded-2xl px-5 py-4 shadow-[0_8px_24px_rgba(0,0,0,0.04)]">
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#111111] text-balance">
                  أدوات الحلاقة والعناية الاحترافية
                </h3>
                <p className="text-xs sm:text-sm text-[#111111]/70 mt-1">
                  تجهيزات دقيقة ومعقمة تضمن نتائج مثالية في كل زيارة.
                </p>
              </div>
            </div>
          </DepthReveal3D>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {tools.map((tool, index) => (
              <DepthReveal3D
                key={tool.id}
                delay={index * 0.08}
                yOffset={24}
                rotateXDeg={8}
                className="h-full"
              >
                <Tilt3DCard
                  maxTilt={9}
                  glowOpacity={0.2}
                  className="h-full bg-[#FFFFFF]/94 backdrop-blur-md border border-black/[0.08] hover:border-[#D4AF37]/60 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-[0_10px_32px_rgba(0,0,0,0.05)]"
                >
                  <div className="space-y-3 preserve-3d">
                    <div className="flex items-center justify-between gap-2">
                      <FloatingTool3D phaseDelay={index * 0.65}>
                        <div className="w-11 h-11 rounded-xl bg-[#FFFFFF] border border-[#D4AF37]/30 shadow-[0_6px_16px_rgba(212,175,55,0.16)] flex items-center justify-center shrink-0">
                          {renderToolIcon(tool.iconKey)}
                        </div>
                      </FloatingTool3D>
                      <span dir="ltr" className="text-[11px] font-mono text-[#111111]/55">
                        {tool.subtitle}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-serif text-base font-bold text-[#111111] text-balance">
                        {tool.title}
                      </h4>
                      <p className="text-xs sm:text-sm text-[#111111]/65 leading-relaxed mt-1.5">
                        {tool.description}
                      </p>
                    </div>
                  </div>

                  <p className="pt-3 border-t border-black/[0.08] text-xs font-semibold text-[#9E7711]">
                    {tool.specLabel}
                  </p>
                </Tilt3DCard>
              </DepthReveal3D>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
