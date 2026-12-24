import React, { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";
import {
  ArrowLeftRight,
  Camera,
  CheckCircle2,
  Expand,
  Image as ImageIcon,
  Maximize2,
  MessageCircle,
  Minimize2,
  Repeat2,
  RotateCcw,
  Sparkles,
  Upload,
  X,
  ZoomIn,
} from "lucide-react";
import {
  BeforeAfterItem,
  BeforeAfterStylePreset,
  buildStyleNoteWhatsAppUrl,
  BusinessConfig,
  DEFAULT_STYLE_PRESETS,
  sanitizeImageSrc,
} from "../config/barberConfig";
import { usePreferences } from "../context/PreferencesContext";
import CameraCaptureModal from "./CameraCaptureModal";

interface BeforeAfterSliderProps {
  items: BeforeAfterItem[];
  business: BusinessConfig;
  stylePresets?: BeforeAfterStylePreset[];
}

type DisplayQuality = "standard" | "hd" | "ultra";
type ImageFitMode = "cover" | "contain";
type ZoomLevel = 1 | 1.5 | 2;

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const MAX_UPLOAD_DIMENSION = 2048;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const QUALITY_OPTIONS: { id: DisplayQuality; label: string; title: string }[] = [
  { id: "standard", label: "قياسي", title: "عرض قياسي سريع" },
  { id: "hd", label: "HD", title: "عرض عالي الدقة وتباين واضح" },
  { id: "ultra", label: "4K", title: "عرض فائق الوضوح لتفاصيل التدريج" },
];

const ZOOM_LEVELS: ZoomLevel[] = [1, 1.5, 2];

function getQualityImageClass(quality: DisplayQuality, fit: ImageFitMode): string {
  const fitClass =
    fit === "contain" ? "object-contain object-center" : "object-cover object-top";
  if (quality === "ultra") {
    return `${fitClass} contrast-[1.06] saturate-[1.06] brightness-[1.01] [image-rendering:-webkit-optimize-contrast]`;
  }
  if (quality === "hd") {
    return `${fitClass} contrast-[1.03] saturate-[1.03] [image-rendering:-webkit-optimize-contrast]`;
  }
  return fitClass;
}

async function normalizeUploadedPhoto(file: File): Promise<string> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error("يرجى اختيار صورة بصيغة JPG أو PNG أو WebP فقط.");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("حجم الصورة كبير جداً. الحد الأقصى هو 10 ميجابايت.");
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("تعذر قراءة الصورة المختارة."));
      el.src = objectUrl;
    });

    const scale = Math.min(1, MAX_UPLOAD_DIMENSION / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("تعذر معالجة الصورة في المتصفح.");

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, width, height);
    return canvas.toDataURL("image/jpeg", 0.94);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

interface SmoothSplitFrameProps {
  leftImage: string;
  rightImage: string;
  leftLabel: string;
  rightLabel: string;
  title: string;
  sliderTarget: number;
  onSliderTargetChange: (next: number) => void;
  quality: DisplayQuality;
  fit: ImageFitMode;
  zoom?: ZoomLevel;
  prefersCalmMotion: boolean;
  isMatchedRealPair: boolean;
  isUsingCustomerPhoto: boolean;
  frameClassName?: string;
  onRequestExpand?: () => void;
}

