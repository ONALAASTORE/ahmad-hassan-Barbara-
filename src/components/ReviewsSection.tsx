import React, { useState } from "react";
import { Check, MessageSquarePlus, Star } from "lucide-react";
import { ClientReview, DEFAULT_BARBER_CONFIG } from "../config/barberConfig";
import { useBarberConfig } from "../context/BarberConfigContext";
import { DepthReveal3D, Tilt3DCard } from "./Motion3D";

export default function ReviewsSection() {
  const { config, addReview } = useBarberConfig();
  const { business, reviews } = config;

  const [showForm, setShowForm] = useState(false);
  const [author, setAuthor] = useState("");
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !text.trim()) return;

    const newReview: ClientReview = {
      id: `rev-${Date.now()}`,
      author: author.trim(),
      rating,
      date: "تقييم العميل",
      text: text.trim(),
      source: business.locationLabel,
    };

    addReview(newReview);
    setAuthor("");
    setRating(5);
    setText("");
    setShowForm(false);
    setSubmittedNotice(true);
    setTimeout(() => setSubmittedNotice(false), 4000);
  };

  const totalCount =
    business.reviewCount +
    Math.max(0, reviews.length - DEFAULT_BARBER_CONFIG.reviews.length);

  return (
    <section
      id="reviews"
      className="max-w-7xl 2xl:max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 border-t border-black/[0.08]"
    >
      {/* Header with Adjacent Star Reputation Proof */}
      <DepthReveal3D yOffset={20} rotateXDeg={6}>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="space-y-2.5 max-w-2xl bg-[#FFFFFF]/88 backdrop-blur-md border border-black/[0.08] rounded-2xl px-6 py-5 shadow-[0_10px_32px_rgba(0,0,0,0.04)]">
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#111111] tracking-tight text-balance">
              03. آراء العملاء والسمعة
            </h2>
            <p className="text-sm sm:text-base text-[#111111]/75 leading-relaxed">
              ثقة عملائنا في {business.locationLabel} هي سر تميزنا في القصات الدقيقة، التعقيم المستمر،
              وحسن الضيافة.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 bg-[#FFFFFF]/94 backdrop-blur-md border border-black/[0.08] rounded-2xl px-5 py-3.5 self-start lg:self-auto shadow-[0_10px_32px_rgba(0,0,0,0.05)]">
            <div>
              <div className="flex items-center gap-1.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="w-4 h-4 fill-[#D4AF37] text-[#D4AF37]"
                    aria-hidden="true"
                  />
                ))}
                <span className="font-mono font-bold text-base tabular-nums text-[#111111] ms-1">
                  {business.rating}
                </span>
              </div>
              <p className="text-xs text-[#111111]/60 tabular-nums mt-0.5">
                {totalCount} تقييم على خرائط جوجل
              </p>
            </div>

            <div className="w-px h-8 bg-black/10" aria-hidden="true" />

            <button
              type="button"
              onClick={() => setShowForm((prev) => !prev)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#FFFFFF] hover:bg-[#D4AF37] text-[#111111] hover:text-[#0A0A0A] border border-black/15 hover:border-[#D4AF37] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            >
              <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
              <span>{showForm ? "إغلاق النموذج" : "أضف تقييمك"}</span>
            </button>
          </div>
        </div>
      </DepthReveal3D>

      {submittedNotice && (
        <div
          role="status"
          className="mb-6 p-4 rounded-xl bg-[#FFFFFF] border border-[#D4AF37]/50 text-sm text-[#111111] flex items-center gap-2.5 shadow-sm"
        >
          <Check className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
          <span>شكراً لمشاركتنا تجربتك! تم نشر تقييمك في القائمة أدناه.</span>
        </div>
      )}

      {/* Expandable Review Submission Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-10 p-6 bg-[#FFFFFF]/94 backdrop-blur-md border border-black/[0.08] rounded-2xl space-y-4 max-w-2xl shadow-[0_10px_32px_rgba(0,0,0,0.05)]"
        >
          <h3 className="font-serif text-lg font-bold text-[#111111] text-balance">
            شاركنا رأيك في {business.name}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="review-author" className="block text-xs font-medium text-[#111111]/75">
                الاسم الكريم
              </label>
              <input
                id="review-author"
                type="text"
                required
                maxLength={50}
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="مثال: باسل حداد"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-[#111111]/75">التقييم</span>
              <div className="flex items-center gap-1.5 h-[42px]">
                {[1, 2, 3, 4, 5].map((starVal) => (
                  <button
                    key={starVal}
                    type="button"
                    onClick={() => setRating(starVal)}
                    aria-label={`تقييم ${starVal} من 5 نجوم`}
                    className="p-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        starVal <= rating
                          ? "fill-[#D4AF37] text-[#D4AF37]"
                          : "text-black/15"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="review-text" className="block text-xs font-medium text-[#111111]/75">
              التعليق
            </label>
            <textarea
              id="review-text"
              required
              rows={3}
              maxLength={280}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="كيف كانت تجربتك مع قصة الشعر أو تحديد اللحية؟"
              className="w-full px-3.5 py-2.5 text-sm bg-[#FFFFFF] border border-black/15 rounded-lg text-[#111111] focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#D4AF37] hover:bg-[#E6C575] text-[#0A0A0A] font-bold text-xs rounded-lg transition-colors cursor-pointer min-h-[40px]"
            >
              إرسال التقييم
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2.5 text-xs font-medium text-[#111111]/70 hover:text-[#111111] cursor-pointer"
            >
              إلغاء
            </button>
          </div>
        </form>
      )}

      {/* Client Review Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reviews.map((review, index) => {
          const isLatin = /^[A-Za-z0-9\s().,!👑♥️'"-]+$/.test(review.text.trim());
          return (
            <DepthReveal3D
              key={review.id}
              delay={(index % 2) * 0.08}
              yOffset={22}
              rotateXDeg={7}
              className="h-full"
            >
              <Tilt3DCard
                maxTilt={5.5}
                glowOpacity={0.16}
                className="h-full bg-[#FFFFFF]/94 backdrop-blur-md border border-black/[0.08] hover:border-[#D4AF37]/60 rounded-2xl p-6 flex flex-col justify-between gap-5 shadow-[0_10px_32px_rgba(0,0,0,0.05)]"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className="flex items-center gap-1"
                      aria-label={`${review.rating} من 5 نجوم`}
                    >
                      {Array.from({ length: review.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-4 h-4 fill-[#D4AF37] text-[#D4AF37]"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <span className="text-xs text-[#111111]/55">{review.date}</span>
                  </div>

                  <blockquote
                    dir={isLatin ? "ltr" : "rtl"}
                    className={`text-base sm:text-lg text-[#111111] leading-relaxed font-medium ${
                      isLatin ? "text-left" : "text-right"
                    }`}
                  >
                    &ldquo;{review.text}&rdquo;
                  </blockquote>
                </div>

                <div className="pt-4 border-t border-black/[0.08] flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#111111]">{review.author}</span>
                  <span className="text-[#9E7711] font-semibold">{review.source}</span>
                </div>
              </Tilt3DCard>
            </DepthReveal3D>
          );
        })}
      </div>
    </section>
  );
}
