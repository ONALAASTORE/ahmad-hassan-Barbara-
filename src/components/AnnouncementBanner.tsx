import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CalendarOff, Info, Megaphone, X } from "lucide-react";
import { AnnouncementTone } from "../config/barberConfig";
import { useBarberConfig } from "../context/BarberConfigContext";
import { usePreferences } from "../context/PreferencesContext";

const TONE_STYLES: Record<
  AnnouncementTone,
  {
    wrapper: string;
    iconColor: string;
    closeHover: string;
    Icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  }
> = {
  closed: {
    wrapper: "bg-[#8B1E24] text-[#FFFFFF] border-b border-[#FFFFFF]/15",
    iconColor: "text-[#FFD8DB]",
    closeHover: "hover:bg-white/15 text-white/90",
    Icon: CalendarOff,
  },
  gold: {
    wrapper: "bg-gradient-to-l from-[#C69C2B] via-[#D4AF37] to-[#E6C575] text-[#0A0A0A] border-b border-[#8A650B]/25",
    iconColor: "text-[#0A0A0A]",
    closeHover: "hover:bg-black/10 text-[#0A0A0A]",
    Icon: Megaphone,
  },
  info: {
    wrapper: "bg-[#111111] text-[#FFFFFF] border-b border-[#D4AF37]/40",
    iconColor: "text-[#D4AF37]",
    closeHover: "hover:bg-white/15 text-white/90",
    Icon: Info,
  },
};

export default function AnnouncementBanner() {
  const { config } = useBarberConfig();
  const { prefersCalmMotion, playClick, triggerHaptic } = usePreferences();
  const [dismissedText, setDismissedText] = useState<string | null>(null);

  const enabled = Boolean(config.business.announcementEnabled);
  const text = (config.business.announcementText || "").trim();
  const tone: AnnouncementTone = config.business.announcementTone || "closed";

  const isVisible = enabled && text.length > 0 && dismissedText !== `${tone}:${text}`;
  const style = TONE_STYLES[tone] || TONE_STYLES.closed;
  const Icon = style.Icon;

  return (
    <AnimatePresence initial={false}>
      {isVisible && (
        <motion.div
          key={`${tone}:${text}`}
          role="status"
          aria-live="polite"
          initial={prefersCalmMotion ? false : { opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersCalmMotion ? undefined : { opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
          className={`relative z-30 w-full mt-[4.5rem] -mb-[4.5rem] ${style.wrapper}`}
        >
          <div className="max-w-[1680px] min-[2560px]:max-w-[2160px] mx-auto px-4 sm:px-8 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Icon className={`w-4 h-4 shrink-0 ${style.iconColor}`} aria-hidden={true} />
              <p className="text-xs sm:text-sm font-bold leading-snug">{text}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                playClick();
                triggerHaptic(6);
                setDismissedText(`${tone}:${text}`);
              }}
              aria-label="إخفاء التنبيه"
              className={`p-1.5 rounded-lg transition-colors shrink-0 cursor-pointer ${style.closeHover}`}
            >
              <X className="w-4 h-4" aria-hidden={true} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