function SmoothSplitFrame({
  leftImage,
  rightImage,
  leftLabel,
  rightLabel,
  title,
  sliderTarget,
  onSliderTargetChange,
  quality,
  fit,
  zoom = 1,
  prefersCalmMotion,
  isMatchedRealPair,
  isUsingCustomerPhoto,
  frameClassName = "aspect-[4/3] sm:aspect-[16/11]",
  onRequestExpand,
}: SmoothSplitFrameProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // MotionValue + spring for silky 60fps+ slider motion without per-frame React renders
  const rawPercent = useMotionValue(sliderTarget);
  const smoothPercent = useSpring(
    rawPercent,
    prefersCalmMotion
      ? { stiffness: 2000, damping: 120, mass: 0.2 }
      : { stiffness: 320, damping: 34, mass: 0.55 }
  );

  useEffect(() => {
    rawPercent.set(sliderTarget);
  }, [sliderTarget, rawPercent]);

  const clipPath = useTransform(
    smoothPercent,
    (v) => `inset(0 ${Math.max(0, Math.min(100, 100 - v))}% 0 0)`
  );
  const dividerLeft = useTransform(
    smoothPercent,
    (v) => `${Math.max(0, Math.min(100, v))}%`
  );

  const updateFromClientX = (clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(0, Math.min(100, pct));
    rawPercent.set(clamped);
    onSliderTargetChange(Math.round(clamped));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore pointer capture errors on older browsers
    }
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore release errors
    }
  };

  const imageClass = getQualityImageClass(quality, fit);
  const highPriority = quality !== "standard";

  return (
    <div
      ref={containerRef}
      dir="ltr"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`group relative ${frameClassName} w-full rounded-2xl overflow-hidden border border-black/10 bg-[#111111] shadow-lg select-none touch-none cursor-ew-resize`}
    >
      {/* Right Base Image (with smooth crossfade & optional zoom) */}
      <motion.div
        className="absolute inset-0 w-full h-full origin-top"
        animate={{ scale: zoom }}
        transition={
          prefersCalmMotion
            ? { duration: 0.01 }
            : { type: "spring", stiffness: 260, damping: 30 }
        }
      >
        <AnimatePresence mode="sync" initial={false}>
          <motion.img
            key={`r-${rightImage}`}
            src={rightImage}
            alt={`${rightLabel}: ${title}`}
            decoding={highPriority ? "sync" : "async"}
            fetchPriority={highPriority ? "high" : "auto"}
            draggable={false}
            initial={prefersCalmMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersCalmMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className={`absolute inset-0 w-full h-full transition-[filter] duration-300 ${imageClass}`}
          />
        </AnimatePresence>
      </motion.div>

      {/* Left Clipped Overlay Image */}
      <motion.div
        style={{ clipPath }}
        className="absolute inset-0 overflow-hidden will-change-[clip-path]"
      >
        <motion.div
          className="absolute inset-0 w-full h-full origin-top"
          animate={{ scale: zoom }}
          transition={
            prefersCalmMotion
              ? { duration: 0.01 }
              : { type: "spring", stiffness: 260, damping: 30 }
          }
        >
          <AnimatePresence mode="sync" initial={false}>
            <motion.img
              key={`l-${leftImage}`}
              src={leftImage}
              alt={`${leftLabel}: ${title}`}
              decoding={highPriority ? "sync" : "async"}
              fetchPriority={highPriority ? "high" : "auto"}
              draggable={false}
              initial={prefersCalmMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersCalmMotion ? undefined : { opacity: 0 }}
              transition={{ duration: 0.28, ease: "easeOut" }}
              className={`absolute inset-0 w-full h-full transition-[filter] duration-300 ${imageClass}`}
            />
          </AnimatePresence>
        </motion.div>
      </motion.div>

      {/* Gold Split Divider & Tactile Handle */}
      <motion.div
        aria-hidden="true"
        className="absolute top-0 bottom-0 w-0.5 bg-[#c5a028] shadow-[0_0_14px_rgba(197,160,40,0.95)] pointer-events-none will-change-[left]"
        style={{ left: dividerLeft, translateX: "-50%" }}
      >
        <motion.div
          animate={{
            scale: isDragging ? 1.12 : 1,
            boxShadow: isDragging
              ? "0 0 0 6px rgba(197,160,40,0.28), 0 8px 24px rgba(0,0,0,0.42)"
              : "0 6px 20px rgba(0,0,0,0.35)",
          }}
          transition={{ type: "spring", stiffness: 420, damping: 28 }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#FFFFFF] border-2 border-[#c5a028] flex items-center justify-center text-[#8A650B]"
        >
          <ArrowLeftRight className="w-4 h-4" />
        </motion.div>
      </motion.div>

      {/* Corner Labels */}
      <span
        className={`absolute top-3 left-3 px-2.5 py-1 rounded-lg text-[11px] font-bold pointer-events-none ${
          leftLabel === "بعد"
            ? "bg-[#c5a028] text-[#0A0A0A] shadow"
            : "bg-black/72 backdrop-blur-sm border border-white/15 text-[#FFFFFF]"
        }`}
      >
        {leftLabel}
      </span>
      <span
        className={`absolute top-3 right-3 px-2.5 py-1 rounded-lg text-[11px] font-bold pointer-events-none ${
          rightLabel === "بعد"
            ? "bg-[#c5a028] text-[#0A0A0A] shadow"
            : "bg-black/72 backdrop-blur-sm border border-white/15 text-[#FFFFFF]"
        }`}
      >
        {rightLabel}
      </span>

      {/* Optional Expand Full-Screen High-Res Button */}
      {onRequestExpand && (
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onRequestExpand();
          }}
          aria-label="فتح المقارنة بدقة عالية بملء الشاشة"
          title="تكبير المقارنة بدقة عالية"
          className="absolute bottom-3 right-3 z-20 inline-flex items-center justify-center w-9 h-9 rounded-xl bg-black/70 hover:bg-[#c5a028] backdrop-blur-sm border border-white/20 hover:border-[#c5a028] text-white hover:text-[#0A0A0A] transition-colors cursor-pointer"
        >
          <Expand className="w-4 h-4" aria-hidden="true" />
        </button>
      )}

      {/* Bottom Center Mode + Quality Badge inside frame */}
      <span className="absolute bottom-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-black/72 backdrop-blur-sm border border-[#c5a028]/45 text-[11px] font-semibold text-white whitespace-nowrap pointer-events-none">
        {isMatchedRealPair ? (
          <>
            <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" aria-hidden="true" />
            <span>قبل/بعد حقيقي</span>
          </>
        ) : (
          <>
            <ImageIcon className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" aria-hidden="true" />
            <span>{isUsingCustomerPhoto ? "صورة العميل + ستايل مرجعي" : "معاينة ستايل مرجعي"}</span>
          </>
        )}
        {quality !== "standard" && (
          <span className="text-[#E6C575] font-mono text-[10px] border-s border-white/20 ps-1.5">
            {quality === "ultra" ? "4K" : "HD"}
          </span>
        )}
      </span>

      {/* Accessible range input for keyboard navigation */}
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={sliderTarget}
        onChange={(e) => onSliderTargetChange(Number(e.target.value))}
        aria-label={`تحريك شريط المقارنة قبل وبعد: ${title}`}
        className="sr-only"
      />
    </div>
  );
}

