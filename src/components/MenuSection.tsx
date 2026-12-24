import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpLeft,
  Check,
  Clock,
  Layers,
  MessageCircle,
  Plus,
  Scissors,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  buildBundleWhatsAppUrl,
  buildServiceWhatsAppUrl,
  ComboPackageItem,
  getServicePriceDisplay,
  MenuItem,
  parseLbpNumber,
  sanitizeImageSrc,
  ServiceCategory,
} from "../config/barberConfig";
import { useBarberConfig } from "../context/BarberConfigContext";
import { usePreferences } from "../context/PreferencesContext";
import BarberTool3DRender from "./BarberTool3DRender";
import { DepthReveal3D, FloatingTool3D, Tilt3DCard } from "./Motion3D";

type FilterOption = "all" | ServiceCategory;

const FILTER_TABS: { id: FilterOption; label: string }[] = [
  { id: "all", label: "جميع الخدمات" },
  { id: "classic", label: "قصات كلاسيكية" },
  { id: "fades", label: "تدريج وتصفيف" },
  { id: "beard", label: "العناية باللحية" },
  { id: "shaves", label: "المنشفة الساخنة" },
];

export default function MenuSection() {
  const [activeFilter, setActiveFilter] = useState<FilterOption>("all");
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [selectedComboIds, setSelectedComboIds] = useState<string[]>([]);
  const [bundleNote, setBundleNote] = useState("");
  const { config } = useBarberConfig();
  const { business, services, combos = [], tools } = config;
  const { prefersCalmMotion: prefersReducedMotion, playClick, triggerHaptic } = usePreferences();

  const visibleItems =
    activeFilter === "all"
      ? services
      : services.filter((item) => item.category === activeFilter);

  const featuredCards = services.filter(
    (item) =>
      item.featuredImage &&
      (activeFilter === "all" || item.category === activeFilter)
  );

  const toggleService = (id: string) => {
    playClick();
    triggerHaptic(6);
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleCombo = (id: string) => {
    playClick();
    triggerHaptic(8);
    setSelectedComboIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const clearBundle = () => {
    playClick();
    setSelectedServiceIds([]);
    setSelectedComboIds([]);
    setBundleNote("");
  };

  const bundleSummary = useMemo(() => {
    const pickedCombos: ComboPackageItem[] = combos.filter((c) =>
      selectedComboIds.includes(c.id)
    );
    const pickedServices: MenuItem[] = services.filter((s) =>
      selectedServiceIds.includes(s.id)
    );

    const labels: { name: string; price: string }[] = [];
    let totalLbp = 0;
    let hasPlus = false;

    for (const c of pickedCombos) {
      totalLbp += parseLbpNumber(c.comboPriceLbp);
      if (c.comboPriceLbp.includes("+")) hasPlus = true;
      labels.push({ name: c.name, price: c.comboPriceLbp });
    }

    for (const s of pickedServices) {
      const priceInfo = getServicePriceDisplay(s);
      if (priceInfo.isConsultation) {
        hasPlus = true;
        labels.push({ name: s.name, price: priceInfo.primary });
      } else {
        totalLbp += parseLbpNumber(s.priceLbp);
        if (s.priceLbp.includes("+")) hasPlus = true;
        labels.push({ name: s.name, price: priceInfo.primary });
      }
    }

    return {
      count: labels.length,
      labels,
      totalLbp,
      hasPlus,
      whatsappUrl:
        labels.length > 0
          ? buildBundleWhatsAppUrl(business, labels, totalLbp, hasPlus, bundleNote)
          : "",
    };
  }, [business, bundleNote, combos, selectedComboIds, selectedServiceIds, services]);

  return (
    <section
      id="services"
      className="ultra-8k-container py-16 md:py-24 border-t border-black/[0.08]"
    >
      {/* Section Header */}
      <DepthReveal3D yOffset={20} rotateXDeg={6}>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="space-y-2.5 max-w-2xl bg-[#FFFFFF]/88 backdrop-blur-md border border-black/[0.08] rounded-2xl px-6 py-5 shadow-[0_10px_32px_rgba(0,0,0,0.04)]">
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#111111] tracking-tight text-balance">
              01. قائمة الخدمات وتصفيف الشعر
            </h2>
            <p className="text-sm sm:text-base text-[#111111]/75 leading-relaxed">
              قصات شعر كلاسيكية، تدريج عصري دقيق، تحديد اللحية، وباقات توفير مخفّضة بالليرة
              اللبنانية (L.L.). اختر خدمة أو اجمع باقتك المخصصة لإرسال التسعيرة مباشرة عبر واتساب.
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
                  onClick={() => {
                    playClick();
                    triggerHaptic(6);
                    setActiveFilter(tab.id);
                  }}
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
                          decoding="async"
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

      {/* Discounted Haircut, Beard & Hot Towel Combo Packages (L.L.) */}
      {combos.length > 0 && (
        <div className="mb-14 space-y-5">
          <DepthReveal3D yOffset={16} rotateXDeg={5}>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="bg-[#FFFFFF]/88 backdrop-blur-md border border-[#D4AF37]/35 rounded-2xl px-5 py-4 shadow-[0_8px_24px_rgba(0,0,0,0.04)]">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9E7711] mb-1">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>باقات العناية والتوفير</span>
                </div>
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#111111]">
                  باقات قصة الشعر واللحية والمنشفة الساخنة
                </h3>
                <p className="text-xs sm:text-sm text-[#111111]/65 mt-1">
                  أسعار مخفّضة بالليرة اللبنانية فقط — أضف أي باقة إلى حاسبة التسعيرة أو تواصل مباشرة.
                </p>
              </div>
            </div>
          </DepthReveal3D>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {combos.map((combo, idx) => {
              const isSelected = selectedComboIds.includes(combo.id);
              const regularNum = parseLbpNumber(combo.regularPriceLbp);
              const comboNum = parseLbpNumber(combo.comboPriceLbp);
              const saving = regularNum > comboNum ? regularNum - comboNum : 0;

              return (
                <DepthReveal3D
                  key={combo.id}
                  delay={idx * 0.07}
                  yOffset={20}
                  rotateXDeg={6}
                  className="h-full"
                >
                  <div
                    className={`h-full rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5 transition-all border backdrop-blur-md shadow-[0_10px_32px_rgba(0,0,0,0.05)] ${
                      isSelected
                        ? "bg-[#FBF6E6]/96 border-[#D4AF37] ring-2 ring-[#D4AF37]/30"
                        : combo.featured
                        ? "bg-[#FFFFFF]/96 border-[#D4AF37]/65"
                        : "bg-[#FFFFFF]/94 border-black/[0.08] hover:border-[#D4AF37]/50"
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-2">
                        <span className="inline-block px-2.5 py-1 rounded-md bg-[#FBF6E6] border border-[#D4AF37]/40 text-[11px] font-bold text-[#8A650B]">
                          {combo.badge}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs text-[#111111]/70 tabular-nums">
                          <Clock className="w-3.5 h-3.5 text-[#9E7711]" aria-hidden="true" />
                          <span>{combo.duration}</span>
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <h4 className="font-serif text-lg sm:text-xl font-bold text-[#111111]">
                          {combo.name}
                        </h4>
                        <p className="text-xs sm:text-sm text-[#111111]/68 leading-relaxed">
                          {combo.description}
                        </p>
                      </div>

                      <ul className="space-y-2 pt-2 border-t border-black/[0.07]">
                        {combo.includedItems.map((line, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2 text-xs sm:text-sm text-[#111111]/82"
                          >
                            <Check
                              className="w-4 h-4 text-[#9E7711] shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-3 pt-4 border-t border-black/[0.08]">
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="font-mono tabular-nums">
                          <span
                            dir="ltr"
                            className="text-lg font-bold text-[#9E7711] inline-block"
                          >
                            {combo.comboPriceLbp}
                          </span>
                          {saving > 0 && combo.regularPriceLbp && (
                            <span
                              dir="ltr"
                              className="text-xs text-[#111111]/45 line-through block"
                            >
                              {combo.regularPriceLbp}
                            </span>
                          )}
                        </div>
                        {saving > 0 && (
                          <span
                            dir="ltr"
                            className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded-md font-mono"
                          >
                            -{saving.toLocaleString("en-US")} L.L.
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => toggleCombo(combo.id)}
                          aria-pressed={isSelected}
                          className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer min-h-[42px] ${
                            isSelected
                              ? "bg-[#111111] border-[#111111] text-[#D4AF37]"
                              : "bg-[#FBF6E6] hover:bg-[#D4AF37]/25 border-[#D4AF37]/50 text-[#8A650B]"
                          }`}
                        >
                          {isSelected ? (
                            <>
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>مضافة للباقة</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>أضف للتسعيرة</span>
                            </>
                          )}
                        </button>

                        <a
                          href={buildBundleWhatsAppUrl(
                            business,
                            [{ name: combo.name, price: combo.comboPriceLbp }],
                            comboNum,
                            combo.comboPriceLbp.includes("+")
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#E6C575] text-[#0A0A0A] text-xs font-bold transition-colors min-h-[42px]"
                        >
                          <span>{business.ctaLabel?.trim() || "تواصل معنا"}</span>
                          <ArrowUpLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </div>
                </DepthReveal3D>
              );
            })}
          </div>
        </div>
      )}

      {/* Clean Editorial Individual Price List (kept intact with optional bundle toggle) */}
      <DepthReveal3D yOffset={22} rotateXDeg={5} amount={0.08}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <p className="text-xs sm:text-sm font-bold text-[#111111] bg-[#FFFFFF]/88 px-3.5 py-1.5 rounded-xl border border-black/[0.08]">
            قائمة الخدمات الفردية (انقر + لإضافة أي خدمة إلى حاسبة الباقة)
          </p>
        </div>

        <div className="bg-[#FFFFFF]/94 backdrop-blur-md border border-black/[0.08] rounded-2xl divide-y divide-black/[0.08] shadow-[0_10px_32px_rgba(0,0,0,0.05)] overflow-hidden">
          {visibleItems.map((item, index) => {
            const price = getServicePriceDisplay(item);
            const isSelected = selectedServiceIds.includes(item.id);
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
                className={`p-5 sm:px-7 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                  isSelected ? "bg-[#FBF6E6]/75" : "hover:bg-black/[0.018]"
                }`}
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

                <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2.5 sm:gap-3.5 shrink-0 pt-2 sm:pt-0">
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

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleService(item.id)}
                      aria-pressed={isSelected}
                      aria-label={isSelected ? `إزالة ${item.name} من الباقة` : `إضافة ${item.name} إلى الباقة`}
                      title={isSelected ? "إزالة من الباقة" : "أضف للباقة"}
                      className={`inline-flex items-center justify-center w-10 h-10 rounded-lg border transition-colors cursor-pointer shrink-0 ${
                        isSelected
                          ? "bg-[#111111] border-[#111111] text-[#D4AF37]"
                          : "bg-[#FFFFFF] hover:bg-[#FBF6E6] border-black/15 hover:border-[#D4AF37] text-[#111111]/75"
                      }`}
                    >
                      {isSelected ? (
                        <Check className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Plus className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>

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
                </div>
              </motion.div>
            );
          })}
        </div>
      </DepthReveal3D>

      {/* Interactive Service Bundle Builder Summary Bar */}
      <AnimatePresence>
        {bundleSummary.count > 0 && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 14 }}
            className="mt-6 bg-[#111111] text-[#FFFFFF] border border-[#D4AF37]/60 rounded-2xl p-5 sm:p-6 shadow-[0_18px_48px_rgba(0,0,0,0.22)] space-y-4"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 text-xs font-bold text-[#D4AF37]">
                  <Layers className="w-4 h-4" aria-hidden="true" />
                  <span>باقتك المخصصة ({bundleSummary.count} اختيارات)</span>
                </div>
                <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                  {bundleSummary.labels.map((l) => l.name).join(" • ")}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <div className="text-start lg:text-end">
                  <span className="text-[11px] text-white/60 block">المجموع التقديري</span>
                  <span
                    dir="ltr"
                    className="font-mono text-xl sm:text-2xl font-bold text-[#D4AF37] tabular-nums inline-block"
                  >
                    {bundleSummary.totalLbp.toLocaleString("en-US")}
                    {bundleSummary.hasPlus ? "+" : ""} L.L.
                  </span>
                </div>

                <button
                  type="button"
                  onClick={clearBundle}
                  aria-label="مسح الباقة"
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white/85 text-xs font-semibold cursor-pointer transition-colors min-h-[44px]"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>مسح</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-3 border-t border-white/10">
              <input
                type="text"
                value={bundleNote}
                onChange={(e) => setBundleNote(e.target.value)}
                placeholder="ملاحظة اختيارية (مثال: اليوم أو الساعة المفضلة، أو تفضيل للتدريج)"
                className="flex-1 px-4 py-2.5 rounded-xl bg-white/10 border border-white/15 focus:border-[#D4AF37] text-xs sm:text-sm text-white placeholder:text-white/50 focus:outline-none min-h-[44px]"
              />

              <a
                href={bundleSummary.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  playClick();
                  triggerHaptic(10);
                }}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#D4AF37] hover:bg-[#E6C575] text-[#0A0A0A] font-bold text-xs sm:text-sm transition-colors whitespace-nowrap min-h-[44px]"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>إرسال تسعيرة الباقة عبر واتساب</span>
                <ArrowUpLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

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
                  <div className="space-y-4 preserve-3d">
                    <FloatingTool3D phaseDelay={index * 0.65} className="w-full">
                      <BarberTool3DRender iconKey={tool.iconKey} size="lg" />
                    </FloatingTool3D>

                    <div style={{ transform: "translateZ(18px)" }} className="space-y-1.5">
                      <span className="inline-block text-[11px] text-[#9E7711] font-semibold">
                        {tool.subtitle}
                      </span>
                      <h4 className="font-serif text-base font-bold text-[#111111] text-balance">
                        {tool.title}
                      </h4>
                      <p className="text-xs sm:text-sm text-[#111111]/65 leading-relaxed">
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
