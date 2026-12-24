import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowUpLeft,
  ChevronDown,
  Clock,
  Compass,
  DoorOpen,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  RotateCcw,
  Scissors,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  X,
} from "lucide-react";
import {
  buildServiceWhatsAppUrl,
  buildWhatsAppUrl,
  DEFAULT_BARBER_CONFIG,
  formatWorkingDaysSummary,
  getSalonOpenStatus,
  getServicePriceDisplay,
  HeroHighlightIconKey,
  sanitizeExternalUrl,
  sanitizeImageSrc,
  ServiceCategory,
} from "../config/barberConfig";
import { useBarberConfig } from "../context/BarberConfigContext";
import { usePreferences } from "../context/PreferencesContext";
import BarberTool3DRender from "./BarberTool3DRender";
import { FloatingTool3D, Tilt3DCard, useDevicePixelRatio, useIsCompactMobile } from "./Motion3D";

const HIGHLIGHT_ICON_MAP: Record<HeroHighlightIconKey, React.ComponentType<{ className?: string }>> = {
  scissors: Scissors,
  sparkles: Sparkles,
  star: Star,
  clock: Clock,
  shield: ShieldCheck,
  mappin: MapPin,
};

type SceneMode = "exterior" | "interior";
type HotspotId = "chairs" | "shelf" | "mirror" | "lounge";
type CameraPreset = "overview" | HotspotId;

interface CameraTransform {
  scale: number;
  xPct: number;
  yPct: number;
  label: string;
}

const CAMERA_PRESETS: Record<CameraPreset, CameraTransform> = {
  overview: { scale: 1, xPct: 0, yPct: 0, label: "جولة الصالون الكاملة" },
  chairs: { scale: 1.48, xPct: 7, yPct: -11, label: "كراسي الحلاقة" },
  shelf: { scale: 1.56, xPct: 24, yPct: 6, label: "رفوف المنتجات والأدوات" },
  mirror: { scale: 1.55, xPct: -22, yPct: 7, label: "المرآة ومعرض القصات" },
  lounge: { scale: 1.52, xPct: -26, yPct: -20, label: "صالة الانتظار والأوقات" },
};

const HOTSPOTS: {
  id: HotspotId;
  leftPct: number;
  topPct: number;
  shortTitle: string;
  subtitle: string;
}[] = [
  {
    id: "chairs",
    leftPct: 44,
    topPct: 63,
    shortTitle: "كراسي الحلاقة والخدمات",
    subtitle: "قائمة القصات والأسعار",
  },
  {
    id: "shelf",
    leftPct: 23,
    topPct: 40,
    shortTitle: "رفوف المنتجات والأدوات",
    subtitle: "الأدوات والعناية الاحترافية",
  },
  {
    id: "mirror",
    leftPct: 74,
    topPct: 39,
    shortTitle: "المرآة ومعرض القصات",
    subtitle: "تحولات حقيقية وتقييمات 5.0★",
  },
  {
    id: "lounge",
    leftPct: 86,
    topPct: 79,
    shortTitle: "صالة الانتظار والموقع",
    subtitle: "الأوقات والاتجاهات",
  },
];

