import React, { useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  MessageCircle,
  Send,
  Sparkles,
} from "lucide-react";
import { buildWhatsAppUrl, DEFAULT_WORKING_DAYS } from "../config/barberConfig";
import { useBarberConfig } from "../context/BarberConfigContext";
import { usePreferences } from "../context/PreferencesContext";
import { DepthReveal3D } from "./Motion3D";

const QUICK_TIME_SLOTS = [
  "10:30 صباحاً",
  "12:00 ظهراً",
  "2:00 بعد الظهر",
  "4:00 عصراً",
  "5:30 مساءً",
  "7:00 مساءً",
];

export default function BookingRequestSection() {
  const { config, submitBookingRequest } = useBarberConfig();
  const { business, services, combos = [], workingDays } = config;
  const { playClick, playChime, triggerHaptic, prefersCalmMotion } = usePreferences();

  const openDays = useMemo(() => {
    const source =
      Array.isArray(workingDays) && workingDays.length > 0
        ? workingDays
        : DEFAULT_WORKING_DAYS;
    return source.filter((d) => d.isOpen);
  }, [workingDays]);

  const serviceOptions = useMemo(() => {
    const list: { value: string; label: string; group: "service" | "combo" }[] = [];
    for (const c of combos) {
      list.push({
        value: c.name,
        label: `${c.name} — ${c.comboPriceLbp}`,
        group: "combo",
      });
    }
    for (const s of services) {
      list.push({
        value: s.name,
        label: `${s.name} — ${s.priceMode === "consultation" ? s.consultationLabel : s.priceLbp}`,
        group: "service",
      });
    }
    return list;
  }, [combos, services]);

  const [clientName, setClientName] = useState("");
  const [phone, setPhone] = useState("");
  const [serviceName, setServiceName] = useState(
    () => serviceOptions[0]?.value || "قصة شعر كلاسيكية مميزة"
  );
  const [preferredDay, setPreferredDay] = useState(() => openDays[0]?.labelAr || "الثلاثاء");
  const [preferredTime, setPreferredTime] = useState(QUICK_TIME_SLOTS[3]);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [submittedRecord, setSubmittedRecord] = useState<{
    clientName: string;
    serviceName: string;
    preferredDay: string;
    preferredTime: string;
    notes: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const selectedService = serviceName || serviceOptions[0]?.value || "";
    const selectedDay = preferredDay || openDays[0]?.labelAr || "";

    setSubmitting(true);
    const res = await submitBookingRequest({
      clientName,
      phone,
      serviceName: selectedService,
      preferredDay: selectedDay,
      preferredTime,
      notes,
    });
    setSubmitting(false);

    if (!res.ok) {
      setErrorMsg(res.error || "تعذر إرسال الطلب حالياً.");
      return;
    }

    playChime();
    triggerHaptic([10, 24, 14]);
    setSubmittedRecord({
      clientName: clientName.trim(),
      serviceName: selectedService,
      preferredDay: selectedDay,
      preferredTime,
      notes: notes.trim(),
    });
    setClientName("");
    setPhone("");
    setNotes("");
  };

  const confirmWhatsAppUrl = submittedRecord
    ? buildWhatsAppUrl(
        business,
        `مرحباً ${business.name}! أرسلت طلب موعد عبر الموقع:\nالاسم: ${submittedRecord.clientName}\nالخدمة: ${submittedRecord.serviceName}\nاليوم المفضّل: ${submittedRecord.preferredDay}\nالوقت المفضّل: ${submittedRecord.preferredTime}${
          submittedRecord.notes ? `\nملاحظات: ${submittedRecord.notes}` : ""
        }`
      )
    : buildWhatsAppUrl(business);

  return (
    <section
      id="booking"
      className="ultra-8k-container py-14 md:py-20 border-t border-black/[0.08]"
    >
      <DepthReveal3D yOffset={20} rotateXDeg={5}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Intro Column */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-[#FFFFFF]/92 backdrop-blur-md border border-black/[0.08] rounded-3xl p-6 sm:p-7 shadow-[0_12px_36px_rgba(0,0,0,0.05)] space-y-4">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9E7711]">
                <CalendarClock className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>طلب موعد مباشر</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#111111] tracking-tight text-balance">
                احجز وقت زيارتك خلال ثوانٍ
              </h2>
              <p className="text-sm text-[#111111]/72 leading-relaxed">
                اختر الخدمة واليوم والوقت المناسب لك وأرسل طلبك مباشرةً إلى لوحة إدارة صالون{" "}
                {business.name}، وسنقوم بتأكيده معك عبر واتساب أو الهاتف.
              </p>

              <div className="pt-3 border-t border-black/[0.07] space-y-2.5 text-xs text-[#111111]/75">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
                  <span>
                    ساعات العمل: {business.hours} ({business.hoursStatusText})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
                  <span>الأولوية للمواعيد المؤكدة مسبقاً خاصةً في المساء ونهاية الأسبوع.</span>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Booking Form Column */}
          <div className="lg:col-span-7">
            <div className="bg-[#FFFFFF]/96 backdrop-blur-md border border-[#D4AF37]/35 rounded-3xl p-6 sm:p-8 shadow-[0_16px_44px_rgba(0,0,0,0.06)]">
              {submittedRecord ? (
                <motion.div
                  initial={prefersCalmMotion ? false : { opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.24 }}
                  className="space-y-5 text-center py-4"
                >
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FBF6E6] border border-[#D4AF37]/50 flex items-center justify-center">
                    <CheckCircle2 className="w-7 h-7 text-[#9E7711]" aria-hidden="true" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-serif text-2xl font-bold text-[#111111]">
                      تم استلام طلب موعدك بنجاح
                    </h3>
                    <p className="text-sm text-[#111111]/70 leading-relaxed max-w-md mx-auto">
                      شكراً لك {submittedRecord.clientName}. سيصلك تأكيد الموعد من {business.name}{" "}
                      لخدمة «{submittedRecord.serviceName}» يوم {submittedRecord.preferredDay}{" "}
                      الساعة {submittedRecord.preferredTime}.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <a
                      href={confirmWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        playClick();
                        triggerHaptic(8);
                      }}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#D4AF37] hover:bg-[#E6C575] text-[#0A0A0A] font-bold text-xs sm:text-sm transition-colors shadow-sm min-h-[44px]"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>أرسل تأكيداً فورياً عبر واتساب</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        triggerHaptic(6);
                        setSubmittedRecord(null);
                      }}
                      className="px-5 py-3 rounded-xl bg-[#FAF8F3] hover:bg-[#FBF6E6] border border-black/10 text-xs sm:text-sm font-semibold text-[#111111]/80 cursor-pointer min-h-[44px]"
                    >
                      إرسال طلب آخر
                    </button>
                  </div>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="booking-name"
                        className="text-xs font-semibold text-[#111111]/80 block"
                      >
                        الاسم الكريم *
                      </label>
                      <input
                        id="booking-name"
                        type="text"
                        required
                        maxLength={80}
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        placeholder="مثال: كريم حسن"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F3]/70 focus:bg-[#FFFFFF] border border-black/15 focus:border-[#D4AF37] focus:outline-none rounded-xl text-[#111111] transition-colors"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="booking-phone"
                        className="text-xs font-semibold text-[#111111]/80 block"
                      >
                        رقم الهاتف / واتساب *
                      </label>
                      <input
                        id="booking-phone"
                        type="tel"
                        required
                        dir="ltr"
                        maxLength={40}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="70 123 456"
                        className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#FAF8F3]/70 focus:bg-[#FFFFFF] border border-black/15 focus:border-[#D4AF37] focus:outline-none rounded-xl text-[#111111] text-right transition-colors"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="booking-service"
                      className="text-xs font-semibold text-[#111111]/80 block"
                    >
                      الخدمة أو الباقة المطلوبة
                    </label>
                    <select
                      id="booking-service"
                      value={serviceName}
                      onChange={(e) => setServiceName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F3]/70 focus:bg-[#FFFFFF] border border-black/15 focus:border-[#D4AF37] focus:outline-none rounded-xl text-[#111111] transition-colors"
                    >
                      {combos.length > 0 && (
                        <optgroup label="الباقات المخفّضة">
                          {serviceOptions
                            .filter((o) => o.group === "combo")
                            .map((o) => (
                              <option key={`combo-${o.value}`} value={o.value}>
                                {o.label}
                              </option>
                            ))}
                        </optgroup>
                      )}
                      <optgroup label="الخدمات الفردية">
                        {serviceOptions
                          .filter((o) => o.group === "service")
                          .map((o) => (
                            <option key={`svc-${o.value}`} value={o.value}>
                              {o.label}
                            </option>
                          ))}
                      </optgroup>
                    </select>
                  </div>

                  {/* Preferred Open Day Chips */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#111111]/80">
                      اختر اليوم المفضّل
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {openDays.map((day) => {
                        const active = preferredDay === day.labelAr;
                        return (
                          <button
                            key={day.key}
                            type="button"
                            onClick={() => {
                              playClick();
                              triggerHaptic(5);
                              setPreferredDay(day.labelAr);
                            }}
                            aria-pressed={active}
                            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                              active
                                ? "bg-[#D4AF37] border-[#D4AF37] text-[#0A0A0A] shadow-sm"
                                : "bg-[#FFFFFF] border-black/12 text-[#111111]/75 hover:border-[#D4AF37]/60"
                            }`}
                          >
                            {day.labelAr}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Preferred Time Chips */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#111111]/80">
                      اختر الوقت التقريبي
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {QUICK_TIME_SLOTS.map((slot) => {
                        const active = preferredTime === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => {
                              playClick();
                              triggerHaptic(5);
                              setPreferredTime(slot);
                            }}
                            aria-pressed={active}
                            className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                              active
                                ? "bg-[#FBF6E6] border-[#c5a028] text-[#7D5B07] font-bold"
                                : "bg-[#FFFFFF] border-black/12 text-[#111111]/70 hover:border-[#c5a028]/55"
                            }`}
                          >
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="booking-notes"
                      className="text-xs font-semibold text-[#111111]/80 block"
                    >
                      ملاحظات إضافية (اختياري)
                    </label>
                    <textarea
                      id="booking-notes"
                      rows={2}
                      maxLength={400}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="مثال: نوع التدريج المفضّل أو أي تفاصيل أخرى..."
                      className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F3]/70 focus:bg-[#FFFFFF] border border-black/15 focus:border-[#D4AF37] focus:outline-none rounded-xl text-[#111111] transition-colors"
                    />
                  </div>

                  {errorMsg && (
                    <div
                      role="alert"
                      className="px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700"
                    >
                      {errorMsg}
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-b from-[#E7C660] to-[#C69C2B] hover:from-[#F2D578] hover:to-[#D4AF37] text-[#0A0A0A] font-bold text-sm shadow-[0_10px_24px_rgba(212,175,55,0.28)] transition-all cursor-pointer disabled:opacity-60 min-h-[48px]"
                    >
                      <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{submitting ? "جاري إرسال الطلب..." : "إرسال طلب الموعد"}</span>
                    </button>

                    <a
                      href={buildWhatsAppUrl(business)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        playClick();
                        triggerHaptic(8);
                      }}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#FAF8F3] hover:bg-[#FBF6E6] border border-[#D4AF37]/45 text-[#7D5B07] font-bold text-xs sm:text-sm transition-colors min-h-[48px] whitespace-nowrap"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>حجز سريع عبر واتساب</span>
                    </a>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </DepthReveal3D>
    </section>
  );
}
