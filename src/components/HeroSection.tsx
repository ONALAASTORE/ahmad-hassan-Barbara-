import React, { useState } from "react";
import { ArrowUpLeft, Instagram, MapPin, MessageCircle, Scissors, Star } from "lucide-react";
import {
  buildWhatsAppUrl,
  sanitizeExternalUrl,
  sanitizeImageSrc,
} from "../config/barberConfig";
import { useBarberConfig } from "../context/BarberConfigContext";

export default function HeroSection() {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const { config } = useBarberConfig();
  const { business, brandImages } = config;

  const whatsappHref = buildWhatsAppUrl(business);

  return (
    <section
      id="top"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-14 md:pt-14 md:pb-20"
    >
      {/* Main 2-Column Editorial Hero Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        {/* Right/Start Column (in RTL): Brand Proposition & CTAs */}
        <div className="lg:col-span-6 flex flex-col justify-between py-2 lg:py-4">
          <div className="space-y-6">
            {/* Clean unboxed location, open status & hours metadata line */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#F5F2EC]/70">
              <span className="font-semibold text-[#D4AF37]">{business.locationLabel}</span>
              <span aria-hidden="true" className="text-white/30">
                ·
              </span>
              <span className={business.isOpen ? "text-[#F5F2EC]/90 font-medium" : "text-amber-300 font-medium"}>
                {business.isOpen ? "مفتوح الآن" : "مغلق حالياً"}: {business.hours}
              </span>
            </div>

            {/* Tagline + Headline */}
            <div className="space-y-3">
              <p className="text-sm sm:text-base font-medium text-[#D4AF37]">
                {business.tagline}
              </p>
              <h1
                className="font-serif font-bold text-[#F5F2EC] leading-[1.2] max-w-xl"
                style={{
                  fontSize: "clamp(2.25rem, 4vw, 3.75rem)",
                  textWrap: "balance",
                }}
              >
                {business.name}
              </h1>
            </div>

            {/* Concise Studio Copy */}
            <p className="text-base sm:text-lg text-[#F5F2EC]/75 leading-relaxed max-w-xl">
              صالون حلاقة رجالي واستوديو تصفيف شعر في{" "}
              <span className="text-[#F5F2EC] font-semibold">{business.locationLabel}</span>. قصات كلاسيكية
              دقيقة، تدريج حديث، تحديد لحية متقن وحلاقة بالمنشفة الساخنة بإشراف{" "}
              <a
                href={sanitizeExternalUrl(business.instagramUrl)}
                target="_blank"
                rel="noopener noreferrer"
                dir="ltr"
                className="inline-block text-[#D4AF37] hover:underline underline-offset-4 font-mono text-sm sm:text-base"
              >
                {business.handle}
              </a>
              .
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-[#D4AF37] hover:bg-[#E6C575] text-[#0A0A0A] font-bold text-sm rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F2EC]"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>احجز عبر واتساب</span>
              </a>

              <a
                href={sanitizeExternalUrl(business.directionsUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#141414] hover:bg-[#1C1C1C] text-[#F5F2EC] border border-white/15 hover:border-[#D4AF37]/50 font-semibold text-sm rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
              >
                <MapPin className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                <span>الاتجاهات على الخريطة</span>
                <ArrowUpLeft className="w-4 h-4 text-[#F5F2EC]/60" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Framed Instagram Profile Spotlight Card */}
          <div className="mt-10 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
            <a
              href={sanitizeExternalUrl(business.instagramUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-lg"
            >
              <div className="p-0.5 rounded-full border border-[#D4AF37]/60 group-hover:border-[#D4AF37] transition-colors shrink-0">
                <img
                  src={sanitizeImageSrc(brandImages.logo)}
                  alt={`صورة حساب ${business.handle}`}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-full object-cover object-top"
                />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <Instagram className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                  <p
                    dir="ltr"
                    className="text-sm font-semibold text-[#F5F2EC] group-hover:text-[#D4AF37] transition-colors text-right"
                  >
                    {business.handle}
                  </p>
                </div>
                <p className="text-xs text-[#F5F2EC]/60 tabular-nums mt-0.5">
                  {business.instagramPostsCount} منشور ·{" "}
                  <span dir="ltr" className="font-mono">
                    {business.plusCode}
                  </span>
                </p>
              </div>
            </a>

            <a
              href="#reviews"
              className="text-end group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded"
            >
              <div className="flex items-center justify-end gap-1.5 text-[#D4AF37]">
                <Star className="w-4 h-4 fill-[#D4AF37]" aria-hidden="true" />
                <span className="font-mono font-semibold text-sm tabular-nums text-[#F5F2EC]">
                  {business.rating}
                </span>
              </div>
              <p className="text-xs text-[#F5F2EC]/60 group-hover:text-[#D4AF37] transition-colors">
                {business.reviewCount} تقييم على جوجل
              </p>
            </a>
          </div>
        </div>

        {/* Left/End Column (in RTL): Signature Shop Photo & Instagram Visual */}
        <a
          href={sanitizeExternalUrl(business.instagramUrl)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`عرض حساب ${business.handle} على إنستغرام`}
          className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-white/10 hover:border-[#D4AF37]/50 bg-[#0C0C0C] aspect-[4/5] max-h-[540px] w-full mx-auto group transition-colors block"
        >
          {!heroImgFailed ? (
            <img
              src={sanitizeImageSrc(brandImages.heroFeatured)}
              alt={`${business.name} - ${business.handle} في ${business.locationLabel}`}
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#161616] to-[#0A0A0A]">
              <Scissors className="w-10 h-10 text-[#D4AF37] mb-3" aria-hidden="true" />
              <p className="font-serif text-lg font-bold text-[#F5F2EC]">{business.name}</p>
              <p className="text-xs text-[#F5F2EC]/60 mt-1">{business.locationLabel}</p>
            </div>
          )}

          {/* Measured contrast scrim */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent"
          />

          <div className="absolute bottom-5 start-5 end-5 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs text-[#D4AF37] font-medium flex items-center gap-1.5">
                <Instagram className="w-3.5 h-3.5" aria-hidden="true" />
                <span dir="ltr">{business.handle}</span>
              </p>
              <p className="text-sm sm:text-base font-semibold text-[#F5F2EC] mt-0.5">
                قصات دقيقة، تدريج عصري وحلاقة تقليدية في {business.locationLabel}
              </p>
            </div>
            <span className="hidden sm:inline-flex items-center gap-1 text-xs text-[#F5F2EC]/85 group-hover:text-[#D4AF37] transition-colors shrink-0">
              <span>إنستغرام</span>
              <ArrowUpLeft className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </div>
        </a>
      </div>

      {/* Full-Width 4-Column Studio Facts Strip */}
      <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 border border-white/10 rounded-xl bg-[#111111] divide-y lg:divide-y-0 lg:divide-x lg:divide-x-reverse divide-white/10 overflow-hidden">
        <div className="p-4 sm:p-5">
          <p className="text-xs text-[#F5F2EC]/55">الموقع</p>
          <p className="text-sm sm:text-base font-semibold text-[#F5F2EC] mt-1">
            {business.locationLabel}
          </p>
          <p dir="ltr" className="text-xs font-mono text-[#D4AF37] mt-0.5 tabular-nums text-right">
            {business.plusCode}
          </p>
        </div>

        <div className="p-4 sm:p-5 border-s border-white/10 lg:border-s-0">
          <p className="text-xs text-[#F5F2EC]/55">ساعات العمل اليومية</p>
          <p className="text-sm sm:text-base font-semibold text-[#F5F2EC] mt-1 tabular-nums">
            {business.hours}
          </p>
          <p className="text-xs text-[#F5F2EC]/60 mt-0.5">{business.hoursStatusText}</p>
        </div>

        <div className="p-4 sm:p-5">
          <p className="text-xs text-[#F5F2EC]/55">تقييم العملاء</p>
          <p className="text-sm sm:text-base font-semibold text-[#F5F2EC] mt-1 tabular-nums">
            {business.rating} ★ نجوم
          </p>
          <p className="text-xs text-[#F5F2EC]/60 mt-0.5">
            {business.reviewCount} تقييم على خرائط جوجل
          </p>
        </div>

        <div className="p-4 sm:p-5 border-s border-white/10 lg:border-s-0">
          <p className="text-xs text-[#F5F2EC]/55">الهاتف وواتساب</p>
          <a
            href={`tel:+${business.whatsappNumber.replace(/[^0-9]/g, "")}`}
            dir="ltr"
            className="text-sm sm:text-base font-semibold text-[#D4AF37] hover:text-[#F5F2EC] transition-colors mt-1 block font-mono tabular-nums text-right"
          >
            {business.phoneDisplay}
          </a>
          <p className="text-xs text-[#F5F2EC]/60 mt-0.5">حجز فوري عبر واتساب</p>
        </div>
      </div>
    </section>
  );
}
