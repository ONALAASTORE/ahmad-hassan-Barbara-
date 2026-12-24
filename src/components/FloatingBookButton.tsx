import React from "react";
import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "../config/barberConfig";
import { useBarberConfig } from "../context/BarberConfigContext";
import { usePreferences } from "../context/PreferencesContext";

export default function FloatingBookButton() {
  const { config } = useBarberConfig();
  const { playClick, triggerHaptic } = usePreferences();
  const whatsappHref = buildWhatsAppUrl(config.business);
  const ctaText = config.business.ctaLabel?.trim() || "تواصل معنا";

  return (
    <a
      href={whatsappHref}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${ctaText} عبر واتساب`}
      onClick={() => {
        playClick();
        triggerHaptic(12);
      }}
      className="fixed bottom-5 end-5 z-40 inline-flex items-center gap-2.5 px-5 py-3.5 bg-[#D4AF37] hover:bg-[#E6C575] text-[#0A0A0A] font-bold text-sm rounded-xl shadow-[0_12px_32px_rgba(0,0,0,0.16)] border border-[#F5E09A]/60 transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap min-h-[48px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
    >
      <MessageCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
      <span>{ctaText}</span>
    </a>
  );
}
