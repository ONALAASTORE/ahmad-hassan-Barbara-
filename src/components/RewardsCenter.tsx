import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Award, Gift, Calendar, Check, AlertTriangle, Sparkles, 
  Tv, Play, CheckCircle2, Share2, Coins, History, Users, 
  Cake, Hourglass, Star, ArrowRight, ToggleLeft, ToggleRight, Copy, Info
} from "lucide-react";
import { Language, RewardItem } from "../types";
import LoyaltyTierModal from "./LoyaltyTierModal";

interface RewardsCenterProps {
  lang: Language;
  userProfile: any;
  setUserProfile: React.Dispatch<React.SetStateAction<any>>;
  bookings: any[];
  reviews: any[];
}

export default function RewardsCenter({
  lang,
  userProfile,
  setUserProfile,
  bookings,
  reviews
}: RewardsCenterProps) {
  // Local active states
  const [adCountToday, setAdCountToday] = useState(() => {
    return userProfile.adCount || 0;
  });
  const [isAdPlaying, setIsAdPlaying] = useState(false);
  const [adSecondsLeft, setAdSecondsLeft] = useState(10);
  const [activeAdText, setActiveAdText] = useState("");
  const [adPointsCollected, setAdPointsCollected] = useState(0);
  
  // Promotion simulated state (active 2x points multiplier)
  const [doublePointsPromo, setDoublePointsPromo] = useState(false);
  
  // Referral entry state
  const [referralInput, setReferralInput] = useState("");
  const [referralStatus, setReferralStatus] = useState<"none" | "success" | "error">("none");
  const [copiedCode, setCopiedCode] = useState(false);
  
  // Selected reward tab
  const [rewardsSubTab, setRewardsSubTab] = useState<"rewards" | "ads" | "profile">("rewards");

  // Loyalty Tier Benefits Modal State
  const [isTierModalOpen, setIsTierModalOpen] = useState(false);

  // Dynamic values
  const currentPoints = userProfile.points || 0;
  const totalEarned = userProfile.totalPointsEarned || (currentPoints + 120);
  const customRefCode = userProfile.name 
    ? `AH-${userProfile.name.toUpperCase().replace(/\s+/g, "-")}-${userProfile.points + 10}`
    : "AH-GUEST-777";

  // List of history logs with fallbacks
  const pointsHistory = userProfile.history || [
    { id: "h1", type: "earned", amount: 25, reasonEn: "Initial VIP Welcome Bonus", reasonAr: "هدية ترحيبية بالانضمام للرتب الملكية", date: "2026-06-10" },
    { id: "h2", type: "earned", amount: 20, reasonEn: "Star Review Bonus", reasonAr: "مكافأة كتابة تقييم 5 نجوم", date: "2026-06-12" }
  ];

  // Claimed cashback credits
  const claimedCredits = userProfile.claimedCredits || [];

  // Sync state back to core userProfile on changes
  useEffect(() => {
    setUserProfile((prev: any) => ({
      ...prev,
      adCount: adCountToday,
      history: pointsHistory,
      claimedCredits: claimedCredits,
      totalPointsEarned: Math.max(totalEarned, prev.totalPointsEarned || 0)
    }));
  }, [adCountToday, pointsHistory, claimedCredits]);

  // Handle manual points modification
  const addPointsWithLog = (amount: number, reasonEn: string, reasonAr: string) => {
    const actAmount = doublePointsPromo ? amount * 2 : amount;
    const finalReasonEn = doublePointsPromo ? `[2X PROMO] ${reasonEn}` : reasonEn;
    const finalReasonAr = doublePointsPromo ? `[عروض مضاعفة] ${reasonAr}` : reasonAr;

    setUserProfile((prev: any) => {
      const nextPoints = prev.points + actAmount;
      const nextTotal = (prev.totalPointsEarned || totalEarned) + actAmount;
      
      // Determine VIP Level
      let nextTier = "Bronze Lounge Member";
      if (nextPoints >= 300) nextTier = "Royal Diamond Legend";
      else if (nextPoints >= 150) nextTier = "VIP Platinum Elite";
      else if (nextPoints >= 60) nextTier = "Gold Status";

      // Add history item
      const newHistoryItem = {
        id: "hst_" + Math.random().toString(36).substr(2, 9),
        type: "earned",
        amount: actAmount,
        reasonEn: finalReasonEn,
        reasonAr: finalReasonAr,
        date: new Date().toISOString().split("T")[0]
      };

      return {
        ...prev,
        points: nextPoints,
        totalPointsEarned: nextTotal,
        tier: nextTier,
        history: [newHistoryItem, ...(prev.history || pointsHistory)]
      };
    });
  };

  // Simulated Video Ads Engine
  const adPhrases = [
    { en: "Stylist Ahmad's Precision Scissors are ready for your next cut...", ar: "مقص الدقة من المعلم أحمد جاهز لقصة شعرك التالية..." },
    { en: "Nourish your beard with Moroccan Royal 24K Gold Elixir oil...", ar: "غذِّ لحيتك بزيت إكسير الذهب المغربي عيار 24 الملكي..." },
    { en: "Instant grey cover finish with Elegance Plus Black Gel ($4 only!)", ar: "تغطية فورية مثالية للشيب مع جل إليجانس بلس أسود بقيمة 4$ فقط!" },
    { en: "Relax with hot towel herbal vaporizers and steam facial masks...", ar: "استمتع بمناشف البخار الساخنة والأقراص العشبية المرطبة للوجه..." },
    { en: "Unpack executive barber hospitality right here on Main Coast Road Jadra...", ar: "استمتع بأصول الضيافة اللبنانية الكلاسيكية في الطريق الساحلي في جدرا..." }
  ];

  const handleStartAd = () => {
    if (isAdPlaying) return;
    setIsAdPlaying(true);
    setAdSecondsLeft(10);
    setActiveAdText(adPhrases[0][lang]);

    const interval = setInterval(() => {
      setAdSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsAdPlaying(false);
          // Credit point
          const gained = 1;
          addPointsWithLog(gained, "Completed Video Advertisement Watch", "مشاهدة إعلان فيديو مروّج بالكامل");
          setAdCountToday(prevCount => prevCount + 1);
          setAdPointsCollected(p => p + (doublePointsPromo ? 2 : 1));
          alert(lang === "ar" 
            ? `تهانينا! لقد شاهدت الإعلان وحصلت على +${doublePointsPromo ? 2 : 1} نقاط مكافأة!` 
            : `Splendid! You have watched the entire ad and gained +${doublePointsPromo ? 2 : 1} Loyalty Points!`);
          return 0;
        }
        // Rotate phrase on tick
        if (prev % 2 === 0) {
          const randomIndex = Math.floor(Math.random() * adPhrases.length);
          setActiveAdText(adPhrases[randomIndex][lang]);
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Cashback Conversion Packs
  const CASH_REDEEM_PACKS = [
    { id: "cash_1usd", titleEn: "$1.00 Cashback Credit", titleAr: "رصيد بقيمة 1 دولار", cost: 100, credit: 1 },
    { id: "cash_5usd", titleEn: "$5.00 Silver Cashback Voucher", titleAr: "قسيمة فضية بقيمة 5 دولارات", cost: 500, credit: 5 },
    { id: "cash_10usd", titleEn: "$10.00 Royal Diamond Voucher", titleAr: "قسيمة ملكية بقيمة 10 دولارات", cost: 1000, credit: 10 }
  ];

  const handleRedeemCashpack = (pack: typeof CASH_REDEEM_PACKS[0]) => {
    if (currentPoints < pack.cost) {
      alert(lang === "ar" 
        ? `تحتاج إلى ${pack.cost - currentPoints} نقاط إضافية لفتح هذا العطاء.` 
        : `Insufficent balance. You need ${pack.cost - currentPoints} more points for this credit pack.`);
      return;
    }

    const uniqueCode = `REWARD-${pack.credit}USD-${Math.random().toString(36).toUpperCase().substr(2, 6)}`;
    
    setUserProfile((prev: any) => {
      const nextPoints = prev.points - pack.cost;
      
      const newHistoryItem = {
        id: "hst_" + Math.random().toString(36).substr(2, 9),
        type: "spent",
        amount: -pack.cost,
        reasonEn: `Redeemed ${pack.titleEn}`,
        reasonAr: `استبدال ${pack.titleAr}`,
        date: new Date().toISOString().split("T")[0]
      };

      const newCreditCode = {
        code: uniqueCode,
        value: pack.credit,
        date: new Date().toISOString().split("T")[0],
        used: false,
        titleEn: pack.titleEn,
        titleAr: pack.titleAr
      };

      return {
        ...prev,
        points: nextPoints,
        history: [newHistoryItem, ...(prev.history || pointsHistory)],
        claimedCredits: [newCreditCode, ...(prev.claimedCredits || claimedCredits)]
      };
    });

    alert(lang === "ar" 
      ? `رائع! تم خصم ${pack.cost} نقطة بنجاح وتوليد قسيمة الكاش باك: ${uniqueCode}` 
      : `Success! Redeemed ${pack.cost} points. Your discount credit is generated: ${uniqueCode}`);
  };

  // Birthday claims
  const handleClaimBirthdayReward = () => {
    if (userProfile.claimedBirthday) {
      alert(lang === "ar" ? "لقد حصلت بالفعل على هدية عيد ميلادك السنوية!" : "You have already claimed this year's birthday loyalty booster!");
      return;
    }

    setUserProfile((prev: any) => ({
      ...prev,
      claimedBirthday: true
    }));

    addPointsWithLog(20, "Complementary Birthday Luxury Gift", "هدية ذكرى ميلادك السعيدة من المعلم");
    alert(lang === "ar" ? "عيد ميلاد سعيد! تمت إضافة +20 نقطة إلى رصيدك." : "Happy Birthday from Stylist Ahmad! +20 Points have been injected.");
  };

  // Referral Submit
  const handleApplyReferral = (e: React.FormEvent) => {
    e.preventDefault();
    if (!referralInput.trim()) return;

    if (referralInput === customRefCode) {
      alert(lang === "ar" ? "لا يمكنك إدخال رمز الإحالة الخاص بك!" : "You cannot apply your own referral link!");
      setReferralStatus("error");
      return;
    }

    if (userProfile.hasAppliedReferral) {
      alert(lang === "ar" ? "لقد قمت بإحالة مسبقة بالفعل!" : "You have already claimed a welcome invitation coupon!");
      setReferralStatus("error");
      return;
    }

    // Process valid referral
    setUserProfile((prev: any) => ({
      ...prev,
      hasAppliedReferral: true
    }));

    addPointsWithLog(25, "Applied Invitation Referral Code", "رصيد دعوة إحالة صديق ناجحة");
    setReferralStatus("success");
    setReferralInput("");
    alert(lang === "ar" ? "مبارك! تم تفعيل كود الدعوة بنجاح وحصلت على +25 نقطة!" : "Fantastic! Applied invitation successfully and credited +25 Points!");
  };

  // Copy code simulation
  const handleCopyCode = () => {
    navigator.clipboard.writeText(customRefCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // Gamification achievements unlock status
  const achievements = [
    {
      id: "join",
      titleEn: "Vanguard Groomsman",
      titleAr: "بطل الانضمام الأول",
      descEn: "Initialize your premium client profile",
      descAr: "إنشاء حسابك الرقمي في المنصة بنجاح",
      unlocked: true,
      reward: "+10 Pts"
    },
    {
      id: "ad_watcher",
      titleEn: "Ad Connoisseur",
      titleAr: "خبير الإعلانات المخلص",
      descEn: "Watch 5 promotional video ads (Complete)",
      descAr: "شاهد 5 إعلانات ترويجية بالكامل",
      unlocked: adCountToday >= 5,
      reward: "+15 Pts Logo Booster",
      progress: `${Math.min(5, adCountToday)}/5`
    },
    {
      id: "first_booking",
      titleEn: "Groom Dedicated",
      titleAr: "بصمة العميل الوفي",
      descEn: "Complete 1 or more salon bookings",
      descAr: "حجز موعد حلاقة متميز مؤكد",
      unlocked: bookings.length > 0,
      reward: "Unlocked Rank"
    },
    {
      id: "reviewer",
      titleEn: "Brand Voice Ambassador",
      titleAr: "سفير المنصة اللامع",
      descEn: "Submit a verified customer experience review",
      descAr: "إرسال تقييم حقيقي 5 نجوم للصالون",
      unlocked: reviews.length > 0,
      reward: "+20 Pts Boomer"
    }
  ];

  // Calculate current tier milestones
  const getSubMilestone = () => {
    if (currentPoints < 60) return { title: lang === "ar" ? "مستوى الذهب" : "Gold Status", cost: 60 };
    if (currentPoints < 150) return { title: lang === "ar" ? "مستوى البلاتينيوم VIP" : "VIP Platinum Elite", cost: 150 };
    return { title: lang === "ar" ? "مستوى دايموند الملكي" : "Royal Diamond Legend", cost: 300 };
  };

  const nextMilestone = getSubMilestone();
  const progressRatio = Math.min(100, Math.floor((currentPoints / nextMilestone.cost) * 100));

  return (
    <div className="py-8 px-4 max-w-7xl mx-auto text-white" id="rewards-center-main">
      
      {/* Header and Banner */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/30 mb-3 text-[10px] md:text-xs font-mono font-bold uppercase tracking-widest text-[#D4AF37]">
          <Coins className="w-4 h-4 text-[#D4AF37]" />
          <span>{lang === "ar" ? "نادي مكافآت النخبة" : "Ahmad Hassan - Rewards Club"}</span>
        </div>
        <h2 className="font-sans text-3xl font-extrabold text-[#D4AF37] tracking-wider uppercase">
          {lang === "ar" ? "مركز الجوائز والمكافآت الرقمي" : "REWARDS & LOYALTY PORTAL"}
        </h2>
        <span className="text-xs font-mono text-white/50 tracking-[0.3em] uppercase block mt-1">
          {lang === "ar" ? "احصد النقاط عبر المشاهدة والحجز واستبدلها بخصومات حقيقية" : "EARN VALUE POINTS EVERY VISIT • REDEEM CASHBACK INSTANTLY"}
        </span>
        <div className="w-24 h-1 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent mx-auto mt-4" />
      </div>

      {/* ADMIN CONTROL FOR DOUBLE POINTS MULTIPLIER */}
      <div className="bg-zinc-950/80 border border-amber-500/20 rounded-3xl p-4 md:p-6 mb-8 max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3.5 text-left">
          <div className="w-10 h-10 bg-amber-500/10 rounded-full flex items-center justify-center text-amber-400">
            <Sparkles className="w-5 h-5 animate-bounce-slow" />
          </div>
          <div>
            <h4 className="text-xs font-black uppercase tracking-widest text-amber-400">
              {lang === "ar" ? "محاكي لوحة العروض الترويجية النشطة" : "ADMIN SIMULATION SYSTEM"}
            </h4>
            <p className="text-[11px] text-white/60 leading-relaxed font-light mt-0.5">
              {lang === "ar" 
                ? "قم بتفعيل عرض (ساعات الفخامة المضاعفة) لاختبار وتجربة كسب النقاط بنسبة 2x!" 
                : "Toggle 'Double Points Hour' to simulate active business promotion multipliers! All rewards double."}
            </p>
          </div>
        </div>

        <button 
          onClick={() => setDoublePointsPromo(!doublePointsPromo)}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-mono font-bold transition-all ${
            doublePointsPromo 
              ? "bg-amber-500 text-black shadow-lg shadow-amber-500/20" 
              : "bg-zinc-900 border border-white/10 text-white/70 hover:text-white"
          }`}
        >
          {doublePointsPromo ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
          <span>{doublePointsPromo ? "2X PROMO ACTIVE" : "ENABLE 2X MULTIPLIER"}</span>
        </button>
      </div>

      {/* Grid Layout: Left Column Balance/Nav, Right dynamic screens */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Side: Summary and Sub Navigation */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Main Account Balance card */}
          <div className="bg-zinc-900/90 border border-white/10 rounded-3xl p-6 shadow-xl relative overflow-hidden text-left">
            <div className="absolute right-0 top-0 w-24 h-24 bg-[#D4AF37]/5 rounded-full blur-2xl" />
            
            <div className="flex justify-between items-center mb-4">
              <span className="text-[9px] font-mono uppercase tracking-widest text-white/40">{lang === "ar" ? "رصيدك الحالي" : "Gold Wallet"}</span>
              <button
                id="rewards-tier-benefits-trigger"
                onClick={() => setIsTierModalOpen(true)}
                className="group relative flex items-center gap-1.5 px-3 py-1 bg-[#D4AF37]/10 hover:bg-[#D4AF37]/25 active:scale-95 text-[#D4AF37] border border-[#D4AF37]/30 hover:border-[#D4AF37]/60 rounded-full font-mono text-[10px] font-black uppercase transition-all cursor-pointer shadow-lg animate-fade-in"
                title={lang === "ar" ? "اضغط لعرض المزايا وخارطة الطريق" : "Click to view benefits & roadmap"}
              >
                <Award className="w-3 h-3 text-[#D4AF37] animate-pulse" />
                <span>{userProfile.tier}</span>
              </button>
            </div>

            <div className="flex items-baseline gap-1.5">
              <span className="text-5xl font-black text-white font-mono leading-none tracking-tight">
                {currentPoints}
              </span>
              <span className="text-sm font-mono text-[#D4AF37] uppercase font-bold">PTS</span>
            </div>

            {/* Next Level Indicator progress */}
            <div 
              id="rewards-progress-roadmap-trigger"
              onClick={() => setIsTierModalOpen(true)}
              className="mt-6 space-y-2 cursor-pointer group bg-white/0 hover:bg-white/5 p-2 -mx-2 rounded-xl border border-transparent hover:border-white/5 transition-all text-left"
              title={lang === "ar" ? "اضغط لعرض خارطة الطريق والجوائز" : "Click to view roadmap & rewards info"}
            >
              <div className="flex justify-between text-[11px] font-mono text-white/50">
                <span className="group-hover:text-[#D4AF37] transition-colors">{lang === "ar" ? "رتبة النخبة التالية" : "Next Milestone"}</span>
                <span className="text-white font-bold group-hover:text-[#D4AF37] transition-colors">{nextMilestone.title} ({nextMilestone.cost} pts)</span>
              </div>
              <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden border border-white/5">
                <div 
                  className="bg-gradient-to-r from-[#D4AF37] to-amber-400 h-full rounded-full transition-all duration-1000"
                  style={{ width: `${progressRatio}%` }}
                />
              </div>
              <div className="flex justify-between items-center text-[10px] font-mono">
                <span className="text-[#D4AF37] underline opacity-0 group-hover:opacity-100 transition-opacity">
                  {lang === "ar" ? "عرض الخريطة" : "View Roadmap"}
                </span>
                <span className="text-[#D4AF37] block font-medium">
                  {progressRatio}% {lang === "ar" ? "مكتمل" : "Completed"}
                </span>
              </div>
            </div>

            <div className="border-t border-white/5 pt-4 mt-5 flex justify-between items-center text-[10px] text-white/40 font-mono text-left">
              <span>{lang === "ar" ? "مجموع ما كسبت:" : "Total Points Earned:"}</span>
              <span className="text-white font-bold">{totalEarned} pts</span>
            </div>
          </div>

          {/* Quick Submenu */}
          <div className="bg-black/60 border border-white/10 rounded-2xl p-4 space-y-1 text-left">
            <button
              onClick={() => setRewardsSubTab("rewards")}
              className={`w-full py-3 px-4 rounded-xl flex items-center justify-between text-xs font-bold transition-all uppercase tracking-wider ${
                rewardsSubTab === "rewards" 
                ? "bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20" 
                : "text-white/60 hover:text-white"
              }`}
            >
              <div className="flex items-center gap-2">
                <Gift className="w-4 h-4" />
                <span>{lang === "ar" ? "استبدال الكاش باك" : "Redeem Cashback"}</span>
              </div>
              <ArrowRight className="w-3 h-3" />
            </button>

            <button
              onClick={() => setRewardsSubTab("ads")}
              className={`w-full py-3 px-4 rounded-xl flex items-center justify-between text-xs font-bold transition-all uppercase tracking-wider ${
                rewardsSubTab === "ads" 
                ? "bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20" 
                : "text-white/60 hover:text-white"
              }`}
            >
              <div className="flex items-center gap-2">
                <Tv className="w-4 h-4" />
                <span>{lang === "ar" ? "مشاهدة إعلانات ونقاط" : "Watch Ads Hub"}</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <ArrowRight className="w-3 h-3" />
              </div>
            </button>

            <button
              onClick={() => setRewardsSubTab("profile")}
              className={`w-full py-3 px-4 rounded-xl flex items-center justify-between text-xs font-bold transition-all uppercase tracking-wider ${
                rewardsSubTab === "profile" 
                ? "bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20" 
                : "text-white/60 hover:text-white"
              }`}
            >
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                <span>{lang === "ar" ? "الإحالات والمهام" : "Gamify & Friends"}</span>
              </div>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {/* Business Goal Info */}
          <div className="bg-zinc-950 p-4 border border-white/5 rounded-2xl text-[11px] text-white/55 leading-relaxed text-left font-light">
            <div className="flex items-center gap-1.5 text-[#D4AF37] mb-2 font-mono font-bold uppercase text-[10px]">
              <Info className="w-3.5 h-3.5" />
              <span>{lang === "ar" ? "كيف تكسب النقاط؟" : "Point Accruals Guide"}</span>
            </div>
            {lang === "ar" ? (
              <ul className="space-y-1.5 list-disc pl-4">
                <li>حجز المواعيد: كسب 1 نقطة لكل 10 دولارات تنفقها تلقائياً.</li>
                <li>مشاهدة الإعلانات: شاهد الفيديوهات الترويجية لكسب 1 نقطة لكل إعلان.</li>
                <li>كتابة مراجعة: كسب +20 نقطة لتقييم خدماتنا الفاخرة.</li>
                <li>دعوة الأصدقاء: كسب +25 نقطة عند استخدام صديق لرمزك.</li>
              </ul>
            ) : (
              <ul className="space-y-1.5 list-disc pl-4">
                <li>Appointments & Purchases: get 1 point for every $10 spent automatically!</li>
                <li>Watch Video Ads: get +1 point per completed promo ad.</li>
                <li>Star Reviews: submit a verified review and score +20 points.</li>
                <li>Friend Referral: unlock +25 points once a companion registers.</li>
              </ul>
            )}
          </div>

        </div>

        {/* Right Side CONTENT Area: Tab-Based View */}
        <div className="lg:col-span-3 space-y-8">
          
          <AnimatePresence mode="wait">
            
            {/* SUBTAB 1: REDEEM CASHBACK SYSTEM */}
            {rewardsSubTab === "rewards" && (
              <motion.div
                key="rewards-tab"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                {/* Intro details */}
                <div className="bg-zinc-950/40 border border-white/10 rounded-2xl p-5 text-left flex flex-col md:flex-row items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-extrabold text-white uppercase tracking-wider">{lang === "ar" ? "قسائم استرداد النقود الفورية" : "Instant Reward Credit Redemption"}</h3>
                    <p className="text-xs text-white/60 leading-relaxed font-light mt-1">
                      {lang === "ar" 
                        ? "قم بتحويل رصيد نقاطك لخصومات كاش باك حقيقية تستخدم نحو الحلاقة أو المنتجات الفخمة في صالون أحمد حسن." 
                        : "Convert your accrued loyalty stars into direct dollar credits usable towards any haircut, beard trim, or product."}
                    </p>
                  </div>
                  <div className="p-3 bg-[#D4AF37]/5 border border-[#D4AF37]/20 rounded-xl font-mono text-[11px] text-[#D4AF37] text-center min-w-[130px] shadow-inner font-bold">
                    <span>100 PTS = $1.00 Credit</span>
                  </div>
                </div>

                {/* Conversion Packs Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {CASH_REDEEM_PACKS.map((pack) => {
                    const canAfford = currentPoints >= pack.cost;
                    return (
                      <div 
                        key={pack.id}
                        className={`bg-white/5 border rounded-3xl p-6 text-left flex flex-col justify-between transition-all duration-500 relative overflow-hidden ${
                          canAfford 
                          ? "border-white/10 hover:border-[#D4AF37]/45 hover:shadow-[0_4px_25px_rgba(212,175,55,0.08)] bg-zinc-900/40" 
                          : "border-white/5 opacity-45 bg-zinc-950/20"
                        }`}
                      >
                        <div className="absolute top-0 right-0 w-16 h-16 bg-[#D4AF37]/5 rounded-bl-full" />
                        
                        <div>
                          {/* Points tag header */}
                          <div className="flex justify-between items-center mb-4">
                            <span className="text-[10px] font-mono text-[#D4AF37] font-bold uppercase tracking-wider">
                              {pack.cost} {lang === "ar" ? "نقطة" : "pts"}
                            </span>
                            <div className="w-7 h-7 bg-black rounded-lg border border-white/5 flex items-center justify-center">
                              <Coins className="w-3.5 h-3.5 text-[#D4AF37]" />
                            </div>
                          </div>

                          <h4 className="text-sm font-black text-white uppercase tracking-tight">
                            {lang === "ar" ? pack.titleAr : pack.titleEn}
                          </h4>
                          
                          <p className="text-[11px] text-white/50 leading-relaxed font-light mt-2">
                            {lang === "ar" 
                              ? `يكفل خصم بقيمة $${pack.credit} على أي خدمة أو منتجات تصفيف متاحة حجزها على المنصة.`
                              : `Grants $${pack.credit} immediate cashback credit applicable on all services & premium products.`}
                          </p>
                        </div>

                        {/* Redeem button actions */}
                        <div className="border-t border-white/5 pt-4 mt-6">
                          <button
                            onClick={() => handleRedeemCashpack(pack)}
                            disabled={!canAfford}
                            className={`w-full py-2.5 text-xs font-black uppercase rounded-xl tracking-wider transition-all duration-300 ${
                              canAfford 
                              ? "bg-gradient-to-r from-[#D4AF37] to-amber-500 hover:to-amber-400 text-black shadow-md cursor-pointer active:scale-95" 
                              : "bg-zinc-900 text-white/30 border border-white/5 cursor-not-allowed"
                            }`}
                          >
                            {canAfford 
                              ? (lang === "ar" ? "استبدال الآن" : "Exchange Now") 
                              : (lang === "ar" ? `تحتاج لـ ${pack.cost - currentPoints} نقطة` : `Need ${pack.cost - currentPoints} pts`)}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Claimed Credits Codes deck */}
                <div className="bg-zinc-950/55 border border-white/10 rounded-2xl p-6 text-left">
                  <h4 className="text-xs font-black uppercase tracking-wider text-white/90 mb-4 pb-2 border-b border-white/5 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#D4AF37]" />
                    <span>{lang === "ar" ? "قسائم الكاش باك المفعلة والنشطة" : "Your Generated Cashback Coupons"} ({claimedCredits.length})</span>
                  </h4>

                  {claimedCredits.length === 0 ? (
                    <div className="text-center py-6">
                      <Gift className="w-8 h-8 text-white/10 mx-auto mb-2" />
                      <p className="text-xs text-white/40">{lang === "ar" ? "لا توجد قسائم مستبدلة بعد. استبدل نقاطك لكسب الخصم!" : "No custom discount code generated yet. Convert points above!"}</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {claimedCredits.map((cred: any, index: number) => (
                        <div 
                          key={index}
                          className="bg-zinc-900 border border-[#D4AF37]/20 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 hover:border-[#D4AF37]/50 transition-colors"
                        >
                          <div className="flex items-center gap-3 w-full sm:w-auto">
                            <div className="w-9 h-9 rounded-lg bg-black flex items-center justify-center text-[#D4AF37] border border-[#D4AF37]/20 font-bold font-mono">
                              ${cred.value}
                            </div>
                            <div className="text-left">
                              <span className="text-[10px] text-[#D4AF37] uppercase font-mono font-bold tracking-wider">
                                {lang === "ar" ? "كود خصم كاش باك" : "ACTIVE DISCOUNT CARD"}
                              </span>
                              <h5 className="text-xs font-bold text-white mt-0.5">
                                {lang === "ar" ? cred.titleAr : cred.titleEn}
                              </h5>
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                            <code className="bg-black border border-white/10 px-3.5 py-1.5 rounded-lg font-mono text-xs text-[#D4AF37] tracking-widest font-black select-all">
                              {cred.code}
                            </code>
                            <button 
                              onClick={() => {
                                navigator.clipboard.writeText(cred.code);
                                alert(lang === "ar" ? "تم نسخ الرمز الترويجي!" : "Copied cashback coupon!");
                              }}
                              className="p-2.5 bg-zinc-800 hover:bg-zinc-700 text-white border border-white/10 rounded-lg transition-transform active:scale-90"
                              title="Copy code"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </motion.div>
            )}

            {/* SUBTAB 2: WATCH ADS & EARN HUB */}
            {rewardsSubTab === "ads" && (
              <motion.div
                key="ads-tab"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                {/* Info board */}
                <div className="bg-zinc-900 border border-[#D4AF37]/10 rounded-3xl p-6 md:p-8 text-left relative overflow-hidden">
                  <div className="absolute right-0 top-0 w-32 h-32 bg-red-500/5 rounded-full blur-3xl" />
                  
                  <div className="max-w-xl space-y-2 relative z-10">
                    <span className="text-[10px] font-mono text-red-400 font-bold uppercase tracking-widest">
                      {lang === "ar" ? "كسب مباشر ومجاني" : "METHOD 1: FREE ADVERTISING ENGINE"}
                    </span>
                    <h3 className="text-xl md:text-2xl font-black text-white uppercase tracking-tight">
                      {lang === "ar" ? "شاهد الإعلانات المروجة واكسب النقاط" : "Watch Videos & Gain Gold Points"}
                    </h3>
                    <p className="text-xs text-white/60 leading-relaxed font-light">
                      {lang === "ar" 
                        ? "تحب كسب النقاط بسرعة ومن الصالون؟ شاهد الفيديوهات الترويجية بالكامل لكسب +1 نقطة مقابل كل إكمال ناجح! وتذكر أن العروض الإدارية قد تضاعف النقاط لـ +2 نقطة!" 
                        : "Earn points directly in seconds! Watch the short 10-second premium promotion ads below to lock +1 point per view. Keep watch on double multiplier promos to secure more points!"}
                    </p>
                  </div>

                  {/* Ads status dashboard */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 border-t border-white/5 pt-6 font-mono">
                    <div className="text-left bg-black/40 p-3 rounded-xl border border-white/5">
                      <span className="text-[10px] text-white/40 block uppercase">{lang === "ar" ? "مجموع المشاهدات:" : "Total Views Today:"}</span>
                      <span className="text-lg font-black text-white block mt-0.5">{adCountToday} ad</span>
                    </div>

                    <div className="text-left bg-black/40 p-3 rounded-xl border border-white/5">
                      <span className="text-[10px] text-white/40 block uppercase">{lang === "ar" ? "رصيد الكسب اليومي:" : "Points Realized Today:"}</span>
                      <span className="text-lg font-black text-[#D4AF37] block mt-0.5">+{adPointsCollected} pts</span>
                    </div>

                    <div className="text-left bg-black/40 p-3 rounded-xl border border-white/5">
                      <span className="text-[10px] text-white/40 block uppercase">{lang === "ar" ? "الحد اليومي المتبقي:" : "Views Remaining:"}</span>
                      <span className="text-lg font-black text-green-400 block mt-0.5">Infinite</span>
                    </div>

                    <div className="text-left bg-black/40 p-3 rounded-xl border border-white/5">
                      <span className="text-[10px] text-white/40 block uppercase">{lang === "ar" ? "مضاعف الكسب الحالي:" : "Current Multiplier:"}</span>
                      <span className="text-lg font-black text-amber-400 block mt-0.5">{doublePointsPromo ? "2X ACTIVE (+2 pts)" : "1X Standard (+1 pt)"}</span>
                    </div>
                  </div>
                </div>

                {/* Simulated Interactive Video Player */}
                <div className="bg-zinc-950 border border-white/10 rounded-3xl p-6 relative overflow-hidden">
                  
                  {/* Aspect video simulated player screen */}
                  <div className="aspect-video w-full max-w-2xl mx-auto rounded-2xl bg-zinc-900 border border-white/10 relative overflow-hidden shadow-2xl flex flex-col justify-between p-4">
                    
                    {/* Top status bar of simulated video */}
                    <div className="flex items-center justify-between text-[11px] font-mono text-white/50 relative z-20">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping" />
                        <span className="uppercase text-white font-bold">{isAdPlaying ? (lang === "ar" ? "الإعلان جاري تشغيله..." : "PROMOTIONAL AD PLAYING") : (lang === "ar" ? "المشغل جاهز" : "PLAYER READY")}</span>
                      </span>
                      <span>1080p UltraHD</span>
                    </div>

                    {/* Central Area: Play triggers or simulated text */}
                    <div className="absolute inset-0 flex flex-col justify-center items-center p-6 text-center z-10 transition-colors bg-black/80">
                      
                      {isAdPlaying ? (
                        <div className="space-y-4 max-w-sm animate-fade-in" id="ad-playing-container">
                          
                          {/* Animated countdown ring */}
                          <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
                            <svg className="w-full h-full transform -rotate-90">
                              <circle 
                                cx="32" cy="32" r="28" 
                                stroke="#ffffff10" strokeWidth="3" fill="transparent" 
                              />
                              <circle 
                                cx="32" cy="32" r="28" 
                                stroke="#D4AF37" strokeWidth="4" fill="transparent"
                                strokeDasharray={176}
                                strokeDashoffset={176 - (176 * (10 - adSecondsLeft)) / 10}
                                className="transition-all duration-1000"
                              />
                            </svg>
                            <span className="absolute font-mono font-black text-xl text-[#D4AF37]">
                              {adSecondsLeft}s
                            </span>
                          </div>

                          <div className="space-y-1.5">
                            <span className="text-[10px] font-mono uppercase tracking-widest text-[#D4AF37]">
                              {doublePointsPromo ? (lang === "ar" ? "🔥 مضاعف ترويجي 2X نشط" : "🔥 BONUS PROMOTION MULTIPLIER ACTIVE") : (lang === "ar" ? "صالون أحمد حسن" : "AHMAD HASSAN EXQUISITE STYLE")}
                            </span>
                            <h4 className="text-sm font-bold text-white tracking-wide transition-colors duration-500 h-10 flex items-center justify-center">
                              "{activeAdText}"
                            </h4>
                          </div>

                          <div className="w-32 bg-white/10 h-1 rounded-full mx-auto overflow-hidden">
                            <div className="bg-[#D4AF37] h-full" style={{ width: `${(10 - adSecondsLeft) * 10}%` }} />
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-4 max-w-md animate-fade-in" id="ad-standby-container">
                          <div className="w-16 h-16 bg-[#D4AF37]/10 border border-[#D4AF37]/30 hover:border-[#D4AF37] text-[#D4AF37] rounded-full flex items-center justify-center mx-auto shadow-lg hover:scale-105 active:scale-95 cursor-pointer transition-transform duration-300" onClick={handleStartAd}>
                            <Play className="w-6 h-6 fill-[#D4AF37]" />
                          </div>

                          <div>
                            <h3 className="text-base font-extrabold text-white uppercase tracking-wider">{lang === "ar" ? "انقر تشغيل الفيديو لكسب +1 نقطة" : "Play Video Advertisement to Earn"}</h3>
                            <p className="text-xs text-white/50 leading-relaxed font-light mt-1.5 max-w-sm mx-auto">
                              {lang === "ar" 
                                ? "شاهد العرض الفني الترويجي القصير لقصات شعر المعلم في 10 ثوانٍ لتحصل على نقاط تضاف لمحفظتك." 
                                : "Watch a 10s styling show for products and signature hair groom concepts. Entire ad must be completed!"}
                            </p>
                          </div>
                        </div>
                      )}

                    </div>

                    {/* Bottom controls of video player */}
                    <div className="flex items-center justify-between text-[11px] font-mono relative z-20 pt-2 border-t border-white/5 mt-auto">
                      <span className="text-white/40">{isAdPlaying ? `0:0${10 - adSecondsLeft} / 0:10` : "0:00 / 0:10"}</span>
                      {isAdPlaying && (
                        <button 
                          onClick={() => {
                            setIsAdPlaying(false);
                            alert(lang === "ar" ? "تم إلغاء الإعلان. يجب مشاهدة الإعلان كاملاً لكسب نقاطك الفورية." : "Ad cancelled. You must complete the countdown to receive point rewards.");
                          }}
                          className="px-2 py-0.5 bg-white/10 hover:bg-white/20 border border-white/15 text-white text-[9px] uppercase font-bold rounded"
                        >
                          Skip / Skip Ad
                        </button>
                      )}
                    </div>
                  </div>

                </div>

              </motion.div>
            )}

            {/* SUBTAB 3: GAMIFICATION FEATURES */}
            {rewardsSubTab === "profile" && (
              <motion.div
                key="profile-tab"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
                className="space-y-6 animate-fade-in"
              >
                {/* Birthday promo card and referral sharing in grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Birthday Loyal Booster card */}
                  <div className="bg-gradient-to-br from-zinc-900 to-black border border-white/10 rounded-3xl p-6 text-left relative overflow-hidden">
                    <div className="absolute right-0 top-0 w-24 h-24 bg-purple-500/5 rounded-full blur-2xl" />
                    <div className="flex justify-between items-start">
                      <div className="space-y-1.5">
                        <span className="text-[9px] font-mono text-[#D4AF37] font-bold uppercase tracking-widest">{lang === "ar" ? "مفاجأة سنوية" : "ANNUAL GIFT BOOSTER"}</span>
                        <h4 className="text-base font-extrabold text-white uppercase tracking-tight">{lang === "ar" ? "هدية عيد ميلادك" : "Claim Birthday Bonus"}</h4>
                        <p className="text-xs text-white/60 leading-relaxed font-light">
                          {lang === "ar" 
                            ? "المعلم أحمد يقدر الذكرى السنوية لعملائنا! اضغط للحصول على +20 نقطة تميز مجانية مرة واحدة سنوياً." 
                            : "As a premier companion, Stylist Ahmad credits +20 extra points once on your special annual day."}
                        </p>
                      </div>
                      <div className="p-3 bg-zinc-950 rounded-xl border border-white/5 text-pink-400">
                        <Cake className="w-5 h-5" />
                      </div>
                    </div>

                    <div className="mt-6 border-t border-white/5 pt-4 flex items-center justify-between">
                      <span className="text-xs font-mono text-white/40">
                        {userProfile.claimedBirthday ? (lang === "ar" ? "✓ تم تحصيل الهدية" : "✓ Boost Claimed") : (lang === "ar" ? "متاح للجمع" : "Claimable Now")}
                      </span>
                      <button
                        onClick={handleClaimBirthdayReward}
                        disabled={userProfile.claimedBirthday}
                        className={`px-4 py-2 text-xs font-bold uppercase rounded-xl transition-all ${
                          !userProfile.claimedBirthday 
                            ? "bg-pink-600 hover:bg-pink-500 text-white shadow-md active:scale-95"
                            : "bg-zinc-800 text-white/30 border border-white/5 cursor-not-allowed"
                        }`}
                      >
                        {userProfile.claimedBirthday ? "CLAIMED" : "CLAIM +20 POINTS"}
                      </button>
                    </div>
                  </div>

                  {/* Refer friend codes */}
                  <div className="bg-gradient-to-br from-zinc-900 to-black border border-white/10 rounded-3xl p-6 text-left relative overflow-hidden">
                    <div className="absolute right-0 top-0 w-24 h-24 bg-teal-500/5 rounded-full blur-2xl" />
                    
                    <div className="space-y-1.5">
                      <span className="text-[9px] font-mono text-teal-400 font-bold uppercase tracking-widest leading-none">{lang === "ar" ? "شارك الرابط واكسب" : "INVITE COMPANIONS"}</span>
                      <h4 className="text-base font-extrabold text-white uppercase tracking-tight">{lang === "ar" ? "إحالة صديق للصالون" : "Friend Referral Rewards"}</h4>
                      <p className="text-xs text-white/60 leading-relaxed font-light">
                        {lang === "ar" 
                          ? "شارك كود إحالتك الفردي مع أصدقائك. ستحصل على +25 نقطة إضافية وسيكسب صديقك +25 نقطة ترحيبية فور استعماله!" 
                          : "Refer companions to register on the booking dashboard! Both secure +25 points instantly when registering."}
                      </p>
                    </div>

                    {/* Copy Box */}
                    <div className="mt-5 flex items-center justify-between bg-black/60 rounded-xl p-3 border border-white/5">
                      <div className="text-left">
                        <span className="text-[9px] font-mono text-white/30 block uppercase">{lang === "ar" ? "رمزك الشخصي:" : "Your Code:"}</span>
                        <code className="text-xs font-mono text-[#D4AF37] font-bold tracking-wider">{customRefCode}</code>
                      </div>

                      <button
                        onClick={handleCopyCode}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all duration-300 ${
                          copiedCode ? "bg-green-600 text-white" : "bg-zinc-805 bg-zinc-820 hover:bg-zinc-800 border border-white/10 text-white"
                        }`}
                      >
                        {copiedCode ? "COPIED!" : "COPY CODE"}
                      </button>
                    </div>

                    {/* Referral Claim box */}
                    <form onSubmit={handleApplyReferral} className="mt-4 flex gap-2 pt-1 border-t border-white/5">
                      <input 
                        type="text"
                        placeholder={lang === "ar" ? "أدخل كود الإحالة المستلم..." : "Enter friend's referral code..."}
                        value={referralInput}
                        onChange={(e) => setReferralInput(e.target.value)}
                        className="bg-black/80 border border-white/10 text-xs text-white rounded-xl px-3 py-1.5 w-full focus:outline-none focus:border-teal-400 font-mono"
                      />
                      <button 
                        type="submit"
                        className="px-4 py-1.5 bg-teal-600 hover:bg-teal-500 text-white text-[10px] font-bold rounded-xl whitespace-nowrap tracking-wider uppercase"
                      >
                        {lang === "ar" ? "تفعيل" : "APPLY"}
                      </button>
                    </form>
                  </div>

                </div>

                {/* Achievement Badges bento board */}
                <div className="bg-zinc-950/70 border border-white/10 rounded-3xl p-6 text-left">
                  <h4 className="text-xs font-black uppercase tracking-wider text-white mb-4 pb-2 border-b border-white/5 flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-[#D4AF37]" />
                    <span>{lang === "ar" ? "شارة الإنجازات والوسوم الرقمية" : "Client Achievement Badges & Milestone Rewards"}</span>
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    {achievements.map((ach) => (
                      <div 
                        key={ach.id}
                        className={`border rounded-2xl p-4 flex flex-col justify-between transition-all relative overflow-hidden ${
                          ach.unlocked 
                            ? "bg-zinc-900 border-[#D4AF37]/20 shadow-md" 
                            : "bg-zinc-950/50 border-white/5 opacity-50"
                        }`}
                        id={`achievement-${ach.id}`}
                      >
                        <div className="flex justify-between items-start mb-3">
                          <span className={`text-[9px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                            ach.unlocked ? "bg-[#D4AF37]/10 text-[#D4AF37]" : "bg-white/10 text-white/40"
                          }`}>
                            {ach.unlocked ? (lang === "ar" ? "مكتمل" : "UNLOCKED") : (lang === "ar" ? "مغلق" : "LOCKED")}
                          </span>
                          <span className="text-[10px] font-mono text-white/40 font-bold">{ach.reward}</span>
                        </div>

                        <div>
                          <h5 className={`text-xs font-black tracking-tight ${ach.unlocked ? "text-white" : "text-white/40"}`}>
                            {lang === "ar" ? ach.titleAr : ach.titleEn}
                          </h5>
                          <p className="text-[10px] text-white/40 leading-relaxed font-light mt-1">
                            {lang === "ar" ? ach.descAr : ach.descEn}
                          </p>
                        </div>

                        {/* Progress counter if available */}
                        {ach.progress && ach.unlocked === false && (
                          <div className="mt-3 bg-black/40 px-2 py-1 rounded text-[9px] font-mono text-[#D4AF37] flex justify-between items-center">
                            <span>{lang === "ar" ? "التقدم:" : "Progress:"}</span>
                            <span>{ach.progress}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

              </motion.div>
            )}

          </AnimatePresence>

          {/* Core Points History Log list */}
          <div className="bg-zinc-950/50 border border-white/10 rounded-3xl p-6 text-left">
            <h4 className="text-xs font-black uppercase tracking-wider text-white mb-4 pb-2 border-b border-white/5 flex items-center gap-1.5">
              <History className="w-4 h-4 text-[#D4AF37]" />
              <span>{lang === "ar" ? "سجل معاملات كسب وخصم النقاط" : "Your Loyalty Points Activity History"}</span>
            </h4>

            {pointsHistory.length === 0 ? (
              <p className="text-xs text-white/30 text-center py-4">{lang === "ar" ? "لا توجد معاملات بعد." : "No reward points transaction activity on record."}</p>
            ) : (
              <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                {pointsHistory.map((log: any, index: number) => (
                  <div 
                    key={log.id || index}
                    className="flex justify-between items-center p-3 rounded-xl bg-zinc-900 border border-white/5 font-mono text-xs hover:border-white/15 transition-colors"
                  >
                    <div className="text-left">
                      <p className="font-bold text-white leading-none">
                        {lang === "ar" ? log.reasonAr : log.reasonEn}
                      </p>
                      <span className="text-[9px] text-white/30 block mt-1">{log.date}</span>
                    </div>

                    <span className={`text-[11px] font-black tracking-wide ${log.amount > 0 ? "text-green-400" : "text-red-400"}`}>
                      {log.amount > 0 ? `+${log.amount}` : log.amount} {lang === "ar" ? "نقطة" : "pts"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

      <LoyaltyTierModal
        isOpen={isTierModalOpen}
        onClose={() => setIsTierModalOpen(false)}
        lang={lang}
        currentPoints={currentPoints}
        currentTier={userProfile.tier}
      />

    </div>
  );
}
