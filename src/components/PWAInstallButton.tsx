import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Download, PlusSquare, Share, Smartphone, X } from "lucide-react";
import { usePreferences } from "../context/PreferencesContext";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window.navigator as any).standalone === true;
    setIsInstalled(standalone);

    const ua = window.navigator.userAgent;
    const iosDevice =
      /iPad|iPhone|iPod/.test(ua) &&
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      !(window as any).MSStream;
    setIsIOS(iosDevice);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  const promptInstall = async (): Promise<"accepted" | "dismissed" | "ios" | "unavailable"> => {
    if (isIOS && !deferredPrompt) return "ios";
    if (!deferredPrompt) return "unavailable";
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setIsInstalled(true);
      setDeferredPrompt(null);
    }
    return outcome;
  };

  return {
    canShowInstall: !isInstalled && (Boolean(deferredPrompt) || isIOS),
    isInstalled,
    isIOS,
    promptInstall,
  };
}

interface PWAInstallButtonProps {
  variant?: "navbar" | "drawer";
  onInstalled?: () => void;
}

export default function PWAInstallButton({
  variant = "navbar",
  onInstalled,
}: PWAInstallButtonProps) {
  const { canShowInstall, promptInstall } = usePWAInstall();
  const { playClick, triggerHaptic } = usePreferences();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (!canShowInstall) return null;

  const handleClick = async () => {
    playClick();
    triggerHaptic(10);
    const result = await promptInstall();
    if (result === "ios") {
      setShowIOSGuide(true);
    } else if (result === "accepted" && onInstalled) {
      onInstalled();
    }
  };

  return (
    <>
      {variant === "navbar" ? (
        <button
          type="button"
          onClick={handleClick}
          aria-label="تثبيت التطبيق على الهاتف"
          title="إضافة اختصار صالون أحمد حسن على الهاتف"
          className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border border-[#D4AF37]/50 bg-[#FBF6E6]/90 hover:bg-[#D4AF37] text-[#8A650B] hover:text-[#0A0A0A] text-xs font-semibold transition-all cursor-pointer min-h-[40px]"
        >
          <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="hidden lg:inline">تثبيت التطبيق</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#FBF6E6] hover:bg-[#D4AF37] text-[#8A650B] hover:text-[#0A0A0A] border border-[#D4AF37]/50 text-xs font-bold transition-colors cursor-pointer min-h-[42px]"
        >
          <Smartphone className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>إضافة اختصار الصالون للشاشة الرئيسية</span>
        </button>
      )}

      <AnimatePresence>
        {showIOSGuide && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowIOSGuide(false)}
            className="fixed inset-0 z-[70] bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
            dir="rtl"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-[#FFFFFF] border border-[#D4AF37]/40 rounded-2xl p-6 shadow-2xl space-y-4 text-right"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-serif text-lg font-bold text-[#111111]">
                    تثبيت الاختصار على iPhone
                  </h3>
                  <p className="text-xs text-[#111111]/65 mt-1">
                    لوصول فوري لقائمة الخدمات حتى بدون إنترنت
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="إغلاق"
                  className="p-1.5 rounded-full bg-black/5 hover:bg-black/10 text-[#111111]/70 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <ol className="space-y-3 text-xs sm:text-sm text-[#111111]/85">
                <li className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#FBF6E6] border border-[#D4AF37]/50 text-[#8A650B] font-bold flex items-center justify-center shrink-0 text-xs">
                    1
                  </span>
                  <span className="pt-0.5 flex items-center gap-1.5 flex-wrap">
                    اضغط على أيقونة المشاركة
                    <Share className="w-4 h-4 text-[#9E7711] inline" aria-hidden="true" />
                    في متصفح Safari
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#FBF6E6] border border-[#D4AF37]/50 text-[#8A650B] font-bold flex items-center justify-center shrink-0 text-xs">
                    2
                  </span>
                  <span className="pt-0.5 flex items-center gap-1.5 flex-wrap">
                    اختر «إضافة إلى الشاشة الرئيسية»
                    <PlusSquare className="w-4 h-4 text-[#9E7711] inline" aria-hidden="true" />
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-[#FBF6E6] border border-[#D4AF37]/50 text-[#8A650B] font-bold flex items-center justify-center shrink-0 text-xs">
                    3
                  </span>
                  <span className="pt-0.5">اضغط «إضافة» ليظهر اختصار «أحمد حسن» فوراً</span>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#E6C575] text-[#0A0A0A] font-bold text-xs transition-colors cursor-pointer"
              >
                حسناً، فهمت
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
