import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "motion/react";
import { usePreferences } from "../context/PreferencesContext";

export interface DisplayProfile {
  dpr: number;
  isUltraHD: boolean;
  is8K: boolean;
}

/**
 * Detects compact mobile viewports or touch-primary devices so heavy 3D tilts
 * and continuous animations automatically simplify for smooth mobile performance.
 */
export function useIsCompactMobile(): boolean {
  const [isCompact, setIsCompact] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.innerWidth < 768 || window.matchMedia("(pointer: coarse)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(pointer: coarse)");
    const update = () => setIsCompact(window.innerWidth < 768 || mq.matches);
    update();
    window.addEventListener("resize", update, { passive: true });
    mq.addEventListener("change", update);
    return () => {
      window.removeEventListener("resize", update);
      mq.removeEventListener("change", update);
    };
  }, []);

  return isCompact;
}

/**
 * Tracks live screen devicePixelRatio (capped safely for smooth scaling).
 */
export function useDevicePixelRatio(): number {
  const [dpr, setDpr] = useState<number>(() =>
    typeof window !== "undefined" ? Math.min(4, Math.max(1, window.devicePixelRatio || 1)) : 1
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    let mq: MediaQueryList | null = null;
    const update = () => {
      setDpr(Math.min(4, Math.max(1, window.devicePixelRatio || 1)));
      if (mq) mq.removeEventListener("change", update);
      mq = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
      mq.addEventListener("change", update);
    };
    update();
    return () => {
      if (mq) mq.removeEventListener("change", update);
    };
  }, []);

  return dpr;
}

export function useDisplayProfile(): DisplayProfile {
  const dpr = useDevicePixelRatio();
  const [width, setWidth] = useState<number>(() =>
    typeof window !== "undefined" ? window.innerWidth : 1440
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const is8K = width >= 3840;
  const isUltraHD = is8K || width >= 2560 || dpr >= 2;
  return { dpr, isUltraHD, is8K };
}

interface DepthReveal3DProps {
  key?: React.Key;
  children: React.ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
  rotateXDeg?: number;
  scaleFrom?: number;
  amount?: number;
}

/**
 * Adaptive reveal animation: lightweight fade/slide on mobile for fast scrolling,
 * subtle perspective lift on desktop.
 */
export function DepthReveal3D({
  children,
  className = "",
  delay = 0,
  yOffset = 20,
  rotateXDeg = 5,
  scaleFrom = 0.98,
  amount = 0.1,
}: DepthReveal3DProps) {
  const { prefersCalmMotion: prefersReducedMotion } = usePreferences();
  const isCompact = useIsCompactMobile();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={
        isCompact
          ? { opacity: 0, y: Math.min(14, yOffset) }
          : {
              opacity: 0,
              y: yOffset,
              rotateX: rotateXDeg,
              scale: scaleFrom,
              transformPerspective: 1200,
            }
      }
      whileInView={{
        opacity: 1,
        y: 0,
        rotateX: 0,
        scale: 1,
      }}
      viewport={{ once: true, amount }}
      transition={{
        duration: isCompact ? 0.28 : 0.45,
        ease: [0.22, 1, 0.36, 1],
        delay: isCompact ? Math.min(delay, 0.08) : delay,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface Tilt3DCardProps {
  key?: React.Key;
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  glowOpacity?: number;
  enableHoverLift?: boolean;
}

/**
 * Lightweight tilt surface: completely flat/native on mobile & touch devices,
 * smooth spring hover tilt with soft spotlight sheen on desktop pointers.
 */
export function Tilt3DCard({
  children,
  className = "",
  maxTilt = 6,
  glowOpacity = 0.16,
  enableHoverLift = true,
}: Tilt3DCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const { prefersCalmMotion: prefersReducedMotion } = usePreferences();
  const isCompact = useIsCompactMobile();
  const [isHovered, setIsHovered] = useState(false);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawGlowX = useMotionValue(50);
  const rawGlowY = useMotionValue(50);

  const springConfig = { stiffness: 260, damping: 24, mass: 0.52 };
  const rotateX = useSpring(rawRotateX, springConfig);
  const rotateY = useSpring(rawRotateY, springConfig);
  const glowX = useSpring(rawGlowX, { stiffness: 230, damping: 25 });
  const glowY = useSpring(rawGlowY, { stiffness: 230, damping: 25 });

  const specularBg = useMotionTemplate`radial-gradient(circle 280px at ${glowX}% ${glowY}%, rgba(212, 175, 55, ${glowOpacity}), rgba(255, 255, 255, 0.28) 38%, transparent 72%)`;

  const disableTilt = Boolean(prefersReducedMotion || isCompact);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disableTilt || !cardRef.current || e.pointerType === "touch") return;
    const rect = cardRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    rawRotateY.set((px - 0.5) * 2 * maxTilt);
    rawRotateX.set(-(py - 0.5) * 2 * maxTilt);
    rawGlowX.set(px * 100);
    rawGlowY.set(py * 100);
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disableTilt || e.pointerType === "touch") return;
    setIsHovered(true);
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    rawRotateX.set(0);
    rawRotateY.set(0);
    rawGlowX.set(50);
    rawGlowY.set(50);
  };

  if (disableTilt) {
    return <div className={`relative ${className}`}>{children}</div>;
  }

  return (
    <motion.div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      whileTap={{ scale: 0.99 }}
      transition={{ type: "spring", stiffness: 280, damping: 24 }}
      style={{
        transformPerspective: 1200,
        rotateX,
        rotateY,
      }}
      className={`relative transition-shadow duration-300 ${
        enableHoverLift && isHovered
          ? "shadow-[0_22px_50px_rgba(0,0,0,0.1),0_0_0_1px_rgba(212,175,55,0.45)]"
          : ""
      } ${className}`}
    >
      {children}

      <motion.div
        aria-hidden="true"
        style={{ background: specularBg }}
        className={`pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300 z-20 ${
          isHovered ? "opacity-100" : "opacity-0"
        }`}
      />
    </motion.div>
  );
}

interface FloatingTool3DProps {
  key?: React.Key;
  children: React.ReactNode;
  phaseDelay?: number;
  className?: string;
}

/**
 * Gentle float for desktop barber tools; static on mobile/touch for fast rendering.
 */
export function FloatingTool3D({
  children,
  phaseDelay = 0,
  className = "",
}: FloatingTool3DProps) {
  const { prefersCalmMotion: prefersReducedMotion } = usePreferences();
  const isCompact = useIsCompactMobile();

  if (prefersReducedMotion || isCompact) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      animate={{
        y: [0, -5, 0],
        rotateZ: [-0.8, 0.8, -0.8],
      }}
      transition={{
        duration: 4.8,
        repeat: Infinity,
        ease: "easeInOut",
        delay: phaseDelay,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
