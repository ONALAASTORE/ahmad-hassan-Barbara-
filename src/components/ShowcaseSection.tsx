import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpLeft, Check, Instagram, MessageCircle, Scissors, Share2, X } from "lucide-react";
import {
  buildWhatsAppUrl,
  sanitizeExternalUrl,
  sanitizeImageSrc,
  ShowcaseItem,
} from "../config/barberConfig";
import { useBarberConfig } from "../context/BarberConfigContext";
import { DepthReveal3D, Tilt3DCard } from "./Motion3D";

export default function ShowcaseSection() {
  const [selectedItem, setSelectedItem] = useState<ShowcaseItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { config } = useBarberConfig();
  const { business, brandImages, gallery } = config;
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!selectedItem) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedItem(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedItem]);

  const easeOutCurve = [0.22, 1, 0.36, 1] as const;

  const handleShare = async (e: React.MouseEvent, item: ShowcaseItem) => {
    e.stopPropagation();
    const shareUrl = item.instagramUrl;
    const shareText = `${item.title} — ${business.name} (${business.handle}) في ${business.locationLabel}.`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: business.name,
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch {
        // User dismissed or share unavailable; fall back to clipboard
      }
    }

    if (navigator.clipboard) {
      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  return (
    <section
      id="gallery"
      className="max-w-7xl 2xl:max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 border-t border-black/[0.08]"
    >
      {/* Section Header */}
      <DepthReveal3D yOffset={20} rotateXDeg={6}>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
          <div className="space-y-2.5 max-w-2xl bg-[#FFFFFF]/88 backdrop-blur-md border border-black/[0.08] rounded-2xl px-6 py-5 shadow-[0_10px_32px_rgba(0,0,0,0.04)]">
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#111111] tracking-tight text-balance">
              02. معرض أعمال{" "}
              <span dir="ltr" className="inline-block font-sans text-xl sm:text-3xl text-[#9E7711]">
                {business.handle}
              </span>
            </h2>
            <p className="text-sm sm:text-base text-[#111111]/75 leading-relaxed">
              مختارات من أحدث قصات الشعر، التدريج الاحترافي، وتحديد اللحية من صفحة الإنستغرام
              الرسمية لـ {business.name} في {business.locationLabel}.
            </p>
          </div>

          <a
            href={sanitizeExternalUrl(business.instagramUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#FFFFFF]/92 backdrop-blur-md hover:bg-[#D4AF37] text-[#111111] hover:text-[#0A0A0A] border border-black/15 hover:border-[#D4AF37] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px] self-start sm:self-auto shadow-[0_6px_20px_rgba(0,0,0,0.04)]"
          >
            <Instagram className="w-4 h-4" aria-hidden="true" />
            <span>
              تابع <span dir="ltr">{business.handle}</span>
            </span>
            <ArrowUpLeft className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </DepthReveal3D>

      {/* Follow Instagram Banner */}
      <DepthReveal3D yOffset={22} rotateXDeg={6} delay={0.07}>
        <Tilt3DCard
          maxTilt={4}
          glowOpacity={0.14}
          className="mb-10 p-5 sm:p-6 bg-[#FFFFFF]/94 backdrop-blur-md border border-black/[0.08] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-[0_10px_32px_rgba(0,0,0,0.05)]"
        >
          <div className="flex items-center gap-4">
            <a
              href={sanitizeExternalUrl(business.instagramUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="p-0.5 rounded-full border border-[#D4AF37]/70 hover:border-[#D4AF37] transition-colors shrink-0"
            >
              <img
                src={sanitizeImageSrc(brandImages.logo)}
                alt={`حساب إنستغرام ${business.handle}`}
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-14 h-14 rounded-full object-cover object-top"
              />
            </a>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                <a
                  href={sanitizeExternalUrl(business.instagramUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="ltr"
                  className="text-base font-bold text-[#111111] hover:text-[#D4AF37] transition-colors"
                >
                  {business.handle}
                </a>
                <span aria-hidden="true" className="text-black/25">
                  ·
                </span>
                <span className="text-xs text-[#9E7711] font-semibold tabular-nums">
                  {business.instagramPostsCount} منشور
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#111111]/65">
                تابع أحدث القصات اليومية، التدريج، وتحولات الحلاقة من صالوننا في {business.locationLabel}.
              </p>
            </div>
          </div>

          <a
            href={sanitizeExternalUrl(business.instagramUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#D4AF37] hover:bg-[#E6C575] text-[#0A0A0A] font-bold text-xs rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
          >
            <Instagram className="w-4 h-4" aria-hidden="true" />
            <span>
              تابع <span dir="ltr">{business.handle}</span> على إنستغرام
            </span>
            <ArrowUpLeft className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </Tilt3DCard>
      </DepthReveal3D>

      {/* Responsive Portfolio Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {gallery.map((item, index) => (
          <DepthReveal3D
            key={item.id}
            delay={(index % 3) * 0.08}
            yOffset={24}
            rotateXDeg={7}
          >
            <Tilt3DCard
              maxTilt={8}
              glowOpacity={0.2}
              className="group relative aspect-[4/5] bg-[#FFFFFF] border border-black/[0.08] rounded-2xl overflow-hidden hover:border-[#D4AF37]/70 shadow-[0_10px_32px_rgba(0,0,0,0.04)]"
            >
            <button
              type="button"
              onClick={() => setSelectedItem(item)}
              className="w-full h-full text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] cursor-pointer block"
              aria-label={`معاينة ${item.title}`}
            >
              {!failedImages[item.id] ? (
                <img
                  src={sanitizeImageSrc(item.image)}
                  alt={item.title}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                  }
                  className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#FFFFFF]">
                  <Scissors className="w-8 h-8 text-[#D4AF37] mb-2" aria-hidden="true" />
                  <span className="text-sm font-medium text-[#111111]">{item.title}</span>
                </div>
              )}

              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent"
              />

              <div className="absolute inset-x-0 top-0 p-3 sm:p-4 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-black/75 backdrop-blur-sm border border-white/15 rounded-md text-[11px] font-medium text-[#F5F2EC]">
                  <Instagram className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                  <span>
                    عرض على <span dir="ltr">{business.handle}</span>
                  </span>
                </span>
              </div>

              <div className="absolute bottom-3 sm:bottom-4 start-3 sm:start-4 end-12 sm:end-14">
                <p className="text-[11px] sm:text-xs text-[#D4AF37] font-medium">
                  {item.category}
                </p>
                <h3 className="text-xs sm:text-base font-semibold text-[#F5F2EC] mt-0.5 leading-snug line-clamp-2">
                  {item.title}
                </h3>
              </div>
            </button>

            <a
              href={sanitizeExternalUrl(item.instagramUrl || business.instagramUrl)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              title={`عرض على ${business.handle}`}
              aria-label={`عرض ${item.title} على ${business.handle}`}
              className="absolute bottom-3 sm:bottom-4 end-3 sm:end-4 w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-black/75 hover:bg-[#D4AF37] text-[#F5F2EC] hover:text-[#0A0A0A] border border-white/15 flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
            >
              <Instagram className="w-4 h-4" aria-hidden="true" />
            </a>
            </Tilt3DCard>
          </DepthReveal3D>
        ))}
      </div>

      {/* Lightbox Preview Modal */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={selectedItem.title}
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={() => setSelectedItem(null)}
          >
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: 12, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 280, damping: 28 }}
              className="relative w-full max-w-3xl bg-[#FFFFFF] border border-black/[0.08] rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 shadow-[0_28px_80px_rgba(0,0,0,0.22)]"
              onClick={(e) => e.stopPropagation()}
            >
            <button
              type="button"
              onClick={() => setSelectedItem(null)}
              aria-label="إغلاق المعاينة"
              className="absolute top-3 end-3 z-10 w-10 h-10 rounded-lg bg-[#FFFFFF]/95 text-[#111111] hover:bg-[#D4AF37] hover:text-[#0A0A0A] border border-black/15 flex items-center justify-center transition-colors cursor-pointer shadow"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Full-size Photo linking to Instagram */}
            <a
              href={sanitizeExternalUrl(selectedItem.instagramUrl || business.instagramUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="md:col-span-7 bg-[#F5F5F5] flex items-center justify-center max-h-[75vh] md:min-h-[480px] overflow-hidden group"
            >
              <img
                src={sanitizeImageSrc(selectedItem.image)}
                alt={selectedItem.title}
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full max-h-[75vh] object-contain transition-transform duration-300 group-hover:scale-[1.01]"
              />
            </a>

            <div className="md:col-span-5 p-6 flex flex-col justify-between gap-6 bg-[#FFFFFF]">
              <div className="space-y-3">
                <p className="text-xs font-semibold text-[#9E7711]">{selectedItem.category}</p>
                <h3 className="font-serif text-xl font-bold text-[#111111] text-balance">
                  {selectedItem.title}
                </h3>
                <p className="text-sm text-[#111111]/75 leading-relaxed">
                  {selectedItem.caption}
                </p>
              </div>

              <div className="space-y-2.5">
                <a
                  href={buildWhatsAppUrl(
                    business,
                    `مرحباً ${business.name}! شاهدت "${selectedItem.title}" في المعرض وأود التواصل معكم بخصوص نفس القصة.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#D4AF37] hover:bg-[#E6C575] text-[#0A0A0A] font-bold text-xs rounded-lg transition-colors min-h-[44px] whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{business.ctaLabel?.trim() || "تواصل معنا"}</span>
                </a>

                <a
                  href={sanitizeExternalUrl(selectedItem.instagramUrl || business.instagramUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#FFFFFF] hover:bg-black/5 text-[#111111] border border-black/15 font-medium text-xs rounded-lg transition-colors min-h-[40px]"
                >
                  <Instagram className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                  <span>
                    عرض على <span dir="ltr">{business.handle}</span>
                  </span>
                  <ArrowUpLeft className="w-3.5 h-3.5" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={(e) => handleShare(e, selectedItem)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#FFFFFF] hover:bg-black/5 text-[#111111]/75 hover:text-[#111111] border border-black/10 font-medium text-xs rounded-lg transition-colors cursor-pointer min-h-[40px]"
                >
                  {copiedId === selectedItem.id ? (
                    <>
                      <Check className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                      <span>تم نسخ رابط الحساب</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4" aria-hidden="true" />
                      <span>مشاركة هذه الإطلالة</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
      </AnimatePresence>
    </section>
  );
}