export default function VirtualSalonWalkthrough() {
  const { config } = useBarberConfig();
  const { business, brandImages, heroHighlights, workingDays, services, tools, gallery, reviews } = config;
  const openStatus = getSalonOpenStatus(business, workingDays);
  const scheduleSummary = formatWorkingDaysSummary(workingDays);
  const dpr = useDevicePixelRatio();
  const isCompactMobile = useIsCompactMobile();
  const {
    prefersCalmMotion: prefersReducedMotion,
    playDoorSlide,
    playChime,
    playClick,
    triggerHaptic,
  } = usePreferences();
  const simplify3D = prefersReducedMotion || isCompactMobile;

  const [sceneMode, setSceneMode] = useState<SceneMode>("exterior");
  const [doorsOpen, setDoorsOpen] = useState(false);
  const [isEntering, setIsEntering] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [hasAutoEnteredByScroll, setHasAutoEnteredByScroll] = useState(false);

  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("overview");
  const [activeHotspot, setActiveHotspot] = useState<HotspotId | null>(null);
  const [serviceFilter, setServiceFilter] = useState<"all" | ServiceCategory>("all");

  // Smooth 60fps pointer / touch / gyroscope 3D parallax state
  const stageRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLElement | null>(null);
  const targetTiltRef = useRef({ x: 0, y: 0 });
  const currentTiltRef = useRef({ x: 0, y: 0 });
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  // Subtle 60fps rAF lerp for smooth 3D perspective tilt (desktop only)
  useEffect(() => {
    if (simplify3D) return;
    let rafId = 0;

    const tick = () => {
      const cur = currentTiltRef.current;
      const tgt = targetTiltRef.current;
      const dx = tgt.x - cur.x;
      const dy = tgt.y - cur.y;

      if (Math.abs(dx) > 0.001 || Math.abs(dy) > 0.001) {
        const nx = cur.x + dx * 0.1;
        const ny = cur.y + dy * 0.1;
        currentTiltRef.current = { x: nx, y: ny };
        setTilt({ x: nx, y: ny });
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [simplify3D]);

  // Scroll-driven 3D door-opening & zoom-through progress on the exterior track
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleScroll = () => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const scrollableDistance = Math.max(1, rect.height - window.innerHeight);
      const raw = -rect.top / scrollableDistance;
      const clamped = Math.max(0, Math.min(1, raw));
      setScrollProgress(clamped);

      if (sceneMode === "exterior" && !hasAutoEnteredByScroll && clamped >= 0.72) {
        setHasAutoEnteredByScroll(true);
        setDoorsOpen(true);
        setSceneMode("interior");
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [sceneMode, hasAutoEnteredByScroll]);

  // Close hotspot drawer on Escape key
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveHotspot(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const updateTiltFromClientXY = (clientX: number, clientY: number) => {
    if (simplify3D || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const normX = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width - 0.5) * 2));
    const normY = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height - 0.5) * 2));
    targetTiltRef.current = { x: normX, y: normY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    updateTiltFromClientXY(e.clientX, e.clientY);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length > 0) {
      updateTiltFromClientXY(e.touches[0].clientX, e.touches[0].clientY);
    }
  };

  const handlePointerLeave = () => {
    targetTiltRef.current = { x: 0, y: 0 };
  };

  const handleEnterSalon = () => {
    if (sceneMode === "interior") return;
    playDoorSlide();
    triggerHaptic(14);
    setDoorsOpen(true);
    setIsEntering(true);
    window.setTimeout(() => {
      setSceneMode("interior");
      setIsEntering(false);
    }, prefersReducedMotion ? 50 : 620);
  };

  const handleReturnOutside = () => {
    playClick();
    triggerHaptic(10);
    setActiveHotspot(null);
    setCameraPreset("overview");
    setSceneMode("exterior");
    setDoorsOpen(false);
    setHasAutoEnteredByScroll(true);
  };

  const handleSelectHotspot = (id: HotspotId) => {
    playChime();
    triggerHaptic(10);
    setCameraPreset(id);
    setActiveHotspot(id);
  };

  const handleScrollDownToMenu = () => {
    const target = document.getElementById("services");
    if (target) {
      target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
    }
  };

  // Effective exterior door angle & 3D Z-push zoom combining click-enter and scroll-progress
  const effectiveOpenRatio = isEntering
    ? 1
    : sceneMode === "exterior"
      ? Math.max(doorsOpen ? 1 : 0, Math.min(1, scrollProgress * 1.35))
      : 1;

  const exteriorScale = isEntering
    ? 2.08
    : 1 + effectiveOpenRatio * 0.62;

  const exteriorPushZ = isEntering ? 180 : effectiveOpenRatio * 90;
  const doorAngleDeg = effectiveOpenRatio * 78;

  const camera = CAMERA_PRESETS[cameraPreset];

  const exteriorTiltStyle: React.CSSProperties = simplify3D
    ? { transform: `scale(${exteriorScale.toFixed(3)})` }
    : {
        transform: `translate3d(0, 0, ${exteriorPushZ.toFixed(1)}px) rotateX(${(
          -tilt.y * 5.2 +
          effectiveOpenRatio * 1.8
        ).toFixed(2)}deg) rotateY(${(tilt.x * 7.2).toFixed(
          2
        )}deg) scale(${exteriorScale.toFixed(3)})`,
        willChange: "transform",
      };

  const interiorCameraStyle: React.CSSProperties = simplify3D
    ? {
        transform: `translate3d(${camera.xPct}%, ${camera.yPct}%, 0) scale(${camera.scale})`,
      }
    : {
        transform: `rotateX(${(-tilt.y * 2.6).toFixed(2)}deg) rotateY(${(tilt.x * 3.8).toFixed(
          2
        )}deg) translate3d(${(camera.xPct - tilt.x * 1.8).toFixed(2)}%, ${(
          camera.yPct -
          tilt.y * 1.3
        ).toFixed(2)}%, 0) scale(${camera.scale})`,
        willChange: "transform",
      };

  const filteredModalServices = useMemo(() => {
    if (serviceFilter === "all") return services;
    return services.filter((s) => s.category === serviceFilter);
  }, [services, serviceFilter]);

  const totalReviewCount =
    business.reviewCount + Math.max(0, reviews.length - DEFAULT_BARBER_CONFIG.reviews.length);

  return (
    <section
      id="walkthrough"
      ref={trackRef}
      aria-label="تجربة زيارة صالون أحمد حسن ثلاثية الأبعاد"
      className={`relative bg-transparent border-b border-black/[0.08] ${
        sceneMode === "exterior" ? "min-h-[155svh]" : "min-h-[calc(100svh-4.5rem)]"
      }`}
    >
      {/* Sticky 3D Walkthrough Viewport directly below the fixed navbar */}
      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onTouchMove={handleTouchMove}
        onTouchEnd={handlePointerLeave}
        onPointerLeave={handlePointerLeave}
        className="sticky top-[4.5rem] h-[calc(100svh-4.5rem)] min-h-[540px] sm:min-h-[600px] w-full overflow-x-hidden overflow-y-auto sm:overflow-hidden flex flex-col justify-between select-none"
        style={{ perspective: !simplify3D && dpr >= 2 ? "2000px" : "1400px" }}
      >
        {/* Subtle electric blue & gold architectural ambient glow over the website salon background */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top,rgba(59,130,246,0.08)_0%,transparent_62%)]"
        />

        {/* ============================================================
            STAGE 1: REAL STOREFRONT EXTERIOR (3D PARALLAX + DOOR TRANSITION)
           ============================================================ */}
        <div
          aria-hidden={sceneMode !== "exterior"}
          className={`absolute inset-0 transition-opacity duration-700 ease-out ${
            sceneMode === "exterior"
              ? "opacity-100 pointer-events-auto z-10"
              : "opacity-0 pointer-events-none z-0"
          }`}
        >
          <div className="relative h-full ultra-8k-container py-3 sm:py-5 flex flex-col lg:grid lg:grid-cols-12 items-center justify-center gap-3 sm:gap-4 lg:gap-8">
            {/* Editorial Welcome, Entry CTA & Editable 3 Highlight Cards Column */}
            <div className="lg:col-span-6 w-full space-y-3.5 sm:space-y-4 z-20 text-center lg:text-start">
              <div className="space-y-3.5 bg-[#FFFFFF]/90 backdrop-blur-md border border-black/[0.08] rounded-2xl p-5 sm:p-7 shadow-[0_16px_48px_rgba(0,0,0,0.06)]">
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 text-xs font-medium text-[#9E7711]">
                  <span className="inline-flex items-center gap-1.5">
                    <Star className="w-4 h-4 fill-[#D4AF37] text-[#D4AF37]" aria-hidden="true" />
                    <span className="font-mono tabular-nums font-bold">{business.rating}</span>
                    <span className="text-[#111111]/70">
                      ({totalReviewCount} تقييم)
                    </span>
                  </span>
                  <span aria-hidden="true" className="text-black/20">·</span>
                  <span
                    className={`font-bold ${
                      openStatus.isOpenToday ? "text-[#15803D]" : "text-amber-700"
                    }`}
                  >
                    {openStatus.statusLabel}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h1 className="font-serif text-3xl sm:text-5xl lg:text-[54px] font-bold leading-[1.12] tracking-tight text-[#111111] text-balance">
                    {business.name}
                  </h1>
                  <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#9E7711]">
                    {business.tagline} · {business.locationLabel}
                  </p>
                </div>

                <p className="text-xs sm:text-sm text-[#111111]/75 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                  أنت الآن أمام واجهة الصالون في {business.addressFull}. ادخل عبر الأبواب الزجاجية
                  لتستكشف الكراسي الذهبية، الرفوف الرخامية، معرض القصات، والتواصل معنا مباشرة.
                </p>

                {/* Entry CTA + Secondary Actions */}
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleEnterSalon}
                    className="group studio-shimmer inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-3 bg-gradient-to-b from-[#E7C660] to-[#C69C2B] hover:from-[#F2D578] hover:to-[#D4AF37] text-[#0A0A0A] font-bold text-sm sm:text-base rounded-xl shadow-[0_12px_36px_rgba(212,175,55,0.36),inset_0_1px_0_rgba(255,255,255,0.55)] transition-all cursor-pointer min-h-[48px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
                  >
                    <DoorOpen className="w-5 h-5 transition-transform group-hover:scale-110" aria-hidden="true" />
                    <span>دخول إلى الصالون</span>
                    <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
                  </button>

                  <a
                    href={buildWhatsAppUrl(business)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      playClick();
                      triggerHaptic(10);
                    }}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#FFFFFF] hover:bg-black/5 text-[#111111] border border-[#3B82F6]/45 hover:border-[#D4AF37] text-sm font-semibold rounded-xl transition-colors min-h-[48px] whitespace-nowrap shrink-0 shadow-sm"
                  >
                    <MessageCircle className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
                    <span>{business.ctaLabel?.trim() || "تواصل معنا"}</span>
                  </a>
                </div>

                {/* Compact Grounded Info Strip */}
                <div className="pt-1.5 flex flex-wrap items-center justify-center lg:justify-start gap-x-4 gap-y-1.5 text-[11px] sm:text-xs text-[#111111]/70">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                    <span className="tabular-nums">{business.hours}</span>
                    <span className="text-[#9E7711] font-semibold">· {scheduleSummary}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                    <span dir="ltr" className="font-mono tabular-nums">
                      {business.phoneDisplay}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      handleScrollDownToMenu();
                    }}
                    className="inline-flex items-center gap-1 text-[#9E7711] hover:text-[#111111] font-medium underline underline-offset-4 cursor-pointer"
                  >
                    <span>تصفح الخدمات بالأسفل</span>
                    <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* 3 Editable Hero Highlight Cards (visible on mobile & 8K desktop) */}
              {Array.isArray(heroHighlights) && heroHighlights.length > 0 && (
                <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5">
                  {heroHighlights.slice(0, 3).map((card, idx) => {
                    const Icon = HIGHLIGHT_ICON_MAP[card.iconKey] || Scissors;
                    return (
                      <motion.div
                        key={card.id || idx}
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : { duration: 0.35, delay: 0.08 * idx }
                        }
                        className="bg-[#FFFFFF]/90 backdrop-blur-md border border-black/[0.08] hover:border-[#D4AF37]/55 rounded-xl p-2 sm:p-3 text-right shadow-[0_8px_24px_rgba(0,0,0,0.04)] transition-colors"
                      >
                        <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-[#FBF8EE] border border-[#D4AF37]/35 flex items-center justify-center text-[#9E7711] mb-1 sm:mb-2">
                          <Icon className="w-3 h-3 sm:w-4 sm:h-4" aria-hidden="true" />
                        </div>
                        <p className="text-[10px] sm:text-xs font-bold text-[#111111] leading-snug line-clamp-1">
                          {card.title}
                        </p>
                        <p className="hidden sm:block text-[11px] text-[#111111]/65 mt-0.5 leading-snug line-clamp-2">
                          {card.desc}
                        </p>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 3D Storefront Architectural Portal (Exact 499:1080 real exterior photo + interactive doors & pole) */}
            <div className="lg:col-span-6 w-full flex items-center justify-center">
              <div
                onClick={handleEnterSalon}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleEnterSalon();
                  }
                }}
                aria-label="الواجهة الخارجية لصالون أحمد حسن — اضغط للدخول إلى الصالون"
                className={`relative h-[32svh] min-h-[220px] sm:h-[60svh] lg:h-[74svh] aspect-[499/1080] max-w-full cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-2xl ${
                  !simplify3D && sceneMode === "exterior" && !isEntering
                    ? "storefront-idle-3d"
                    : ""
                }`}
                style={{ perspective: !simplify3D && dpr >= 2 ? "1800px" : "1250px" }}
              >
                {/* Electric Blue & Gold Ground Halo beneath storefront */}
                <div
                  aria-hidden="true"
                  className="absolute -inset-4 rounded-3xl bg-[radial-gradient(circle_at_50%_48%,rgba(37,99,235,0.34),rgba(212,175,55,0.12)_52%,transparent_75%)] blur-xl opacity-85 group-hover:opacity-100 transition-opacity pointer-events-none"
                />

                {/* 3D Parallax Frame */}
                <div
                  dir="ltr"
                  style={exteriorTiltStyle}
                  className="relative w-full h-full rounded-2xl overflow-hidden border border-[#D4AF37]/35 shadow-[0_30px_90px_rgba(0,0,0,0.28),0_0_45px_rgba(37,99,235,0.22)] transition-transform duration-500 ease-out gpu-3d bg-[#0B0C10]"
                >
                  {/* Real Storefront Exterior Photo (Photo 1) */}
                  <img
                    src={sanitizeImageSrc(brandImages.storefrontExterior)}
                    alt={`واجهة ${business.name} في ${business.locationLabel}`}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />

                  {/* Dynamic Specular Reflection Layer responding to 3D tilt (desktop only) */}
                  {!simplify3D && (
                    <div
                      aria-hidden="true"
                      style={{
                        background: `radial-gradient(circle 280px at ${(50 + tilt.x * 28).toFixed(1)}% ${(
                          45 +
                          tilt.y * 28
                        ).toFixed(1)}%, rgba(255,255,255,0.18), rgba(212,175,55,0.08) 45%, transparent 72%)`,
                      }}
                      className="absolute inset-0 pointer-events-none"
                    />
                  )}

                  {/* Animated 3D Spinning Red-White-Blue Barber Pole aligned on the right wall pillar */}
                  <div
                    aria-hidden="true"
                    style={{
                      left: "92.2%",
                      top: "35.5%",
                      width: "6.4%",
                      height: "14.5%",
                      transform: prefersReducedMotion
                        ? undefined
                        : `translate3d(${(-tilt.x * 3.5).toFixed(1)}px, ${(-tilt.y * 2.5).toFixed(
                            1
                          )}px, 26px)`,
                    }}
                    className="absolute pointer-events-none flex flex-col items-center justify-between drop-shadow-[0_0_12px_rgba(255,214,130,0.55)] barber-pole-3d"
                  >
                    <div className="w-[82%] aspect-square rounded-full bg-gradient-to-b from-[#FFF3C4] to-[#EAB308] shadow-[0_0_10px_rgba(255,225,130,0.9)]" />
                    <div className="w-[62%] flex-1 my-[2%] rounded-sm overflow-hidden border border-white/30 relative barber-pole-stripes">
                      <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-white/35 to-black/45" />
                    </div>
                    <div className="w-[82%] aspect-square rounded-full bg-gradient-to-t from-[#FFF3C4] to-[#EAB308] shadow-[0_0_10px_rgba(255,225,130,0.9)]" />
                  </div>

                  {/* Interactive Blue-LED Glass Entrance Bay (reveals real interior depth as doors swing open!) */}
                  <div
                    style={{
                      left: "4.5%",
                      top: "32.5%",
                      width: "84.5%",
                      height: "35.5%",
                      perspective: "900px",
                      transformStyle: "preserve-3d",
                    }}
                    className="absolute overflow-hidden rounded-[2px] shadow-[inset_0_0_24px_rgba(37,99,235,0.85),0_0_26px_rgba(59,130,246,0.55)] border-2 border-[#3B82F6]/80"
                  >
                    {/* Deep Interior Peek Layer revealed behind the parting 3D glass doors */}
                    <img
                      src={sanitizeImageSrc(brandImages.salonInterior)}
                      alt=""
                      aria-hidden="true"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover transition-opacity duration-500"
                      style={{
                        opacity: Math.max(0.2, effectiveOpenRatio),
                        transform: prefersReducedMotion
                          ? "scale(1.06)"
                          : `translate3d(${(tilt.x * -6).toFixed(1)}px, ${(
                              tilt.y * -4
                            ).toFixed(1)}px, -24px) scale(${(1.06 + effectiveOpenRatio * 0.14).toFixed(
                              3
                            )})`,
                      }}
                    />

                    {/* Left Swinging 3D Glass Door */}
                    <div
                      aria-hidden="true"
                      style={{
                        transformOrigin: "left center",
                        transform: `translateZ(14px) rotateY(-${doorAngleDeg}deg)`,
                      }}
                      className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-[#0B1736]/35 via-white/10 to-[#1E40AF]/20 backdrop-blur-[1px] border-r border-white/30 transition-transform duration-700 ease-out"
                    >
                      <div className="absolute right-[8%] top-[32%] bottom-[26%] w-[3px] rounded-full bg-gradient-to-b from-[#E5E7EB] via-[#9CA3AF] to-[#4B5563]" />
                    </div>

                    {/* Right Swinging 3D Glass Door */}
                    <div
                      aria-hidden="true"
                      style={{
                        transformOrigin: "right center",
                        transform: `translateZ(14px) rotateY(${doorAngleDeg}deg)`,
                      }}
                      className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-[#0B1736]/35 via-white/10 to-[#1E40AF]/20 backdrop-blur-[1px] border-l border-white/30 transition-transform duration-700 ease-out"
                    >
                      <div className="absolute left-[8%] top-[32%] bottom-[26%] w-[3px] rounded-full bg-gradient-to-b from-[#E5E7EB] via-[#9CA3AF] to-[#4B5563]" />
                    </div>

                    {/* Hover Doorway Prompt */}
                    <div
                      dir="rtl"
                      className="absolute inset-x-0 bottom-2.5 flex justify-center pointer-events-none"
                    >
                      <span className="px-3 py-1 rounded-md bg-black/75 border border-[#D4AF37]/50 text-[11px] font-semibold text-[#E6C575] backdrop-blur-sm shadow-lg group-hover:bg-[#D4AF37] group-hover:text-[#0A0A0A] transition-colors">
                        اضغط للدخول عبر الأبواب الزجاجية
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Scroll-triggered Entrance Hint */}
          <div className="hidden sm:flex absolute bottom-3 inset-x-0 justify-center pointer-events-none z-20">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#FFFFFF]/95 border border-black/10 text-[11px] text-[#111111]/75 backdrop-blur-sm shadow-sm">
              <ChevronDown className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
              <span>مرر للأسفل لفتح الأبواب أو اضغط «دخول إلى الصالون»</span>
            </div>
          </div>
        </div>

        {/* ============================================================
            STAGE 2: REAL SALON INTERIOR (3D CAMERA + 4 INTERACTIVE HOTSPOTS)
           ============================================================ */}
        <div
          aria-hidden={sceneMode !== "interior"}
          className={`absolute inset-0 transition-opacity duration-700 ease-out flex flex-col justify-between ${
            sceneMode === "interior"
              ? "opacity-100 pointer-events-auto z-20"
              : "opacity-0 pointer-events-none z-0"
          }`}
        >
          {/* Top Scene HUD Bar */}
          <div className="relative z-30 ultra-8k-container w-full pt-3 sm:pt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 bg-[#FFFFFF]/95 border border-[#D4AF37]/40 backdrop-blur-md rounded-xl px-3.5 py-2 shadow-sm">
              <Sparkles className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs sm:text-sm font-bold text-[#111111] leading-none">
                  داخل {business.name}
                </p>
                <p className="text-[11px] text-[#111111]/65 mt-1">
                  اختر أي نقطة ذهبية متوهجة لاستكشاف الأسعار والأدوات والمعرض
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {cameraPreset !== "overview" && (
                <button
                  type="button"
                  onClick={() => {
                    setCameraPreset("overview");
                    setActiveHotspot(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#FFFFFF]/95 hover:bg-black/5 text-[#9E7711] border border-[#D4AF37]/45 rounded-lg backdrop-blur-md transition-colors cursor-pointer min-h-[38px] shadow-sm"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>الزاوية الواسعة</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleReturnOutside}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#FFFFFF]/95 hover:bg-[#D4AF37] text-[#111111] hover:text-[#0A0A0A] border border-black/15 hover:border-[#D4AF37] rounded-lg backdrop-blur-md transition-colors cursor-pointer min-h-[38px] shadow-sm"
              >
                <Store className="w-3.5 h-3.5" aria-hidden="true" />
                <span>العودة للواجهة الخارجية</span>
              </button>
            </div>
          </div>

          {/* Center Aspect-Locked 3D Interior Canvas (Exact 1080:499 panoramic photo + calibrated hotspots) */}
          <div className="relative z-20 flex-1 flex items-center justify-center px-3 sm:px-6 lg:px-8 py-2 overflow-hidden">
            <div
              className="relative w-full max-w-6xl 2xl:max-w-[1640px] min-[2560px]:max-w-[2100px] min-[3840px]:max-w-[2600px] aspect-[1080/499] max-h-[64svh] rounded-2xl overflow-hidden border border-[#D4AF37]/30 shadow-[0_30px_90px_rgba(0,0,0,0.95),0_0_50px_rgba(37,99,235,0.18)] bg-[#0A0A0D]"
              style={{ perspective: dpr >= 2 ? "1900px" : "1400px" }}
            >
              {/* Camera Pan / Zoom / 3D Parallax Transform Layer */}
              <div
                dir="ltr"
                style={interiorCameraStyle}
                className="relative w-full h-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] preserve-3d"
              >
                {/* Real Salon Interior Photo (Photo 2) */}
                <img
                  src={sanitizeImageSrc(brandImages.salonInterior)}
                  alt={`داخل ${business.name} — الكراسي الذهبية والرفوف الرخامية`}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />

                {/* Subtle Lighting Atmosphere Overlays matching the real salon (overhead LED + blue entrance spill) */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_48%_14%,rgba(255,250,235,0.16),transparent_42%),radial-gradient(ellipse_at_49%_38%,rgba(37,99,235,0.18),transparent_36%)]"
                />

                {/* 4 Calibrated Glowing Gold 3D Hotspots */}
                {HOTSPOTS.map((spot, spotIdx) => {
                  const isFocused = cameraPreset === spot.id || activeHotspot === spot.id;
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => handleSelectHotspot(spot.id)}
                      style={{ left: `${spot.leftPct}%`, top: `${spot.topPct}%` }}
                      aria-label={`${spot.shortTitle} — ${spot.subtitle}`}
                      className="group absolute -translate-x-1/2 -translate-y-1/2 z-20 focus-visible:outline-none cursor-pointer"
                    >
                      <span className="relative flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11">
                        {/* Pulsing 3D Concentric Radar Ring */}
                        {!isFocused && !prefersReducedMotion && (
                          <span
                            aria-hidden="true"
                            style={{ animationDelay: `${spotIdx * 0.55}s` }}
                            className="absolute inset-0 rounded-full border-2 border-[#E6C575]/80 hotspot-ring-3d pointer-events-none"
                          />
                        )}
                        {/* Outer Gold Halo */}
                        <span
                          aria-hidden="true"
                          className={`absolute inset-0 rounded-full transition-all duration-300 ${
                            isFocused
                              ? "bg-[#D4AF37]/45 ring-4 ring-[#D4AF37]/50 scale-110"
                              : "bg-[#D4AF37]/25 ring-2 ring-[#D4AF37]/60 group-hover:scale-115 group-hover:bg-[#D4AF37]/40"
                          }`}
                        />
                        {/* Crisp Gold Core Target */}
                        <span className="relative w-5 h-5 sm:w-5.5 sm:h-5.5 rounded-full bg-gradient-to-b from-[#F5DE93] to-[#C69C2B] border border-white/80 shadow-[0_0_16px_rgba(212,175,55,0.95)] flex items-center justify-center">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#0A0A0A]" />
                        </span>
                      </span>

                      {/* Floating Arabic Label Card */}
                      <span
                        dir="rtl"
                        className={`hidden md:flex flex-col items-start text-right absolute left-1/2 -translate-x-1/2 bottom-full mb-2 px-3 py-1.5 rounded-lg border backdrop-blur-md whitespace-nowrap shadow-xl transition-all duration-200 pointer-events-none ${
                          isFocused
                            ? "bg-[#D4AF37] text-[#0A0A0A] border-[#F5E1A4]"
                            : "bg-[#0B0C10]/88 text-[#F5F2EC] border-[#D4AF37]/45 group-hover:bg-[#14161D] group-hover:border-[#D4AF37]"
                        }`}
                      >
                        <span className="text-[11px] font-bold leading-tight">
                          {spot.shortTitle}
                        </span>
                        <span
                          className={`text-[10px] leading-tight mt-0.5 ${
                            isFocused ? "text-[#0A0A0A]/80" : "text-[#E6C575]"
                          }`}
                        >
                          {spot.subtitle}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom Interactive Camera Angle & Station Switcher Bar */}
          <div className="relative z-30 ultra-8k-container w-full pb-3 sm:pb-5 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div
              role="toolbar"
              aria-label="محطات وزوايا الكاميرا داخل الصالون"
              className="flex flex-wrap items-center justify-center gap-1 p-1.5 bg-[#FFFFFF]/95 border border-black/[0.08] backdrop-blur-md rounded-2xl shadow-[0_8px_28px_rgba(0,0,0,0.06)]"
            >
              {(["overview", "chairs", "shelf", "mirror", "lounge"] as CameraPreset[]).map(
                (presetKey) => {
                  const active = cameraPreset === presetKey;
                  return (
                    <button
                      key={presetKey}
                      type="button"
                      onClick={() => {
                        if (presetKey === "overview") {
                          playClick();
                        } else {
                          playChime();
                        }
                        triggerHaptic(8);
                        setCameraPreset(presetKey);
                        setActiveHotspot(presetKey === "overview" ? null : presetKey);
                      }}
                      className={`relative px-3.5 py-2 text-xs font-semibold rounded-xl transition-colors cursor-pointer min-h-[36px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                        active
                          ? "text-[#0A0A0A]"
                          : "text-[#111111]/75 hover:text-[#111111]"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="cameraPresetIndicator"
                          transition={{ type: "spring", stiffness: 350, damping: 30 }}
                          className="absolute inset-0 bg-[#D4AF37] rounded-xl shadow-[0_2px_10px_rgba(212,175,55,0.3)]"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{CAMERA_PRESETS[presetKey].label}</span>
                    </button>
                  );
                }
              )}
            </div>

            <button
              type="button"
              onClick={handleScrollDownToMenu}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#9E7711] hover:text-[#111111] bg-[#FFFFFF]/95 border border-black/15 rounded-lg backdrop-blur-md transition-colors cursor-pointer min-h-[36px] shadow-sm"
            >
              <span>تصفح التفاصيل الكاملة بالأسفل</span>
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* ============================================================
            INTERACTIVE HOTSPOT DRAWER / MODAL OVERLAY
           ============================================================ */}
        <AnimatePresence>
          {activeHotspot && (
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={CAMERA_PRESETS[activeHotspot].label}
              onClick={() => setActiveHotspot(null)}
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
            >
              <motion.div
                dir="rtl"
                onClick={(e) => e.stopPropagation()}
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, y: 24, rotateX: 5, scale: 0.97, transformPerspective: 1000 }
                }
                animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: 16, scale: 0.98 }}
                transition={{ type: "spring", stiffness: 280, damping: 28 }}
                className="w-full sm:max-w-3xl max-h-[86svh] bg-[#FFFFFF] border border-black/[0.08] rounded-t-2xl sm:rounded-2xl shadow-[0_30px_90px_rgba(0,0,0,0.28)] flex flex-col overflow-hidden"
              >
              {/* Modal Header */}
              <div className="px-5 py-4 border-b border-black/[0.08] flex items-center justify-between gap-4 bg-[#FFFFFF]">
                <div>
                  <p className="text-[11px] font-semibold text-[#9E7711]">
                    {business.name} · محطة تفاعلية ثلاثية الأبعاد
                  </p>
                  <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#111111] mt-0.5 text-balance">
                    {CAMERA_PRESETS[activeHotspot].label}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveHotspot(null)}
                  aria-label="إغلاق النافذة"
                  className="w-10 h-10 rounded-lg bg-[#FFFFFF] hover:bg-[#D4AF37] text-[#111111] hover:text-[#0A0A0A] border border-black/15 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
                {/* HOTSPOT 1: Barber Chairs -> Services & Pricing + Direct WhatsApp */}
                {activeHotspot === "chairs" && (
                  <div className="space-y-4">
                    <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl border border-black/[0.08] bg-[#FFFFFF]">
                      {(
                        [
                          { id: "all", label: "الكل" },
                          { id: "classic", label: "كلاسيكية" },
                          { id: "fades", label: "تدريج" },
                          { id: "beard", label: "لحية" },
                          { id: "shaves", label: "منشفة ساخنة" },
                        ] as { id: "all" | ServiceCategory; label: string }[]
                      ).map((cat) => {
                        const isCatActive = serviceFilter === cat.id;
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => setServiceFilter(cat.id)}
                            className={`relative px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                              isCatActive
                                ? "text-[#0A0A0A]"
                                : "text-[#111111]/70 hover:text-[#111111]"
                            }`}
                          >
                            {isCatActive && (
                              <motion.span
                                layoutId="hotspotServiceFilter"
                                transition={{ type: "spring", stiffness: 360, damping: 32 }}
                                className="absolute inset-0 bg-[#D4AF37] rounded-lg"
                                aria-hidden="true"
                              />
                            )}
                            <span className="relative z-10">{cat.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="divide-y divide-black/[0.08] border border-black/[0.08] rounded-2xl bg-[#FFFFFF] overflow-hidden">
                      {filteredModalServices.map((item) => {
                        const price = getServicePriceDisplay(item);
                        return (
                          <div
                            key={item.id}
                            className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-black/[0.015] transition-colors"
                          >
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-sm sm:text-base font-bold text-[#111111] text-balance">
                                  {item.name}
                                </h3>
                                <span className="text-[11px] font-semibold text-[#9E7711]">
                                  · {item.categoryLabel}
                                </span>
                              </div>
                              <p className="text-xs text-[#111111]/65 leading-relaxed">
                                {item.description}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 sm:gap-4 shrink-0">
                              <div className="flex flex-wrap items-center gap-2.5">
                                <div className="sm:text-end tabular-nums">
                                  <span
                                    dir={price.isConsultation ? "rtl" : "ltr"}
                                    className="font-mono text-sm sm:text-base font-bold text-[#9E7711] block"
                                  >
                                    {price.primary}
                                  </span>
                                  {price.secondary && (
                                    <span className="text-[11px] text-[#111111]/55 block">
                                      {price.secondary}
                                    </span>
                                  )}
                                </div>

                                {item.duration?.trim() && (
                                  <>
                                    <span aria-hidden="true" className="w-px h-3.5 bg-black/15 shrink-0" />
                                    <span
                                      aria-label={`المدة التقديرية: ${item.duration}`}
                                      className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-medium text-[#111111]/75 tabular-nums whitespace-nowrap"
                                    >
                                      <Clock
                                        className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#9E7711] shrink-0"
                                        aria-hidden="true"
                                      />
                                      <span>{item.duration}</span>
                                    </span>
                                  </>
                                )}
                              </div>

                              <a
                                href={buildServiceWhatsAppUrl(business, item)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#D4AF37] hover:bg-[#E6C575] text-[#0A0A0A] font-bold text-xs rounded-lg transition-colors whitespace-nowrap shrink-0"
                              >
                                <span>{business.ctaLabel?.trim() || "تواصل معنا"}</span>
                                <ArrowUpLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              </a>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* HOTSPOT 2: Product Shelf -> 3D Barber Tools & Pomade Showcase */}
                {activeHotspot === "shelf" && (
                  <div className="space-y-4">
                    <p className="text-xs sm:text-sm text-[#111111]/70 leading-relaxed">
                      معدات احترافية ومنتجات تصفيف أصلية من الرفوف الرخامية في صالوننا لضمان
                      حلاقة دقيقة ونظافة كاملة.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {tools.map((tool, index) => (
                        <Tilt3DCard
                          key={tool.id}
                          maxTilt={8}
                          glowOpacity={0.2}
                          className="p-4 rounded-2xl bg-[#FFFFFF] border border-black/[0.08] hover:border-[#D4AF37]/60 shadow-[0_10px_32px_rgba(0,0,0,0.04)] space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <FloatingTool3D phaseDelay={index * 0.6}>
                              <BarberTool3DRender iconKey={tool.iconKey} size="sm" />
                            </FloatingTool3D>
                            <span className="text-[11px] text-[#9E7711] font-semibold">
                              {tool.subtitle}
                            </span>
                          </div>
                          <h3 className="font-serif text-base font-bold text-[#111111] text-balance">
                            {tool.title}
                          </h3>
                          <p className="text-xs text-[#111111]/65 leading-relaxed">
                            {tool.description}
                          </p>
                          <p className="pt-2 border-t border-black/[0.08] text-[11px] font-semibold text-[#9E7711]">
                            {tool.specLabel}
                          </p>
                        </Tilt3DCard>
                      ))}
                    </div>
                  </div>
                )}

                {/* HOTSPOT 3: Wall Mirror -> @barber_ahmad_hassan Gallery & 5.0-star Google Reviews */}
                {activeHotspot === "mirror" && (
                  <div className="space-y-5">
                    <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#D4AF37]/35 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className="w-4 h-4 fill-[#D4AF37] text-[#D4AF37]"
                            aria-hidden="true"
                          />
                        ))}
                        <span className="font-mono font-bold text-sm text-[#111111]">
                          {business.rating}
                        </span>
                        <span className="text-xs text-[#111111]/65">
                          ({totalReviewCount} تقييم على خرائط جوجل)
                        </span>
                      </div>

                      <a
                        href={sanitizeExternalUrl(business.instagramUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9E7711] hover:text-[#111111]"
                      >
                        <Instagram className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                        <span dir="ltr">{business.handle}</span>
                        <ArrowUpLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {gallery.slice(0, 6).map((item) => (
                        <a
                          key={item.id}
                          href={buildWhatsAppUrl(
                            business,
                            `مرحباً ${business.name}! شاهدت "${item.title}" في المعرض وأود التواصل معكم بخصوص نفس القصة.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group relative aspect-[4/5] rounded-xl overflow-hidden border border-black/10 hover:border-[#D4AF37]/70 bg-[#FFFFFF]"
                        >
                          <img
                            src={sanitizeImageSrc(item.image)}
                            alt={item.title}
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                          <div className="absolute bottom-2.5 inset-x-2.5">
                            <p className="text-[10px] text-[#D4AF37]">{item.category}</p>
                            <p className="text-xs font-semibold text-[#F5F2EC] line-clamp-1">
                              {item.title}
                            </p>
                          </div>
                        </a>
                      ))}
                    </div>

                    {reviews.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {reviews.slice(0, 2).map((rev) => (
                          <div
                            key={rev.id}
                            className="p-3.5 rounded-xl bg-[#FFFFFF] border border-black/10 space-y-1.5"
                          >
                            <p className="text-xs text-[#111111]/85 leading-relaxed">
                              &ldquo;{rev.text}&rdquo;
                            </p>
                            <p className="text-[11px] font-semibold text-[#9E7711]">
                              {rev.author} · {rev.date}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* HOTSPOT 4: Waiting Lounge -> Hours, Jadra Location & Instant WhatsApp */}
                {activeHotspot === "lounge" && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="p-4 rounded-xl bg-[#FFFFFF] border border-black/10 space-y-2">
                        <div className="flex items-center gap-2 text-xs text-[#9E7711] font-semibold">
                          <Clock className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                          <span>ساعات الاستقبال</span>
                        </div>
                        <p className="text-base font-bold text-[#111111] tabular-nums">
                          {business.hours}
                        </p>
                        <p className="text-xs text-[#111111]/70">
                          <span
                            className={
                              openStatus.isOpenToday ? "text-[#9E7711] font-semibold" : "text-amber-700 font-semibold"
                            }
                          >
                            {openStatus.statusLabel}
                          </span>{" "}
                          · {business.hoursStatusText}
                        </p>
                      </div>

                      <div className="p-4 rounded-xl bg-[#FFFFFF] border border-black/10 space-y-2">
                        <div className="flex items-center gap-2 text-xs text-[#9E7711] font-semibold">
                          <MapPin className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                          <span>الموقع والاتجاهات</span>
                        </div>
                        <p className="text-sm font-bold text-[#111111]">{business.addressFull}</p>
                        <p dir="ltr" className="text-xs font-mono text-[#9E7711] font-semibold text-right">
                          {business.plusCode}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <a
                        href={buildWhatsAppUrl(business)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#D4AF37] hover:bg-[#E6C575] text-[#0A0A0A] font-bold text-xs sm:text-sm rounded-xl transition-colors min-h-[46px]"
                      >
                        <MessageCircle className="w-4 h-4" aria-hidden="true" />
                        <span>
                          واتساب فوري (<span dir="ltr">{business.phoneDisplay}</span>)
                        </span>
                      </a>

                      <a
                        href={sanitizeExternalUrl(business.directionsUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#FFFFFF] hover:bg-black/5 text-[#111111] border border-black/15 font-semibold text-xs sm:text-sm rounded-xl transition-colors min-h-[46px]"
                      >
                        <Compass className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                        <span>الاتجاهات على خرائط جوجل</span>
                        <ArrowUpLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
        </AnimatePresence>
      </div>
    </section>
  );
}
