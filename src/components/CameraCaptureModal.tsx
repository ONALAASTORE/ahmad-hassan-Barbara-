import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Camera,
  Check,
  RefreshCw,
  RotateCcw,
  SwitchCamera,
  Upload,
  X,
} from "lucide-react";

interface CameraCaptureModalProps {
  open: boolean;
  onClose: () => void;
  onCapture: (dataUrl: string) => void;
  onRequestUpload: () => void;
}

const MAX_CAPTURE_DIMENSION = 2048;

export default function CameraCaptureModal({
  open,
  onClose,
  onCapture,
  onRequestUpload,
}: CameraCaptureModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [hasMultipleCameras, setHasMultipleCameras] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [starting, setStarting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [capturedUrl, setCapturedUrl] = useState<string | null>(null);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraReady(false);
  }, []);

  const startCamera = useCallback(
    async (mode: "user" | "environment") => {
      stopStream();
      setErrorMsg(null);
      setStarting(true);

      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices ||
        typeof navigator.mediaDevices.getUserMedia !== "function"
      ) {
        setStarting(false);
        setErrorMsg(
          "المتصفح لا يدعم تشغيل الكاميرا المباشرة هنا. يمكنك رفع صورة من الجهاز بدلاً من ذلك."
        );
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: mode },
            width: { ideal: 1920 },
            height: { ideal: 1440 },
          },
          audio: false,
        });

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }

        setCameraReady(true);

        // Check whether front/back switching is available
        try {
          const devices = await navigator.mediaDevices.enumerateDevices();
          const videoInputs = devices.filter((d) => d.kind === "videoinput");
          setHasMultipleCameras(videoInputs.length > 1);
        } catch {
          setHasMultipleCameras(false);
        }
      } catch (err) {
        const name = err instanceof DOMException ? err.name : "";
        if (name === "NotAllowedError" || name === "PermissionDeniedError") {
          setErrorMsg(
            "تم رفض صلاحية الوصول للكاميرا. يرجى السماح بالكاميرا من إعدادات المتصفح أو استخدام زر «رفع صورة»."
          );
        } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
          setErrorMsg(
            "لم يتم العثور على كاميرا متصلة بهذا الجهاز. يمكنك رفع صورة للعميل مباشرة."
          );
        } else {
          setErrorMsg(
            "تعذر تشغيل الكاميرا حالياً. يمكنك إعادة المحاولة أو رفع صورة من الجهاز."
          );
        }
      } finally {
        setStarting(false);
      }
    },
    [stopStream]
  );

  useEffect(() => {
    if (!open) {
      stopStream();
      setCapturedUrl(null);
      setErrorMsg(null);
      return;
    }

    if (!capturedUrl) {
      startCamera(facingMode);
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      stopStream();
    };
  }, [open, facingMode, capturedUrl, startCamera, stopStream, onClose]);

  const handleFlipCamera = () => {
    setFacingMode((prev) => (prev === "user" ? "environment" : "user"));
  };

  const handleSnap = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;

    const srcW = video.videoWidth;
    const srcH = video.videoHeight;
    const scale = Math.min(1, MAX_CAPTURE_DIMENSION / Math.max(srcW, srcH));
    const destW = Math.max(1, Math.round(srcW * scale));
    const destH = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement("canvas");
    canvas.width = destW;
    canvas.height = destH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Mirror selfie captures so saved image matches live preview
    if (facingMode === "user") {
      ctx.translate(destW, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, destW, destH);

    const dataUrl = canvas.toDataURL("image/jpeg", 0.94);
    stopStream();
    setCapturedUrl(dataUrl);
  };

  const handleRetake = () => {
    setCapturedUrl(null);
  };

  const handleConfirm = () => {
    if (!capturedUrl) return;
    onCapture(capturedUrl);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          dir="rtl"
          role="dialog"
          aria-modal="true"
          aria-label="التقاط صورة للعميل"
          onClick={onClose}
          className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-[#FFFFFF] border border-[#D4AF37]/40 rounded-3xl overflow-hidden shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-black/[0.08]">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#FBF6E6] border border-[#D4AF37]/45 flex items-center justify-center text-[#9E7711] shrink-0">
                  <Camera className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-serif text-lg font-bold text-[#111111] truncate">
                    التقاط صورة للعميل
                  </h3>
                  <p className="text-[11px] text-[#111111]/60 truncate">
                    تُحفظ محلياً في جهازك وتُعيَّن تلقائياً كصورة «قبل»
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="إغلاق الكاميرا"
                className="p-2 rounded-xl bg-black/[0.04] hover:bg-black/[0.09] text-[#111111]/70 hover:text-[#111111] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Viewport */}
            <div className="relative aspect-[4/3] w-full bg-[#0F0F0F] overflow-hidden">
              {capturedUrl ? (
                <img
                  src={capturedUrl}
                  alt="معاينة صورة العميل الملتقطة"
                  className="w-full h-full object-cover object-top"
                />
              ) : errorMsg ? (
                <div className="w-full h-full flex flex-col items-center justify-center text-center px-6 py-8 gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37]">
                    <Camera className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <p className="text-sm text-white/85 leading-relaxed max-w-sm">
                    {errorMsg}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => startCamera(facingMode)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors cursor-pointer min-h-[40px]"
                    >
                      <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>إعادة المحاولة</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onRequestUpload();
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#E6C575] text-[#0A0A0A] text-xs font-bold transition-colors cursor-pointer min-h-[40px]"
                    >
                      <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>رفع صورة من الجهاز</span>
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className={`w-full h-full object-cover ${
                      facingMode === "user" ? "-scale-x-100" : ""
                    }`}
                  />
                  {/* Subtle Gold Framing Oval */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  >
                    <div className="w-[52%] h-[78%] rounded-[50%] border border-dashed border-[#D4AF37]/65 shadow-[0_0_0_9999px_rgba(0,0,0,0.22)]" />
                  </div>
                  {starting && (
                    <div className="absolute inset-0 bg-black/55 flex items-center justify-center text-white text-xs font-semibold">
                      جاري تشغيل الكاميرا...
                    </div>
                  )}
                  {hasMultipleCameras && cameraReady && (
                    <button
                      type="button"
                      onClick={handleFlipCamera}
                      aria-label="تبديل الكاميرا الأمامية والخلفية"
                      title="تبديل الكاميرا"
                      className="absolute top-3 start-3 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-black/65 hover:bg-black/80 backdrop-blur-sm border border-white/20 text-white text-xs font-semibold cursor-pointer min-h-[38px]"
                    >
                      <SwitchCamera className="w-4 h-4" aria-hidden="true" />
                      <span>تبديل</span>
                    </button>
                  )}
                </>
              )}
            </div>

            {/* Footer Controls */}
            <div className="px-5 py-4 bg-[#FAF8F3] border-t border-black/[0.08] flex items-center justify-between gap-3">
              {capturedUrl ? (
                <>
                  <button
                    type="button"
                    onClick={handleRetake}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#FFFFFF] hover:bg-black/[0.04] border border-black/15 text-[#111111] text-xs font-semibold transition-colors cursor-pointer min-h-[42px]"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>إعادة الالتقاط</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirm}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#c5a028] hover:bg-[#D4AF37] text-[#0A0A0A] text-xs sm:text-sm font-bold transition-colors shadow-sm cursor-pointer min-h-[42px]"
                  >
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>اعتماد الصورة كـ «قبل»</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onRequestUpload();
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#FFFFFF] hover:bg-[#FBF6E6] border border-black/15 text-[#111111] text-xs font-semibold transition-colors cursor-pointer min-h-[42px]"
                  >
                    <Upload className="w-4 h-4" aria-hidden="true" />
                    <span>رفع صورة</span>
                  </button>

                  <button
                    type="button"
                    disabled={!cameraReady}
                    onClick={handleSnap}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#c5a028] hover:bg-[#D4AF37] disabled:opacity-50 text-[#0A0A0A] text-xs sm:text-sm font-bold transition-colors shadow-sm cursor-pointer disabled:cursor-not-allowed min-h-[42px]"
                  >
                    <Camera className="w-4 h-4" aria-hidden="true" />
                    <span>التقاط الصورة الآن</span>
                  </button>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
