import React, { useState } from "react";
import {
  ArrowUpLeft,
  Check,
  Clock,
  Copy,
  Instagram,
  Lock,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import {
  buildWhatsAppUrl,
  formatWorkingDaysSummary,
  getSalonOpenStatus,
  sanitizeExternalUrl,
  sanitizeImageSrc,
} from "../config/barberConfig";
import { useBarberConfig } from "../context/BarberConfigContext";
import { DepthReveal3D, Tilt3DCard } from "./Motion3D";

export default function FooterSection() {
  const [copied, setCopied] = useState(false);
  const { config, navigateTo } = useBarberConfig();
  const { business, brandImages, workingDays } = config;
  const openStatus = getSalonOpenStatus(business, workingDays);
  const scheduleSummary = formatWorkingDaysSummary(workingDays);

  const handleCopyLocation = async () => {
    const locationString = `${business.name}، ${business.plusCode}، ${business.addressFull}`;
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(locationString);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const whatsappHref = buildWhatsAppUrl(business);

  return (
    <footer
      id="location"
      className="border-t border-black/[0.08] bg-transparent pt-16 md:pt-24 pb-24"
    >
      <div className="ultra-8k-container">
        {/* Section Heading */}
        <DepthReveal3D yOffset={20} rotateXDeg={6}>
          <div className="space-y-2.5 max-w-2xl mb-12 bg-[#FFFFFF]/88 backdrop-blur-md border border-black/[0.08] rounded-2xl px-6 py-5 shadow-[0_10px_32px_rgba(0,0,0,0.04)]">
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#111111] tracking-tight text-balance">
              05. الموقع، أوقات العمل والتواصل
            </h2>
            <p className="text-sm sm:text-base text-[#111111]/75 leading-relaxed">
              تفضل بزيارتنا في {business.locationLabel} أو تواصل معنا مباشرة عبر واتساب لتحديد موعدك.
            </p>
          </div>
        </DepthReveal3D>

        {/* 2-Column Split: Contact Info + Embedded Map */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-16">
          {/* Contact Info Panel */}
          <DepthReveal3D delay={0.05} yOffset={24} rotateXDeg={6} className="lg:col-span-5">
            <Tilt3DCard
              maxTilt={5}
              glowOpacity={0.15}
              className="h-full bg-[#FFFFFF]/94 backdrop-blur-md border border-black/[0.08] rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-8 shadow-[0_10px_32px_rgba(0,0,0,0.05)]"
            >
            <div className="space-y-6">
              {/* Address */}
              <div className="flex items-start gap-3.5">
                <MapPin className="w-5 h-5 text-[#D4AF37] mt-0.5 shrink-0" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="text-xs text-[#111111]/55">عنوان الصالون</p>
                  <p className="text-sm sm:text-base font-semibold text-[#111111]">
                    {business.addressFull}
                  </p>
                  <p className="text-xs text-[#9E7711] tabular-nums font-medium">
                    رمز الموقع: <bdi className="font-mono">{business.plusCode}</bdi>
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyLocation}
                    className="inline-flex items-center gap-1.5 text-xs text-[#111111]/70 hover:text-[#D4AF37] transition-colors pt-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                        <span className="text-[#9E7711]">تم نسخ العنوان</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>نسخ العنوان ورمز الموقع</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Hours */}
              <div className="flex items-start gap-3.5 pt-5 border-t border-black/[0.08]">
                <Clock className="w-5 h-5 text-[#D4AF37] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs text-[#111111]/55">أوقات العمل</p>
                  <p className="text-sm sm:text-base font-semibold text-[#111111] tabular-nums mt-0.5">
                    {business.hours}
                  </p>
                  <p className="text-xs text-[#111111]/60 mt-0.5">
                    <span className={openStatus.isOpenToday ? "text-[#9E7711] font-semibold" : "text-amber-700 font-semibold"}>
                      {openStatus.statusLabel}
                    </span>{" "}
                    · {scheduleSummary}
                  </p>
                  {Array.isArray(workingDays) && workingDays.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {workingDays.map((day) => (
                        <span
                          key={day.key}
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${
                            day.isOpen
                              ? "bg-[#FBF8EE] border-[#D4AF37]/30 text-[#111111]/80"
                              : "bg-black/[0.04] border-black/10 text-amber-800"
                          }`}
                        >
                          {day.labelAr} {!day.isOpen ? "· مغلق" : ""}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Phone & WhatsApp */}
              <div className="flex items-start gap-3.5 pt-5 border-t border-black/[0.08]">
                <Phone className="w-5 h-5 text-[#D4AF37] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs text-[#111111]/55">الهاتف وواتساب</p>
                  <a
                    href={`tel:+${business.whatsappNumber.replace(/[^0-9]/g, "")}`}
                    dir="ltr"
                    className="text-sm sm:text-base font-semibold text-[#111111] hover:text-[#D4AF37] transition-colors font-mono tabular-nums block mt-0.5 text-right"
                  >
                    {business.phoneDisplay} ({business.phoneShort})
                  </a>
                </div>
              </div>

              {/* Instagram */}
              <div className="flex items-start gap-3.5 pt-5 border-t border-black/[0.08]">
                <Instagram className="w-5 h-5 text-[#D4AF37] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-xs text-[#111111]/55">إنستغرام</p>
                  <a
                    href={sanitizeExternalUrl(business.instagramUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    dir="ltr"
                    className="text-sm sm:text-base font-semibold text-[#111111] hover:text-[#D4AF37] transition-colors block mt-0.5 text-right"
                  >
                    {business.handle}
                  </a>
                </div>
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#D4AF37] hover:bg-[#E6C575] text-[#0A0A0A] font-bold text-xs rounded-lg transition-colors whitespace-nowrap min-h-[44px]"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{business.ctaLabel?.trim() || "تواصل معنا"}</span>
              </a>

              <a
                href={sanitizeExternalUrl(business.directionsUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#FFFFFF] hover:bg-black/5 text-[#111111] border border-black/15 font-semibold text-xs rounded-lg transition-colors whitespace-nowrap min-h-[44px]"
              >
                <span>الاتجاهات على الخريطة</span>
                <ArrowUpLeft className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
            </Tilt3DCard>
          </DepthReveal3D>

          {/* Embedded Google Map */}
          <DepthReveal3D delay={0.14} yOffset={24} rotateXDeg={6} className="lg:col-span-7">
            <div className="h-full bg-[#FFFFFF]/94 backdrop-blur-md border border-black/[0.08] rounded-2xl overflow-hidden relative min-h-[340px] lg:min-h-[440px] shadow-[0_10px_32px_rgba(0,0,0,0.05)]">
              <iframe
                src={sanitizeExternalUrl(business.mapEmbedUrl)}
                title={`موقع ${business.name} في ${business.locationLabel}`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full min-h-[340px] border-0 opacity-95 hover:opacity-100 transition-opacity"
                allowFullScreen
              />

              <a
                href={sanitizeExternalUrl(business.directionsUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute bottom-4 start-4 inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#FFFFFF]/95 hover:bg-[#D4AF37] text-[#111111] hover:text-[#0A0A0A] border border-black/15 rounded-lg text-xs font-semibold backdrop-blur-sm transition-colors shadow"
              >
                <span>
                  فتح في خرائط جوجل (<bdi>{business.plusCode}</bdi>)
                </span>
                <ArrowUpLeft className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </DepthReveal3D>
        </div>

        {/* Quiet Editorial Footer Bar + Subtle Admin Route Link */}
        <div className="px-6 py-4 bg-[#FFFFFF]/90 backdrop-blur-md border border-black/[0.08] rounded-2xl shadow-[0_8px_24px_rgba(0,0,0,0.04)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#111111]/70">
          <div className="flex items-center gap-3">
            <img
              src={sanitizeImageSrc(brandImages.logo)}
              alt={business.name}
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded object-cover object-top border border-black/10"
            />
            <span>
              © {new Date().getFullYear()} {business.name} · {business.locationLabel}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-6">
            <a href="#services" className="hover:text-[#D4AF37] transition-colors">
              الخدمات
            </a>
            <a href="#faq" className="hover:text-[#D4AF37] transition-colors">
              الأسئلة الشائعة
            </a>
            <a href="#gallery" className="hover:text-[#D4AF37] transition-colors">
              المعرض
            </a>
            <a href="#reviews" className="hover:text-[#D4AF37] transition-colors">
              التقييمات
            </a>
            <a
              href={sanitizeExternalUrl(business.instagramUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#D4AF37] transition-colors"
            >
              إنستغرام
            </a>
            <a
              href="/admin"
              onClick={(e) => {
                e.preventDefault();
                navigateTo("/admin");
              }}
              className="inline-flex items-center gap-1 text-[#111111]/45 hover:text-[#D4AF37] transition-colors"
            >
              <Lock className="w-3 h-3" aria-hidden="true" />
              <span>الإدارة</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
