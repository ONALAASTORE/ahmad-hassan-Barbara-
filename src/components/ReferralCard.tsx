import React, { useState } from "react";
import { Check, Copy, MessageCircle, Share2 } from "lucide-react";
import { buildFriendReferralWhatsAppUrl } from "../config/barberConfig";
import { useBarberConfig } from "../context/BarberConfigContext";
import { usePreferences } from "../context/PreferencesContext";
import { DepthReveal3D } from "./Motion3D";

export default function ReferralCard() {
  const { config } = useBarberConfig();
  const { business } = config;
  const { playClick, triggerHaptic } = usePreferences();
  const [copied, setCopied] = useState(false);

  const referralUrl = buildFriendReferralWhatsAppUrl(business);

  const handleCopy = async () => {
    playClick();
    triggerHaptic(8);
    const shareLink = typeof window !== "undefined" ? window.location.origin : "";
    const text = `أنصحك بتجربة ${business.name} في ${business.locationLabel}! للحجز: ${business.phoneDisplay}${
      shareLink ? ` — ${shareLink}` : ""
    }`;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2400);
      }
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div className="ultra-8k-container py-6">
      <DepthReveal3D yOffset={16} rotateXDeg={4}>
        <div className="p-5 sm:p-6 rounded-3xl bg-[#FBF6E6]/92 backdrop-blur-md border border-[#D4AF37]/45 shadow-[0_12px_32px_rgba(212,175,55,0.12)] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-[#D4AF37] text-[#0A0A0A] flex items-center justify-center shrink-0 shadow-sm">
              <Share2 className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="space-y-1 min-w-0">
              <h3 className="font-serif text-lg sm:text-xl font-bold text-[#111111]">
                أعجبتك تجربتك؟ ادعُ صديقاً إلى الصالون
              </h3>
              <p className="text-xs sm:text-sm text-[#111111]/72 leading-relaxed">
                شارك رابط {business.name} والأسعار وموقع جدرا مباشرة مع أصدقائك عبر واتساب برسالة
                جاهزة.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href={referralUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                playClick();
                triggerHaptic(10);
              }}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#D4AF37] hover:bg-[#E6C575] text-[#0A0A0A] font-bold text-xs sm:text-sm transition-colors shadow-sm min-h-[44px] whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>شارك مع صديق عبر واتساب</span>
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-[#FFFFFF] hover:bg-black/5 border border-black/15 text-[#111111]/85 font-semibold text-xs sm:text-sm transition-colors cursor-pointer min-h-[44px] whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#9E7711]" aria-hidden="true" />
                  <span>تم النسخ</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>نسخ الدعوة</span>
                </>
              )}
            </button>
          </div>
        </div>
      </DepthReveal3D>
    </div>
  );
}
