import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Star, MessageSquarePlus, X, ShieldCheck, Heart } from "lucide-react";
import { Language, ReviewItem } from "../types";

interface GuestFeedbackModalProps {
  lang: Language;
  onNewReviewAdded: (review: ReviewItem) => void;
}

export default function GuestFeedbackModal({ lang, onNewReviewAdded }: GuestFeedbackModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [hoveredStar, setHoveredStar] = useState<number | null>(null);
  
  // Form states
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [selectedBarber, setSelectedBarber] = useState("Ahmad");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !comment.trim()) return;

    setIsSubmitting(true);

    // Simulate luxury verification process
    setTimeout(() => {
      const isArabic = lang === "ar";
      const actualComment = isArabic 
        ? `[حلاق: ${selectedBarber === "Ahmad" ? "أحمد" : selectedBarber === "Hassan" ? "حسن" : "عام"}] ${comment}`
        : `[Stylist: ${selectedBarber}] ${comment}`;

      const newReview: ReviewItem = {
        id: "guest_" + Math.random().toString(36).substring(2, 9),
        customerName: name.trim(),
        rating: rating,
        comment: actualComment,
        date: new Date().toISOString().split("T")[0],
        isVerified: true,
        rewardClaimed: false
      };

      onNewReviewAdded(newReview);
      setIsSubmitting(false);
      setShowSuccess(true);
      
      // Reset form
      setName("");
      setRating(5);
      setComment("");
    }, 1200);
  };

  const translations = {
    triggerBtn: { en: "Quick Feedback", ar: "تقييم العميل السريع" },
    title: { en: "Executive Guest Feedback", ar: "تقييم واستبيان ضيوف الصالون" },
    subtitle: { en: "Submit your verified luxury grooming experience details directly.", ar: "شاركنا تفاصيل تجربتك الحقيقية وقصتك مباشرة بلمسة راقية." },
    nameLabel: { en: "Your Full Name", ar: "اسمك الكريم بالكامل" },
    namePlaceholder: { en: "e.g., Captain Joseph", ar: "مثال: الكابتن جوزيف" },
    barberLabel: { en: "Select Stylist", ar: "اختر أخصائي المظهر" },
    ratingLabel: { en: "Experience Rating", ar: "تقييم مستوى الخدمة والمظهر" },
    commentLabel: { en: "Grooming Notes & Feedback", ar: "تفاصيل تجربتك الكريمة أو مقترحاتك" },
    commentPlaceholder: { en: "Review styling precision, salon hospitality, or VIP service...", ar: "اكتب رأيك في دقة التصفيف، حسن الضيافة، أو الخدمة الملكية الـ VIP..." },
    submitBtn: { en: "Dispatch VIP Feedback", ar: "إرسال تقييمك الفخم" },
    submittingBtn: { en: "Verifying Experience...", ar: "جاري تأكيد التقييم..." },
    successTitle: { en: "Feedback Verified & Logged", ar: "تم التحقق من تقييمك وتسجيله" },
    successDesc: { en: "Your pristine rating has been instantly synced to the executive dashboard. Thank you for refining our craft!", ar: "تم دمج تقييمك الراقي مباشرة مع لوحة التحكم وكشف الخدمة. نشكرك على ثقتك ومساعدتنا في الارتقاء بمهنتنا!" },
    closeBtn: { en: "Excellent", ar: "أحسنت / رائع" }
  };

  const getTxt = (key: keyof typeof translations) => {
    return translations[key][lang === "ar" ? "ar" : "en"];
  };

  return (
    <>
      {/* Sleek Floating Guest Feedback Badge Widget */}
      <motion.button
        id="guest-feedback-trigger"
        onClick={() => {
          setIsOpen(true);
          setShowSuccess(false);
        }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-24 right-6 z-40 flex items-center gap-2 px-3.5 py-3 bg-gradient-to-r from-zinc-950 to-zinc-900 border border-[#D4AF37]/50 rounded-full shadow-[0_4px_20px_rgba(212,175,55,0.25)] hover:border-[#D4AF37] hover:shadow-[0_0_25px_rgba(212,175,55,0.4)] transition-all group"
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
        </span>
        <MessageSquarePlus className="w-5 h-5 text-[#D4AF37] group-hover:rotate-12 transition-transform duration-300" />
        <span className="text-[11px] font-mono font-bold tracking-wider text-white uppercase max-w-0 overflow-hidden group-hover:max-w-[150px] transition-all duration-350 whitespace-nowrap">
          {getTxt("triggerBtn")}
        </span>
      </motion.button>

      {/* Guest Feedback Modal Popup Overlay */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4" id="guest-feedback-modal-overlay">
            {/* Backdrop Blur backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              id="guest-feedback-backdrop"
            />

            {/* Main Modal Card Dialog */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="relative w-full max-w-md bg-zinc-950 border border-white/10 rounded-3xl overflow-hidden shadow-2xl p-6 md:p-8 luxury-card-glow text-left z-10"
              id="guest-feedback-container"
            >
              {/* Top Accent line shimmer */}
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent" />

              {/* Close Button */}
              <button
                onClick={() => setIsOpen(false)}
                className="absolute top-5 right-5 p-1 bg-white/5 hover:bg-white/10 text-white/60 hover:text-white rounded-lg border border-white/15 transition-colors"
                id="close-feedback-modal"
              >
                <X className="w-4 h-4" />
              </button>

              <AnimatePresence mode="wait">
                {!showSuccess ? (
                  <motion.div
                    key="feedback-form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    {/* Header */}
                    <div className="mb-6 flex flex-col gap-1.5 pr-6">
                      <div className="flex items-center gap-2">
                        <Heart className="w-5 h-5 text-[#D4AF37] fill-[#D4AF37]/20" />
                        <h3 className="font-sans text-lg font-bold text-white tracking-tight">
                          {getTxt("title")}
                        </h3>
                      </div>
                      <p className="text-xs text-white/50 leading-relaxed font-light">
                        {getTxt("subtitle")}
                      </p>
                    </div>

                    {/* Form content */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                      {/* Name Field */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[11px] font-mono text-white/60 uppercase tracking-widest">
                          {getTxt("nameLabel")}
                        </label>
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder={getTxt("namePlaceholder")}
                          className="w-full bg-zinc-900/60 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/35 transition-all shadow-inner"
                          id="feedback-name-field"
                          maxLength={40}
                        />
                      </div>

                      {/* Stylist Selector */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[11px] font-mono text-white/60 uppercase tracking-widest">
                          {getTxt("barberLabel")}
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          {["Ahmad", "Hassan", "Karim"].map((b) => (
                            <button
                              key={b}
                              type="button"
                              onClick={() => setSelectedBarber(b)}
                              className={`py-2 px-1 text-xs font-medium rounded-xl border transition-all ${
                                selectedBarber === b
                                  ? "bg-[#D4AF37]/15 border-[#D4AF37] text-[#D4AF37] font-semibold"
                                  : "bg-white/5 border-white/5 text-white/65 hover:border-white/10"
                              }`}
                            >
                              {b}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Rating Interactive stars */}
                      <div className="flex flex-col gap-2">
                        <label className="text-[11px] font-mono text-white/60 uppercase tracking-widest block">
                          {getTxt("ratingLabel")}
                        </label>
                        <div className="flex gap-2 justify-center py-2 bg-zinc-900/40 border border-white/5 rounded-2xl">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setRating(star)}
                              onMouseEnter={() => setHoveredStar(star)}
                              onMouseLeave={() => setHoveredStar(null)}
                              className="focus:outline-none transition-transform active:scale-90 p-1"
                              id={`star-btn-${star}`}
                            >
                              <Star
                                className={`w-8 h-8 transition-colors duration-200 ${
                                  (hoveredStar !== null ? star <= hoveredStar : star <= rating)
                                    ? "fill-[#D4AF37] text-[#D4AF37]"
                                    : "text-zinc-700 fill-transparent"
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Comment Field */}
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[11px] font-mono text-white/60 uppercase tracking-widest">
                          {getTxt("commentLabel")}
                        </label>
                        <textarea
                          required
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          placeholder={getTxt("commentPlaceholder")}
                          rows={3}
                          className="w-full bg-zinc-900/60 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37]/35 transition-all shadow-inner"
                          id="feedback-comment-field"
                          maxLength={300}
                        />
                      </div>

                      {/* Submit Trigger btn */}
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full py-3.5 mt-2 bg-gradient-to-r from-[#D4AF37] to-amber-500 hover:from-amber-400 hover:to-amber-600 text-black font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all duration-300 transform active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2 shadow-[0_10px_20px_rgba(212,175,55,0.15)]"
                        id="guest-feedback-submit"
                      >
                        {isSubmitting ? (
                          <>
                            <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                            <span>{getTxt("submittingBtn")}</span>
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="w-4 h-4" />
                            <span>{getTxt("submitBtn")}</span>
                          </>
                        )}
                      </button>
                    </form>
                  </motion.div>
                ) : (
                  <motion.div
                    key="success-message"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="py-6 text-center flex flex-col items-center"
                    id="feedback-success-panel"
                  >
                    {/* Pulsing Gold Stamp Circle icon */}
                    <div className="w-16 h-16 bg-gradient-to-br from-[#D4AF37]/20 to-transparent border border-[#D4AF37]/50 rounded-full flex items-center justify-center mb-5 animate-pulse">
                      <Star className="w-8 h-8 text-[#D4AF37] fill-[#D4AF37]" />
                    </div>

                    <h4 className="font-sans text-lg font-extrabold text-white mb-2">
                      {getTxt("successTitle")}
                    </h4>
                    <p className="text-xs text-white/60 leading-relaxed font-light mb-6 max-w-sm">
                      {getTxt("successDesc")}
                    </p>

                    <button
                      onClick={() => setIsOpen(false)}
                      className="px-8 py-2.5 bg-zinc-900 border border-white/10 hover:border-[#D4AF37]/50 hover:bg-[#D4AF37]/5 text-white text-xs font-bold uppercase tracking-widest rounded-xl transition-colors"
                      id="feedback-done-btn"
                    >
                      {getTxt("closeBtn")}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