export default function BeforeAfterSlider({
  items,
  business,
  stylePresets,
}: BeforeAfterSliderProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const resolvedPresets =
    Array.isArray(stylePresets) && stylePresets.length > 0
      ? stylePresets
      : DEFAULT_STYLE_PRESETS;

  const [activeSampleIndex, setActiveSampleIndex] = useState(0);
  const [selectedStyleId, setSelectedStyleId] = useState<string>(
    () => resolvedPresets[0]?.id || "style-fade"
  );
  const [customerPhotoUrl, setCustomerPhotoUrl] = useState<string | null>(null);
  const [isSwapped, setIsSwapped] = useState(false);
  const [sliderPercent, setSliderPercent] = useState(50);
  const [displayQuality, setDisplayQuality] = useState<DisplayQuality>("hd");
  const [fitMode, setFitMode] = useState<ImageFitMode>("cover");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState<ZoomLevel>(1);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const { prefersCalmMotion, playClick, playChime, triggerHaptic } = usePreferences();

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxOpen(false);
        setZoomLevel(1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen]);

  if (!items || items.length === 0) return null;

  const safeSampleIndex = activeSampleIndex < items.length ? activeSampleIndex : 0;
  const activeSample = items[safeSampleIndex];

  const selectedStyle =
    resolvedPresets.find((preset) => preset.id === selectedStyleId) ||
    resolvedPresets[0];

  const isUsingCustomerPhoto = Boolean(customerPhotoUrl);
  const isMatchedRealPair = !isUsingCustomerPhoto && Boolean(selectedStyle.isRealPair);

  const displayTitle = isUsingCustomerPhoto
    ? selectedStyle.title
    : isMatchedRealPair && selectedStyle.id === "style-fade" && activeSample.category === "fades"
      ? activeSample.title
      : selectedStyle.title;

  const displayCategoryLabel = selectedStyle.categoryLabel;
  const displaySubtitle = isUsingCustomerPhoto
    ? "صورتك في خانة «قبل» مقابل ستايل مرجعي من أعمال الصالون في خانة «بعد»"
    : isMatchedRealPair
      ? selectedStyle.subtitle
      : "صورة مرجعية للستايل المختار لمقارنة التفاصيل مع حالة الشعر الحالية";
  const displayStyleNote = selectedStyle.styleNote;

  const rawBeforeImage = isUsingCustomerPhoto
    ? customerPhotoUrl || ""
    : sanitizeImageSrc(selectedStyle.sampleBeforeImage || activeSample.beforeImage);
  const rawAfterImage = sanitizeImageSrc(selectedStyle.afterImage);

  const leftSideImage = isSwapped ? rawAfterImage : rawBeforeImage;
  const rightSideImage = isSwapped ? rawBeforeImage : rawAfterImage;
  const leftLabel = isSwapped ? "بعد" : "قبل";
  const rightLabel = isSwapped ? "قبل" : "بعد";

  const handleSelectSampleTab = (idx: number) => {
    playClick();
    triggerHaptic(6);
    setActiveSampleIndex(idx);
    const chosen = items[idx];
    setSelectedStyleId(chosen?.category === "beard" ? "style-beard" : "style-fade");
    setSliderPercent(50);
    setIsSwapped(false);
  };

  const handleSelectStyle = (style: BeforeAfterStylePreset) => {
    playClick();
    triggerHaptic(6);
    setSelectedStyleId(style.id);
    if (style.id === "style-beard") {
      const beardIdx = items.findIndex((i) => i.category === "beard");
      if (beardIdx >= 0) setActiveSampleIndex(beardIdx);
    } else if (style.id === "style-fade") {
      const fadeIdx = items.findIndex((i) => i.category === "fades");
      if (fadeIdx >= 0) setActiveSampleIndex(fadeIdx);
    }
    setSliderPercent(50);
    setIsSwapped(false);
  };

  const handleCustomerPhotoReady = (dataUrl: string) => {
    playChime();
    triggerHaptic([10, 26, 14]);
    setUploadError(null);
    setCustomerPhotoUrl(dataUrl);
    setIsSwapped(false);
    setSliderPercent(50);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    try {
      setUploadError(null);
      const dataUrl = await normalizeUploadedPhoto(file);
      handleCustomerPhotoReady(dataUrl);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "تعذر رفع الصورة، يرجى المحاولة مجدداً."
      );
    }
  };

  const handleResetToSamples = () => {
    playClick();
    triggerHaptic(6);
    setCustomerPhotoUrl(null);
    setUploadError(null);
    setIsSwapped(false);
    setSelectedStyleId(resolvedPresets[0]?.id || "style-fade");
    setActiveSampleIndex(0);
    setSliderPercent(50);
  };

  const handleSwap = () => {
    playClick();
    triggerHaptic(8);
    setIsSwapped((prev) => !prev);
  };

  const handleQualityChange = (q: DisplayQuality) => {
    playClick();
    triggerHaptic(6);
    setDisplayQuality(q);
  };

  const handleToggleFit = () => {
    playClick();
    triggerHaptic(6);
    setFitMode((prev) => (prev === "cover" ? "contain" : "cover"));
  };

  const handleCycleZoom = (z: ZoomLevel) => {
    playClick();
    triggerHaptic(6);
    setZoomLevel(z);
  };

  const triggerFileUpload = () => {
    playClick();
    triggerHaptic(6);
    fileInputRef.current?.click();
  };

  const renderStyleStrip = (compact = false) => (
    <div
      role="tablist"
      aria-label="قائمة ستايلات الصالون"
      className="flex items-stretch gap-2.5 overflow-x-auto pb-1.5 snap-x"
    >
      {resolvedPresets.map((style) => {
        const isSelected = style.id === selectedStyleId;
        return (
          <button
            key={style.id}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => handleSelectStyle(style)}
            className={`group shrink-0 snap-start flex flex-col items-center gap-1.5 rounded-2xl border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c5a028] ${
              compact ? "w-[74px] sm:w-[82px] p-1.5" : "w-[82px] sm:w-[90px] p-2"
            } ${
              isSelected
                ? "bg-[#FBF6E6] border-[#c5a028] ring-2 ring-[#c5a028]/25 shadow-sm"
                : "bg-[#FFFFFF] border-black/10 hover:border-[#c5a028]/55 hover:bg-[#FAF8F3]"
            }`}
          >
            <div
              className={`${
                compact ? "w-10 h-10" : "w-12 h-12"
              } rounded-xl overflow-hidden border transition-all ${
                isSelected
                  ? "border-[#c5a028] scale-[1.03]"
                  : "border-black/10 group-hover:border-[#c5a028]/45"
              }`}
            >
              <img
                src={sanitizeImageSrc(style.thumb)}
                alt={style.shortLabel}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <span
              className={`text-[11px] leading-tight text-center font-semibold truncate w-full ${
                isSelected ? "text-[#7D5B07]" : "text-[#111111]/80"
              }`}
            >
              {style.shortLabel}
            </span>
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="mb-12 bg-[#FFFFFF]/94 backdrop-blur-md border border-black/[0.08] rounded-3xl p-5 sm:p-7 shadow-[0_14px_42px_rgba(0,0,0,0.06)] overflow-hidden">
      {/* Hidden safe raster file picker */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="sr-only"
        aria-label="رفع صورة للعميل"
      />

      {/* Top Row: Heading + Sample Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div className="space-y-1.5 min-w-0">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9E7711]">
            <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>مقارنة تفاعلية قبل وبعد</span>
          </div>
          <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#111111]">
            اسحب الشريط لمشاهدة دقة التحول
          </h3>
        </div>

        {items.length > 1 && !isUsingCustomerPhoto && (
          <div className="flex flex-wrap items-center gap-2">
            {items.map((item, idx) => {
              const active =
                (item.category === "beard" && selectedStyleId === "style-beard") ||
                (item.category === "fades" && selectedStyleId === "style-fade") ||
                (!selectedStyle.isRealPair && idx === safeSampleIndex);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectSampleTab(idx)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer min-h-[38px] ${
                    active && isMatchedRealPair
                      ? "bg-[#c5a028] border-[#c5a028] text-[#0A0A0A] shadow-sm"
                      : "bg-[#FFFFFF] border-black/10 text-[#111111]/75 hover:border-[#c5a028]/60"
                  }`}
                >
                  {item.categoryLabel}
                </button>
              );
            })}
          </div>
        )}

        {isUsingCustomerPhoto && (
          <button
            type="button"
            onClick={handleResetToSamples}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FAF8F3] hover:bg-[#FBF6E6] border border-[#c5a028]/45 text-xs font-bold text-[#8A650B] transition-colors cursor-pointer min-h-[38px] self-start lg:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>العودة للنماذج الحقيقية</span>
          </button>
        )}
      </div>

      {/* Main 2-Column Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Right-hand RTL Column (7 cols) */}
        <div className="lg:col-span-7 min-w-0 space-y-3">
          {/* Capture / Upload / Swap + High-Res Display Options Toolbar */}
          <div className="flex flex-col gap-2 p-2.5 rounded-2xl bg-[#FAF8F3] border border-[#c5a028]/25">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    triggerHaptic(8);
                    setCameraOpen(true);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#c5a028] hover:bg-[#D4AF37] text-[#0A0A0A] text-xs font-bold transition-colors shadow-sm cursor-pointer min-h-[38px] whitespace-nowrap"
                >
                  <Camera className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{isUsingCustomerPhoto ? "إعادة التقاط" : "التقاط صورة للعميل"}</span>
                </button>

                <button
                  type="button"
                  onClick={triggerFileUpload}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFFFFF] hover:bg-[#FBF6E6] border border-black/15 hover:border-[#c5a028]/60 text-[#111111] text-xs font-semibold transition-colors cursor-pointer min-h-[38px] whitespace-nowrap"
                >
                  <Upload className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>رفع صورة</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleSwap}
                  aria-label="تبديل صورتي قبل وبعد"
                  title="تبديل قبل / بعد"
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer min-h-[38px] whitespace-nowrap ${
                    isSwapped
                      ? "bg-[#FBF6E6] border-[#c5a028] text-[#8A650B]"
                      : "bg-[#FFFFFF] border-black/10 hover:border-[#c5a028]/50 text-[#111111]/75"
                  }`}
                >
                  <Repeat2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>تبديل</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    triggerHaptic(8);
                    setLightboxOpen(true);
                  }}
                  aria-label="عرض ملء الشاشة بدقة عالية"
                  title="ملء الشاشة بدقة عالية"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FFFFFF] hover:bg-[#FBF6E6] border border-black/10 hover:border-[#c5a028]/55 text-xs font-semibold text-[#111111]/80 hover:text-[#8A650B] transition-colors cursor-pointer min-h-[38px] whitespace-nowrap"
                >
                  <Maximize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">ملء الشاشة</span>
                </button>
              </div>
            </div>

            {/* Resolution Quality & Frame Fit Selector Row */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-black/[0.06]">
              <div
                role="group"
                aria-label="خيارات دقة العرض"
                className="inline-flex items-center p-0.5 rounded-xl bg-[#FFFFFF] border border-black/[0.08] gap-0.5"
              >
                {QUALITY_OPTIONS.map((opt) => {
                  const active = displayQuality === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleQualityChange(opt.id)}
                      aria-pressed={active}
                      title={opt.title}
                      className={`px-2.5 sm:px-3 py-1 rounded-[9px] text-[11px] font-bold transition-colors cursor-pointer min-h-[28px] whitespace-nowrap ${
                        active
                          ? "bg-[#c5a028] text-[#0A0A0A] shadow-sm"
                          : "text-[#111111]/65 hover:text-[#111111] hover:bg-black/[0.04]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleToggleFit}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl border text-[11px] font-semibold transition-colors cursor-pointer min-h-[30px] whitespace-nowrap ${
                  fitMode === "contain"
                    ? "bg-[#FBF6E6] border-[#c5a028] text-[#8A650B]"
                    : "bg-[#FFFFFF] border-black/10 text-[#111111]/70 hover:border-[#c5a028]/50"
                }`}
              >
                {fitMode === "contain" ? (
                  <>
                    <Minimize2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>إظهار الصورة كاملة</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>ملء الإطار</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {uploadError && (
            <div
              role="alert"
              className="px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700"
            >
              {uploadError}
            </div>
          )}

          {/* Smooth Spring-Driven Interactive Split Frame */}
          <SmoothSplitFrame
            leftImage={leftSideImage}
            rightImage={rightSideImage}
            leftLabel={leftLabel}
            rightLabel={rightLabel}
            title={displayTitle}
            sliderTarget={sliderPercent}
            onSliderTargetChange={setSliderPercent}
            quality={displayQuality}
            fit={fitMode}
            prefersCalmMotion={prefersCalmMotion}
            isMatchedRealPair={isMatchedRealPair}
            isUsingCustomerPhoto={isUsingCustomerPhoto}
            onRequestExpand={() => {
              playClick();
              triggerHaptic(8);
              setLightboxOpen(true);
            }}
          />

          {/* Horizontal Scrollable Style Icon Strip Below the Picture */}
          <div className="pt-1">
            <div className="flex items-center justify-between gap-2 mb-2 px-0.5">
              <p className="text-[11px] font-bold text-[#8A650B]">
                اختر الستايل للمقارنة السريعة
              </p>
              <span className="text-[10px] text-[#111111]/50">
                اسحب أفقياً لعرض جميع الستايلات
              </span>
            </div>
            {renderStyleStrip()}
          </div>

          {/* Quick Snap Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <button
              type="button"
              onClick={() => {
                playClick();
                triggerHaptic(6);
                setSliderPercent(isSwapped ? 0 : 100);
              }}
              className="flex-1 sm:flex-none px-3 py-2 rounded-lg bg-black/[0.04] hover:bg-black/[0.08] text-[#111111]/80 font-medium cursor-pointer transition-colors whitespace-nowrap"
            >
              عرض «قبل» بالكامل
            </button>
            <button
              type="button"
              onClick={() => {
                playClick();
                triggerHaptic(6);
                setSliderPercent(50);
              }}
              className="flex-1 sm:flex-none px-3 py-2 rounded-lg bg-[#FBF6E6] hover:bg-[#c5a028]/25 text-[#8A650B] font-semibold cursor-pointer transition-colors whitespace-nowrap"
            >
              منتصف المقارنة
            </button>
            <button
              type="button"
              onClick={() => {
                playClick();
                triggerHaptic(6);
                setSliderPercent(isSwapped ? 100 : 0);
              }}
              className="flex-1 sm:flex-none px-3 py-2 rounded-lg bg-black/[0.04] hover:bg-black/[0.08] text-[#111111]/80 font-medium cursor-pointer transition-colors whitespace-nowrap"
            >
              عرض «بعد» بالكامل
            </button>
          </div>
        </div>

        {/* Left-hand RTL Column (5 cols): Details & Style Note Action */}
        <motion.div
          key={`${selectedStyleId}-${isUsingCustomerPhoto ? "custom" : "sample"}`}
          initial={prefersCalmMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24 }}
          className="lg:col-span-5 space-y-4 min-w-0 lg:pt-2"
        >
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-block text-xs font-bold text-[#9E7711]">
                {displayCategoryLabel}
              </span>
              <span className="text-[11px] font-semibold text-[#111111]/55">
                · {isMatchedRealPair ? "قبل/بعد حقيقي" : "معاينة مرجعية"}
              </span>
            </div>
            <h4 className="font-serif text-xl sm:text-2xl font-bold text-[#111111] leading-snug">
              {displayTitle}
            </h4>
            <p className="text-xs sm:text-sm text-[#111111]/65 leading-relaxed">
              {displaySubtitle}
            </p>
          </div>

          {isUsingCustomerPhoto && (
            <div className="p-3.5 rounded-2xl bg-[#FBF6E6]/85 border border-[#c5a028]/40 text-xs text-[#7D5B07] leading-relaxed">
              تم وضع صورتك في جهة «قبل» وتبقى على جهازك فقط. اختر أي ستايل من الشريط أسفل الصورة
              لمقارنة التفاصيل مباشرةً مع نتائج الصالون المرجعية.
            </div>
          )}

          <div className="p-4 rounded-2xl bg-[#FAF8F3] border border-[#c5a028]/30 space-y-1.5">
            <p className="text-xs font-bold text-[#8A650B]">ملاحظة الستايل للعميل</p>
            <p className="text-xs sm:text-sm text-[#111111]/80 leading-relaxed">
              {displayStyleNote}
            </p>
          </div>

          <a
            href={buildStyleNoteWhatsAppUrl(business, displayTitle, displayStyleNote)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              playClick();
              triggerHaptic(8);
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#c5a028] hover:bg-[#D4AF37] text-[#0A0A0A] font-bold text-xs sm:text-sm transition-colors shadow-[0_8px_20px_rgba(197,160,40,0.28)] min-h-[46px]"
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>اطلب نفس هذا الستايل عبر واتساب</span>
          </a>
        </motion.div>
      </div>

      {/* Live Camera Capture Modal */}
      <CameraCaptureModal
        open={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onCapture={handleCustomerPhotoReady}
        onRequestUpload={triggerFileUpload}
      />

      {/* Full-Screen High-Resolution Comparison Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            dir="rtl"
            role="dialog"
            aria-modal="true"
            aria-label={`مقارنة عالية الدقة: ${displayTitle}`}
            onClick={() => {
              setLightboxOpen(false);
              setZoomLevel(1);
            }}
            className="fixed inset-0 z-[75] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          >
            <motion.div
              initial={prefersCalmMotion ? false : { opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersCalmMotion ? undefined : { opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.24 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-5xl bg-[#FFFFFF] border border-[#c5a028]/45 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[94vh]"
            >
              {/* Lightbox Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-black/[0.08] bg-[#FAF8F3]">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-[#9E7711]">
                    معاينة عالية الدقة · {displayCategoryLabel}
                  </p>
                  <h4 className="font-serif text-base sm:text-xl font-bold text-[#111111] truncate">
                    {displayTitle}
                  </h4>
                </div>

                <div className="flex items-center gap-2">
                  {/* Zoom Selector */}
                  <div
                    role="group"
                    aria-label="مستوى التكبير"
                    className="inline-flex items-center p-0.5 rounded-xl bg-[#FFFFFF] border border-black/10 gap-0.5"
                  >
                    <ZoomIn className="w-3.5 h-3.5 text-[#9E7711] mx-1.5" aria-hidden="true" />
                    {ZOOM_LEVELS.map((z) => (
                      <button
                        key={z}
                        type="button"
                        onClick={() => handleCycleZoom(z)}
                        aria-pressed={zoomLevel === z}
                        dir="ltr"
                        className={`px-2 py-1 rounded-lg text-[11px] font-mono font-bold transition-colors cursor-pointer ${
                          zoomLevel === z
                            ? "bg-[#c5a028] text-[#0A0A0A]"
                            : "text-[#111111]/70 hover:bg-black/[0.05]"
                        }`}
                      >
                        {z}×
                      </button>
                    ))}
                  </div>

                  {/* Quality Switch */}
                  <div
                    role="group"
                    aria-label="دقة العرض"
                    className="hidden sm:inline-flex items-center p-0.5 rounded-xl bg-[#FFFFFF] border border-black/10 gap-0.5"
                  >
                    {QUALITY_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleQualityChange(opt.id)}
                        aria-pressed={displayQuality === opt.id}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                          displayQuality === opt.id
                            ? "bg-[#c5a028] text-[#0A0A0A]"
                            : "text-[#111111]/65 hover:bg-black/[0.05]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleSwap}
                    aria-label="تبديل قبل وبعد"
                    title="تبديل قبل / بعد"
                    className="p-2 rounded-xl bg-[#FFFFFF] hover:bg-[#FBF6E6] border border-black/10 hover:border-[#c5a028] text-[#111111]/80 cursor-pointer"
                  >
                    <Repeat2 className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setLightboxOpen(false);
                      setZoomLevel(1);
                    }}
                    aria-label="إغلاق المعاينة"
                    className="p-2 rounded-xl bg-black/[0.05] hover:bg-black/[0.12] text-[#111111]/80 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Expanded Smooth Split Viewer */}
              <div className="p-3 sm:p-5 overflow-y-auto space-y-3 bg-[#FFFFFF]">
                <SmoothSplitFrame
                  leftImage={leftSideImage}
                  rightImage={rightSideImage}
                  leftLabel={leftLabel}
                  rightLabel={rightLabel}
                  title={displayTitle}
                  sliderTarget={sliderPercent}
                  onSliderTargetChange={setSliderPercent}
                  quality={displayQuality}
                  fit={fitMode}
                  zoom={zoomLevel}
                  prefersCalmMotion={prefersCalmMotion}
                  isMatchedRealPair={isMatchedRealPair}
                  isUsingCustomerPhoto={isUsingCustomerPhoto}
                  frameClassName="aspect-[4/3] sm:aspect-[16/10] max-h-[60vh] mx-auto"
                />

                {/* Quick Style Switcher inside Lightbox */}
                {renderStyleStrip(true)}

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSliderPercent(isSwapped ? 0 : 100)}
                      className="px-3 py-1.5 rounded-lg bg-black/[0.05] hover:bg-black/[0.1] font-medium cursor-pointer"
                    >
                      عرض «قبل»
                    </button>
                    <button
                      type="button"
                      onClick={() => setSliderPercent(50)}
                      className="px-3 py-1.5 rounded-lg bg-[#FBF6E6] text-[#8A650B] font-semibold cursor-pointer"
                    >
                      المنتصف
                    </button>
                    <button
                      type="button"
                      onClick={() => setSliderPercent(isSwapped ? 100 : 0)}
                      className="px-3 py-1.5 rounded-lg bg-black/[0.05] hover:bg-black/[0.1] font-medium cursor-pointer"
                    >
                      عرض «بعد»
                    </button>
                    <button
                      type="button"
                      onClick={handleToggleFit}
                      className="px-3 py-1.5 rounded-lg border border-black/10 hover:border-[#c5a028] font-medium cursor-pointer"
                    >
                      {fitMode === "contain" ? "ملء الإطار" : "الصورة كاملة"}
                    </button>
                  </div>

                  <a
                    href={buildStyleNoteWhatsAppUrl(business, displayTitle, displayStyleNote)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      playClick();
                      triggerHaptic(8);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#c5a028] hover:bg-[#D4AF37] text-[#0A0A0A] font-bold transition-colors shadow-sm"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>اطلب نفس هذا الستايل</span>
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
