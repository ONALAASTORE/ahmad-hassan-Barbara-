import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Award, Shield, Check, Sparkles, TrendingUp, HelpCircle, Gift, Compass } from "lucide-react";
import { Language } from "../types";

interface LoyaltyTierModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  currentPoints: number;
  currentTier: string;
}

export default function LoyaltyTierModal({
  isOpen,
  onClose,
  lang,
  currentPoints,
  currentTier,
}: LoyaltyTierModalProps) {
  const isAr = lang === "ar";

  // Tier structural details
  const TIER_DATA = [
    {
      id: "bronze",
      nameEn: "Bronze Lounge Member",
      nameAr: "عضوية البرونز الكلاسيكية",
      pointsEn: "0 - 59 Pts",
      pointsAr: "٠ - ٥٩ نقطة",
      minPoints: 0,
      color: "from-amber-700/30 to-amber-900/30 text-amber-500 border-amber-800/40",
      accentColor: "#b45309",
      perksEn: [
        "1x Point accumulation on all signature haircuts and premium shaves",
        "Full dashboard access to view loyalty, rewards, and booking statistics",
        "Complimentary Lebanese Espresso or premium tea during every booking"
      ],
      perksAr: [
        "كسب نقطة واحدة لكل ١٠ دولار يتم إنفاقها تلقائياً على كل حلاقة وتصفيف",
        "لوحة تحكّم كاملة لمتابعة المكافآت وحقيبة حجوزاتك على المنصة",
        "قهوة لبنانية فاخرة أو شاي دافئ مجاني في كل زيارة"
      ]
    },
    {
      id: "gold",
      nameEn: "Gold Status",
      nameAr: "ترقية النخبة الذهبية",
      pointsEn: "60 - 149 Pts",
      pointsAr: "٦٠ - ١٤٩ نقطة",
      minPoints: 60,
      color: "from-[#D4AF37]/20 to-amber-500/20 text-[#D4AF37] border-[#D4AF37]/40",
      accentColor: "#D4AF37",
      perksEn: [
        "1.1x Accelerated point accumulation on salon bookings",
        "5% Exclusive discount code on all physical styling products (Gels, Waxes, Oils)",
        "Priority Booking lane with advance scheduling options (up to 4 weeks)",
        "Free hot-oil herbal vaporizer beard treatment on demand"
      ],
      perksAr: [
        "مضاعف نقاط ١.١x لتجميع أسرع عند كل حجز مفعّل",
        "خصم حركي ٥% على منتجات العناية باللحية أو جل إليجانس وبلاك جل الأصلي",
        "حجوزات عاجلة ذات أولوية حتى ٤ أسابيع مقدماً",
        "حمام مناشف عشبية وبخار تلطيف اللحية مجاناً عند الطلب"
      ]
    },
    {
      id: "platinum",
      nameEn: "VIP Platinum Elite",
      nameAr: "بلاتينيوم النخبة الفاخرة",
      pointsEn: "150 - 299 Pts",
      pointsAr: "١٥٠ - ٢٩٩ نقطة",
      minPoints: 150,
      color: "from-teal-500/20 to-emerald-600/20 text-emerald-400 border-emerald-500/30",
      accentColor: "#10b981",
      perksEn: [
        "1.25x Elite point multiplier to rack up cashback rewards even quicker",
        "10% Discount storewide on styling products and beard premium wax sets",
        "Dedicated VIP Scheduler lane directly through a private scheduling hotline",
        "Included annual complimentary deluxe scalp-nourishment head massage"
      ],
      perksAr: [
        "مضاعف مكافآت سريع ١.٢٥x لجمع النقاط واستبدال كاش باك مضاعف",
        "خصم ١٠% على كافة مستحضرات تصفيف صالون أحمد حسن الملكية",
        "قناة تواصل عاجلة مخصصة لجدولة مواعيد الطوارئ وحجز الأولويات",
        "جلسة مساج لفروة الرأس وتغذية بصيلات الشعر واللحية مجاناً سنوياً"
      ]
    },
    {
      id: "diamond",
      nameEn: "Royal Diamond Legend",
      nameAr: "أسطورة الدايموند الملكية",
      pointsEn: "300+ Pts",
      pointsAr: "+٣٠٠ نقطة",
      minPoints: 300,
      color: "from-blue-600/20 to-purple-600/20 text-indigo-300 border-indigo-400/40 animate-pulse",
      accentColor: "#6366f1",
      perksEn: [
        "1.5x Ultimate booster accumulation speed - absolute highest priority level",
        "15% Discount on all grooming packages, wax tubs, and client self-care kits",
        "Guaranteed emergency squeeze-in appointments directly from Master Ahmad",
        "Complimentary hot-towel facial mask + premium 24K Gold luxury beard oil upgrade",
        "Receive a physical custom 'Ahmad Hassan Barbershop Patron Guild' card"
      ],
      perksAr: [
        "سرعة قصوى ١.٥x لمضاعفة كسب نقاط الجوائز على كافة الخدمات",
        "خصم ١٥% شامل في المتجر وعلى باقات المناسبات الفخمة للعرسان والشباب",
        "حجوزات طارئة مضمونة من المعلم أحمد حسن شخصياً حتى في أيام الضغط",
        "قناع بخار علاجي متكامل + ترقية مجانية لزيت إكسير الذهب عيار ٢٤ الملكي للحية",
        "بطاقة حقيقية حصرية 'أحمد حسن راعي الصالون الملكي' للتقديم الفوري بالفرع"
      ]
    }
  ];

  // Calculate tier placement and roadmap
  const getCurrentTierIndex = () => {
    if (currentPoints >= 300) return 3;
    if (currentPoints >= 150) return 2;
    if (currentPoints >= 60) return 1;
    return 0;
  };

  const currentTierIndex = getCurrentTierIndex();
  const nextTierData = currentTierIndex < 3 ? TIER_DATA[currentTierIndex + 1] : null;
  const pointsToNext = nextTierData ? nextTierData.minPoints - currentPoints : 0;

  // Render the roadmap node status
  const getNodeStatus = (index: number) => {
    if (index < currentTierIndex) return "completed";
    if (index === currentTierIndex) return "active";
    return "locked";
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
          id="loyalty-tier-modal-portal"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 backdrop-blur-md"
            onClick={onClose}
            id="loyalty-tier-backdrop"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: "spring", duration: 0.5 }}
            className="relative w-full max-w-3xl bg-zinc-950 border border-white/10 rounded-3xl overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.9)] flex flex-col z-10 max-h-[90vh]"
            id="loyalty-tier-container"
          >
            {/* Header */}
            <div className="p-6 border-b border-white/10 flex items-center justify-between bg-zinc-900/60">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37]">
                  <Award className="w-5.5 h-5.5 animate-pulse" />
                </div>
                <div className="text-left">
                  <h3 className="text-lg font-black text-white uppercase tracking-wider font-sans">
                    {isAr ? "مزايا وامتيازات رتب العضوية" : "Loyalty Tier Benefits"}
                  </h3>
                  <p className="text-[10px] text-[#D4AF37] font-mono uppercase tracking-widest leading-none mt-1">
                    {isAr ? "نادي النخبة لأحمد حسن" : "AHMAD HASSAN EXQUISITE CLUB"}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 text-white/50 hover:text-white hover:bg-white/5 rounded-full border border-white/5 hover:border-white/20 transition-all cursor-pointer"
                id="close-loyalty-modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="p-6 md:p-8 space-y-8 overflow-y-auto flex-1">
              {/* CURRENT POSITION HERO AND MILESTONE STATUS */}
              <div className="bg-gradient-to-r from-zinc-900 to-black border border-white/10 rounded-2xl p-5 md:p-6 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
                <div className="absolute right-0 top-0 w-32 h-32 bg-[#D4AF37]/5 rounded-full blur-3xl" />
                <div className="text-left space-y-1 z-10 w-full md:w-auto">
                  <span className="text-[9px] font-mono text-[#D4AF37] uppercase tracking-widest block">
                    {isAr ? "رتبتك الحالية وتوازنك" : "CURRENT CLUB STANDING"}
                  </span>
                  <h4 className="text-2xl font-black text-white tracking-wide uppercase">
                    {currentTier}
                  </h4>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="px-3 py-1 rounded bg-[#D4AF37]/10 border border-[#D4AF37]/20 text-xs font-mono font-bold text-[#D4AF37]">
                      {currentPoints} {isAr ? "نقطة ولاء" : "Loyalty Points"}
                    </div>
                    {nextTierData ? (
                      <span className="text-[11px] text-white/50 font-mono">
                        {isAr
                          ? `تحتاج لـ ${pointsToNext} نقطة لتصل إلى ${nextTierData.nameAr}`
                          : `Need ${pointsToNext} more pts to reach ${nextTierData.nameEn}`}
                      </span>
                    ) : (
                      <span className="text-[11px] text-green-400 font-mono flex items-center gap-1 font-semibold">
                        <Sparkles className="w-3.5 h-3.5 animate-spin" />
                        {isAr
                          ? "أنت في أعلى رتب الصالون الملكية المتاحة!"
                          : "You are at the pinnacle Legendary Tier!"}
                      </span>
                    )}
                  </div>
                </div>

                {/* Progress bar and small dynamic indicator */}
                <div className="w-full md:w-[220px] bg-black/40 border border-white/5 rounded-xl p-3 text-center">
                  <span className="text-[9px] font-mono text-white/40 uppercase block mb-1">
                    {isAr ? "مستوى الرتبة التالية" : "MILESTONE SPEED"}
                  </span>
                  {nextTierData ? (
                    <div className="space-y-1.5">
                      <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden border border-white/5">
                        <div
                          className="bg-gradient-to-r from-[#D4AF37] to-amber-400 h-full rounded-full transition-all duration-1000"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.round(
                                (currentPoints / nextTierData.minPoints) * 100
                              )
                            )}%`,
                          }}
                        />
                      </div>
                      <div className="flex justify-between text-[9px] font-mono text-white/40">
                        <span>{isAr ? "الترقي" : "Progress"}</span>
                        <span>
                          {Math.min(
                            100,
                            Math.round((currentPoints / nextTierData.minPoints) * 100)
                          )}
                          %
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs font-mono text-[#D4AF37] font-bold py-1 uppercase tracking-wider flex items-center justify-center gap-1.5">
                      <Award className="w-4 h-4 animate-bounce" />
                      <span>{isAr ? "مكتمل %100" : "100% MAXIMUM LEVEL"}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* ROADMAP / TRANSITION TIMELINE FLOW */}
              <div className="space-y-4">
                <h5 className="text-[11px] font-mono font-bold text-[#D4AF37] text-left uppercase tracking-widest flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#D4AF37]" />
                  <span>{isAr ? "خارطة طريق نادي النخبة" : "YOUR LOYALTY TIER ROADMAP"}</span>
                </h5>

                {/* Horizontal flow line logic */}
                <div className="relative pt-6 pb-4 px-4 bg-zinc-950 border border-white/5 rounded-2xl overflow-hidden shadow-inner">
                  <div className="absolute top-[44px] left-8 right-8 h-1 bg-white/10 z-0 rounded" />
                  
                  {/* Glowing completed progress line inside timeline */}
                  <div 
                    className="absolute top-[44px] left-8 h-1 bg-gradient-to-r from-amber-700 via-[#D4AF37] to-emerald-500 z-0 rounded transition-all duration-1000 origin-left"
                    style={{
                      width: 
                        currentTierIndex === 0 ? "10%" :
                        currentTierIndex === 1 ? "40%" :
                        currentTierIndex === 2 ? "74%" : "90%"
                    }}
                  />

                  <div className="grid grid-cols-4 relative z-10">
                    {TIER_DATA.map((tier, idx) => {
                      const status = getNodeStatus(idx);
                      const isCompleted = status === "completed";
                      const isActive = status === "active";

                      return (
                        <div key={tier.id} className="flex flex-col items-center text-center">
                          {/* Inner Circle Indicator */}
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-500 ${
                              isCompleted
                                ? "bg-amber-500 border-amber-600 text-black shadow-[0_0_15px_rgba(245,158,11,0.4)]"
                                : isActive
                                ? "bg-black border-[#D4AF37] text-[#D4AF37] shadow-[0_0_20px_rgba(212,175,55,0.6)] scale-110"
                                : "bg-zinc-900 border-white/10 text-white/30"
                            }`}
                          >
                            {isCompleted ? (
                              <Check className="w-4 h-4 stroke-[3]" />
                            ) : isActive ? (
                              <Sparkles className="w-4 h-4 text-[#D4AF37] animate-pulse" />
                            ) : (
                              <span className="text-[10px] font-mono font-bold leading-none">{idx + 1}</span>
                            )}
                          </div>

                          {/* Tier Title Label */}
                          <h6
                            className={`text-[10px] md:text-xs font-sans font-bold uppercase mt-3 tracking-tight ${
                              isActive ? "text-[#D4AF37]" : isCompleted ? "text-white" : "text-white/40"
                            }`}
                          >
                            {isAr ? tier.nameAr.replace(/عضوية |ترقية |بلاتينيوم |أسطورة /, "") : tier.nameEn.replace(" Member", "").replace(" Status", "").replace(" Elite", "").replace(" Legend", "")}
                          </h6>

                          {/* Points Target Label */}
                          <span className="text-[9px] font-mono text-white/30 mt-1 block">
                            {isAr ? tier.pointsAr : tier.pointsEn}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* DETAILED PERKS LIST BY TIERS */}
              <div className="space-y-4 pt-2">
                <h5 className="text-[11px] font-mono font-bold text-[#D4AF37] text-left uppercase tracking-widest flex items-center gap-2">
                  <Compass className="w-4 h-4 text-[#D4AF37]" />
                  <span>{isAr ? "تفاصيل المزايا والجوائز لكل فئة" : "DETAILED TIER BENEFIT SCHEMES"}</span>
                </h5>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {TIER_DATA.map((tier, idx) => {
                    const isMyTier = idx === currentTierIndex;
                    const perks = isAr ? tier.perksAr : tier.perksEn;

                    return (
                      <div
                        key={tier.id}
                        className={`bg-zinc-900/50 border rounded-2xl p-5 text-left relative overflow-hidden transition-all duration-300 ${
                          isMyTier
                            ? "border-[#D4AF37] shadow-[0_8px_30px_rgba(212,175,55,0.06)] bg-gradient-to-b from-zinc-900 to-black/80"
                            : "border-white/10 opacity-70 hover:opacity-100 hover:border-white/20"
                        }`}
                        id={`tier-benefit-card-${tier.id}`}
                      >
                        {/* Current Active Badge Overlay */}
                        {isMyTier && (
                          <div className="absolute top-0 right-0 bg-[#D4AF37] text-black text-[8px] font-mono font-black uppercase px-2.5 py-1 rounded-bl-lg tracking-wider">
                            {isAr ? "رتبتك الحالية" : "Active Standing"}
                          </div>
                        )}

                        <div className="flex items-center gap-2.5 mb-3">
                          <span
                            className={`text-[8px] font-mono uppercase font-black px-2.5 py-1 border rounded-lg ${tier.color}`}
                          >
                            {isAr ? tier.pointsAr : tier.pointsEn}
                          </span>
                          <h6 className="text-[13px] font-bold text-white uppercase tracking-wider">
                            {isAr ? tier.nameAr : tier.nameEn}
                          </h6>
                        </div>

                        {/* List of Perks */}
                        <ul className="space-y-2 mt-4" id={`perks-list-${tier.id}`}>
                          {perks.map((perk, pIdx) => (
                            <li key={pIdx} className="flex items-start gap-2 text-xs text-white/70">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] mt-1.5 flex-shrink-0" />
                              <span className="leading-relaxed text-[11px] font-light">{perk}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Sticky Footer */}
            <div className="p-4 bg-zinc-900/90 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
              <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest flex items-center gap-1.5">
                <Gift className="w-3.5 h-3.5 text-[#D4AF37]" />
                {isAr
                  ? "يتم تحديث الرتب والامتيازات ديناميكياً بناءً على توازن نقاطك"
                  : "Statuses update dynamically on payment checkout and bookings"}
              </span>
              <button
                onClick={onClose}
                className="w-full sm:w-auto px-5 py-2.5 bg-[#D4AF37] hover:bg-amber-500 text-black font-extrabold text-[11px] uppercase tracking-wider rounded-xl transition-all duration-300 shadow-md cursor-pointer active:scale-95"
              >
                {isAr ? "فهمت ذلك، شكراً" : "Got it, Thanks!"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
