import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";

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
 * 2027 physics-driven 3D depth reveal: springs cleanly from Z-depth and
 * subtle X-axis perspective tilt into resting alignment.
 */
export function DepthReveal3D({
  children,
  className = "",
  delay = 0,
  yOffset = 22,
  rotateXDeg = 6,
  scaleFrom = 0.965,
  amount = 0.12,
}: DepthReveal3DProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={
        prefersReducedMotion
          ? false
          : {
              opacity: 0,
              y: yOffset,
              rotateX: rotateXDeg,
              scale: scaleFrom,
              transformPerspective: 1150,
            }
      }
      whileInView={{
        opacity: 1,
        y: 0,
        rotateX: 0,
        scale: 1,
      }}
      viewport={{ once: true, amount }}
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : {
              type: "spring",
              stiffness: 210,
              damping: 26,
              mass: 0.78,
              delay,
            }
      }
      style={{ transformStyle: "preserve-3d", willChange: "transform, opacity" }}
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
 * 2027 tactile 3D perspective surface with GPU-accelerated spring tilt,
 * pointer-tracked specular light sheen, diagonal sweep on hover,
 * and refined elevation shadow.
 */
export function Tilt3DCard({
  children,
  className = "",
  maxTilt = 6.5,
  glowOpacity = 0.16,
  enableHoverLift = true,
}: Tilt3DCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [isCoarsePointer, setIsCoarsePointer] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(pointer: coarse)");
    setIsCoarsePointer(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setIsCoarsePointer(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawGlowX = useMotionValue(50);
  const rawGlowY = useMotionValue(50);

  const springConfig = { stiffness: 270, damping: 24, mass: 0.55 };
  const rotateX = useSpring(rawRotateX, springConfig);
  const rotateY = useSpring(rawRotateY, springConfig);
  const glowX = useSpring(rawGlowX, { stiffness: 230, damping: 26 });
  const glowY = useSpring(rawGlowY, { stiffness: 230, damping: 26 });

  const specularBg = useMotionTemplate`radial-gradient(circle 250px at ${glowX}% ${glowY}%, rgba(212, 175, 55, ${glowOpacity}), rgba(255, 255, 255, 0.24) 40%, transparent 72%)`;

  const disableTilt = Boolean(prefersReducedMotion || isCoarsePointer);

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

  return (
    <motion.div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.988 }}
      style={
        disableTilt
          ? undefined
          : {
              transformPerspective: 1100,
              rotateX,
              rotateY,
              transformStyle: "preserve-3d",
              willChange: "transform",
            }
      }
      className={`relative transition-shadow duration-300 ${
        enableHoverLift && isHovered
          ? "shadow-[0_18px_46px_rgba(0,0,0,0.085),0_0_0_1px_rgba(212,175,55,0.38)]"
          : ""
      } ${className}`}
    >
      {children}

      {/* Soft dynamic specular highlight + subtle brushed sheen */}
      {!disableTilt && (
        <motion.div
          aria-hidden="true"
          style={{ background: specularBg }}
          className={`pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300 z-20 ${
            isHovered ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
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
 * Gentle GPU-accelerated idle 3D float & micro-sway for barber tool renders.
 */
export function FloatingTool3D({
  children,
  phaseDelay = 0,
  className = "",
}: FloatingTool3DProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      animate={{
        y: [0, -4.5, 0],
        rotateY: [-5, 5, -5],
        rotateZ: [-1.4, 1.4, -1.4],
      }}
      transition={{
        duration: 4.2,
        repeat: Infinity,
        ease: "easeInOut",
        delay: phaseDelay,
      }}
      style={{
        transformPerspective: 600,
        transformStyle: "preserve-3d",
        willChange: "transform",
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
