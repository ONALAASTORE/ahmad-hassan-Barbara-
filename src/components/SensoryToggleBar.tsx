import React, { useState } from "react";
import { motion } from "motion/react";
import { Volume2, VolumeX, Vibrate, VibrateOff } from "lucide-react";
import { usePreferences } from "../context/PreferencesContext";

interface SensoryToggleBarProps {
  variant?: "header" | "drawer";
  onFeedback?: (message: string) => void;
  className?: string;
}

export default function SensoryToggleBar({
  variant = "header",
  onFeedback,
  className = "",
}: SensoryToggleBarProps) {
  const {
    soundEnabled,
    toggleSound,
    hapticsEnabled,
    toggleHaptics,
    playToggle,
    triggerHaptic,
    prefersCalmMotion,
  } = usePreferences();

  const [soundPulseKey, setSoundPulseKey] = useState(0);
  const [hapticPulseKey, setHapticPulseKey] = useState(0);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    triggerHaptic(next ? [10, 22, 12] : 8);
    toggleSound();
    setSoundPulseKey((k) => k + 1);
    onFeedback?.(
      next ? "تم تفعيل المؤثرات الصوتية الهادئة" : "تم كتم المؤثرات الصوتية"
    );
  };

  const handleToggleHaptics = () => {
    const next = !hapticsEnabled;
    playToggle(next);
    toggleHaptics();
    setHapticPulseKey((k) => k + 1);
    onFeedback?.(
      next ? "تم تفعيل الاهتزاز اللمسي التفاعلي" : "تم إيقاف الاهتزاز اللمسي"
    );
  };

  const anyActive = soundEnabled || hapticsEnabled;

  if (variant === "drawer") {
    return (
      <div
        role="group"
        aria-label="شريط المؤثرات الصوتية والاهتزاز اللمسي"
        className={
          "rounded-2xl border border-black/[0.08] bg-[#FAF9F6] divide-y divide-black/[0.07] overflow-hidden " +
          className
        }
      >
        {/* المؤثرات الصوتية */}
        <button
          type="button"
          onClick={handleToggleSound}
          aria-pressed={soundEnabled}
          className="w-full flex items-center justify-between gap-3 px-3.5 py-3 text-right transition-colors hover:bg-[#FBF6E6]/70 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D4AF37]"
        >
          <div className="flex items-center gap-3 min-w-0">
            <motion.span
              key={`ds-${soundPulseKey}`}
              initial={false}
              animate={
                soundPulseKey > 0 && !prefersCalmMotion
                  ? { scale: [1, 1.18, 0.94, 1] }
                  : undefined
              }
              transition={{ duration: 0.28 }}
              className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${
                soundEnabled
                  ? "bg-gradient-to-b from-[#F5E09A] to-[#D4AF37] border-[#C69C2B] text-[#0A0A0A] shadow-sm"
                  : "bg-[#FFFFFF] border-black/10 text-[#111111]/55"
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4" aria-hidden="true" />
              ) : (
                <VolumeX className="w-4 h-4" aria-hidden="true" />
              )}
            </motion.span>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#111111] truncate">
                المؤثرات الصوتية
              </p>
              <p className="text-[11px] text-[#111111]/55 truncate">
                {soundEnabled ? "نغمات نقر وجرس ذهبي مفعّلة" : "صامت حالياً"}
              </p>
            </div>
          </div>

          {/* مفتاح التبديل اللمسي */}
          <span
            aria-hidden="true"
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-lg border transition-colors ${
              soundEnabled
                ? "bg-[#D4AF37] border-[#B8901F]"
                : "bg-black/[0.08] border-black/[0.08]"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 rounded-md bg-[#FFFFFF] shadow-sm transition-transform duration-200 ${
                soundEnabled ? "-translate-x-5" : "-translate-x-1"
              }`}
            />
          </span>
        </button>

        {/* الاهتزاز اللمسي */}
        <button
          type="button"
          onClick={handleToggleHaptics}
          aria-pressed={hapticsEnabled}
          className="w-full flex items-center justify-between gap-3 px-3.5 py-3 text-right transition-colors hover:bg-[#FBF6E6]/70 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D4AF37]"
        >
          <div className="flex items-center gap-3 min-w-0">
            <motion.span
              key={`dh-${hapticPulseKey}`}
              initial={false}
              animate={
                hapticPulseKey > 0 && hapticsEnabled && !prefersCalmMotion
                  ? { rotate: [0, -10, 10, -7, 7, 0] }
                  : undefined
              }
              transition={{ duration: 0.32 }}
              className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${
                hapticsEnabled
                  ? "bg-gradient-to-b from-[#F5E09A] to-[#D4AF37] border-[#C69C2B] text-[#0A0A0A] shadow-sm"
                  : "bg-[#FFFFFF] border-black/10 text-[#111111]/55"
              }`}
            >
              {hapticsEnabled ? (
                <Vibrate className="w-4 h-4" aria-hidden="true" />
              ) : (
                <VibrateOff className="w-4 h-4" aria-hidden="true" />
              )}
            </motion.span>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#111111] truncate">
                الاهتزاز اللمسي
              </p>
              <p className="text-[11px] text-[#111111]/55 truncate">
                {hapticsEnabled ? "نبضات تفاعلية عند الضغط" : "الاهتزاز متوقف"}
              </p>
            </div>
          </div>

          <span
            aria-hidden="true"
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-lg border transition-colors ${
              hapticsEnabled
                ? "bg-[#D4AF37] border-[#B8901F]"
                : "bg-black/[0.08] border-black/[0.08]"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 rounded-md bg-[#FFFFFF] shadow-sm transition-transform duration-200 ${
                hapticsEnabled ? "-translate-x-5" : "-translate-x-1"
              }`}
            />
          </span>
        </button>
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label="شريط المؤثرات الصوتية والاهتزاز اللمسي"
      className={
        "inline-flex items-center p-0.5 rounded-xl border backdrop-blur-md transition-all shadow-[0_4px_14px_rgba(0,0,0,0.04)] " +
        (anyActive
          ? "bg-[#FFFFFF]/95 border-[#D4AF37]/45"
          : "bg-[#FFFFFF]/90 border-black/[0.08]") +
        " " +
        className
      }
    >
      {/* زر المؤثرات الصوتية */}
      <button
        type="button"
        onClick={handleToggleSound}
        aria-pressed={soundEnabled}
        aria-label={soundEnabled ? "كتم المؤثرات الصوتية" : "تفعيل المؤثرات الصوتية"}
        title={soundEnabled ? "المؤثرات الصوتية: مفعّلة" : "المؤثرات الصوتية: مكتومة"}
        className={`relative inline-flex items-center justify-center gap-1.5 h-[36px] min-w-[36px] px-2 sm:px-2.5 lg:px-3 rounded-[9px] text-xs font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
          soundEnabled
            ? "bg-gradient-to-b from-[#FCF5DC] to-[#F3E2AC] text-[#7D5B07] shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_1px_3px_rgba(212,175,55,0.22)]"
            : "bg-transparent text-[#111111]/60 hover:bg-black/[0.04] hover:text-[#111111]"
        }`}
      >
        <motion.span
          key={`hs-${soundPulseKey}`}
          initial={false}
          animate={
            soundPulseKey > 0 && !prefersCalmMotion
              ? { scale: [1, 1.24, 0.92, 1] }
              : undefined
          }
          transition={{ duration: 0.28 }}
          className="inline-flex items-center justify-center shrink-0"
        >
          {soundEnabled ? (
            <Volume2 className="w-[16px] h-[16px]" aria-hidden="true" />
          ) : (
            <VolumeX className="w-[16px] h-[16px]" aria-hidden="true" />
          )}
        </motion.span>
        <span className="hidden lg:inline whitespace-nowrap">
          {soundEnabled ? "صوت" : "صامت"}
        </span>
        <span
          aria-hidden="true"
          className={`absolute top-1 start-1 w-1.5 h-1.5 rounded-full transition-opacity ${
            soundEnabled ? "bg-[#C69C2B] opacity-100" : "opacity-0"
          }`}
        />
      </button>

      {/* فاصل عمودي رفيع */}
      <span
        aria-hidden="true"
        className="w-px h-5 mx-0.5 bg-black/[0.08] shrink-0"
      />

      {/* زر الاهتزاز اللمسي */}
      <button
        type="button"
        onClick={handleToggleHaptics}
        aria-pressed={hapticsEnabled}
        aria-label={hapticsEnabled ? "إيقاف الاهتزاز اللمسي" : "تفعيل الاهتزاز اللمسي"}
        title={hapticsEnabled ? "الاهتزاز اللمسي: مفعّل" : "الاهتزاز اللمسي: متوقف"}
        className={`relative inline-flex items-center justify-center gap-1.5 h-[36px] min-w-[36px] px-2 sm:px-2.5 lg:px-3 rounded-[9px] text-xs font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
          hapticsEnabled
            ? "bg-gradient-to-b from-[#FCF5DC] to-[#F3E2AC] text-[#7D5B07] shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_1px_3px_rgba(212,175,55,0.22)]"
            : "bg-transparent text-[#111111]/60 hover:bg-black/[0.04] hover:text-[#111111]"
        }`}
      >
        <motion.span
          key={`hh-${hapticPulseKey}`}
          initial={false}
          animate={
            hapticPulseKey > 0 && hapticsEnabled && !prefersCalmMotion
              ? { rotate: [0, -12, 12, -8, 8, 0] }
              : undefined
          }
          transition={{ duration: 0.34 }}
          className="inline-flex items-center justify-center shrink-0"
        >
          {hapticsEnabled ? (
            <Vibrate className="w-[16px] h-[16px]" aria-hidden="true" />
          ) : (
            <VibrateOff className="w-[16px] h-[16px]" aria-hidden="true" />
          )}
        </motion.span>
        <span className="hidden lg:inline whitespace-nowrap">
          {hapticsEnabled ? "اهتزاز" : "هادئ"}
        </span>
        <span
          aria-hidden="true"
          className={`absolute top-1 start-1 w-1.5 h-1.5 rounded-full transition-opacity ${
            hapticsEnabled ? "bg-[#C69C2B] opacity-100" : "opacity-0"
          }`}
        />
      </button>
    </div>
  );
}
