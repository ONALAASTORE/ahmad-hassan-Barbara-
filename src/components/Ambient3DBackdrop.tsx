import React, { useEffect, useRef } from "react";
import { usePreferences } from "../context/PreferencesContext";

interface GoldParticle {
  x: number;
  y: number;
  z: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
}

/**
 * Lightweight DPR-aware ambient gold dust backdrop for desktop viewports.
 * Automatically disables canvas animation on mobile/touch devices or when
 * calm motion is active to preserve battery and smooth scrolling.
 */
export default function Ambient3DBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { prefersCalmMotion } = usePreferences();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersCalmMotion || typeof window === "undefined") return;

    const isMobileOrTouch =
      window.innerWidth < 768 || window.matchMedia("(pointer: coarse)").matches;
    if (isMobileOrTouch) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;

    const particles: GoldParticle[] = [];

    const initParticles = () => {
      particles.length = 0;
      const count = Math.min(18, Math.max(10, Math.round((width * height) / 95000)));
      for (let i = 0; i < count; i++) {
        const z = 0.35 + Math.random() * 0.65;
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          z,
          r: (1.4 + Math.random() * 2.6) * z,
          vx: (Math.random() - 0.5) * 0.12 * z,
          vy: -(0.06 + Math.random() * 0.14) * z,
          alpha: 0.08 + Math.random() * 0.16 * z,
          phase: Math.random() * Math.PI * 2,
        });
      }
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      if (width < 768) {
        particles.length = 0;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }
      dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initParticles();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (width === 0 || height === 0) return;
      pointerX = (e.clientX / width - 0.5) * 2;
      pointerY = (e.clientY / height - 0.5) * 2;
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let time = 0;
    const render = () => {
      if (document.hidden || width < 768) {
        rafId = window.requestAnimationFrame(render);
        return;
      }
      time += 0.016;
      smoothX += (pointerX - smoothX) * 0.04;
      smoothY += (pointerY - smoothY) * 0.04;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -12) {
          p.y = height + 12;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;

        const px = p.x - smoothX * 18 * p.z;
        const py = p.y - smoothY * 12 * p.z;
        const twinkle = 0.72 + Math.sin(time * 1.2 + p.phase) * 0.28;

        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(212, 175, 55, ${(p.alpha * twinkle).toFixed(3)})`;
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [prefersCalmMotion]);

  if (prefersCalmMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="hidden md:block fixed inset-0 z-[1] pointer-events-none"
    />
  );
}
