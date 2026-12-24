import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { WifiOff } from "lucide-react";

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== "undefined" ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return isOnline;
}

export default function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  return (
    <AnimatePresence>
      {!isOnline && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          className="fixed bottom-20 sm:bottom-5 inset-x-4 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 z-[60] bg-[#111111] text-[#FFFFFF] border border-[#D4AF37]/60 rounded-2xl px-4 py-2.5 shadow-2xl flex items-center justify-center gap-2.5 text-xs sm:text-sm font-medium"
          dir="rtl"
        >
          <WifiOff className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
          <span>وضع عدم الاتصال — يتم عرض القائمة والبيانات المحفوظة</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
