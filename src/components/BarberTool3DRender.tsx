import React, { useId } from "react";
import { ToolIconKey } from "../config/barberConfig";

interface BarberTool3DRenderProps {
  iconKey: ToolIconKey;
  size?: "sm" | "lg";
}

/**
 * Ultra-HD 8K vector 3D studio renders for Ahmad Hassan Barber's core tools
 * (Cordless Clippers, Japanese Steel Shears, Straight Razor, Pomade & Clay Kit).
 * Uses scoped SVG metallic gradients (via useId), non-scaling 1px hairlines,
 * studio sheen sweep, and multi-plane Z-depth layering so every curve stays
 * razor-sharp across 1080p, 4K, and 8K HiDPI displays.
 */
export default function BarberTool3DRender({
  iconKey,
  size = "lg",
}: BarberTool3DRenderProps) {
  const uid = useId().replace(/:/g, "");
  const isSmall = size === "sm";
  const boxClass = isSmall ? "w-14 h-14 rounded-xl" : "w-full h-36 sm:h-40 rounded-2xl";

  const id = (name: string) => `${uid}-${name}`;

  return (
    <div
      className={`relative ${boxClass} studio-shimmer bg-[linear-gradient(155deg,#FFFFFF_0%,#F9F7F1_52%,#F2EBD5_100%)] border border-[#D4AF37]/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.98),0_12px_32px_rgba(212,175,55,0.14)] flex items-center justify-center overflow-hidden preserve-3d`}
    >
      {/* Subtle 8K Studio Backdrop Halo */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(212,175,55,0.22),rgba(255,250,235,0.14)_45%,transparent_72%)] pointer-events-none"
      />

      {/* Recessed Ground Shadow Pedestal Plane (Z = 4px) */}
      <div
        aria-hidden="true"
        style={{ transform: "translateZ(4px)" }}
        className={`absolute bottom-2.5 ${
          isSmall ? "w-9 h-1.5" : "w-28 h-3"
        } rounded-full bg-black/14 blur-[3.5px] pointer-events-none tool-halo-pulse`}
      />

      {/* Mid Brushed-Gold Architectural Bevel Ring (Z = 14px) */}
      {!isSmall && (
        <div
          aria-hidden="true"
          style={{ transform: "translateZ(14px)" }}
          className="absolute w-28 h-28 rounded-full border border-[#D4AF37]/28 bg-[radial-gradient(circle,transparent_58%,rgba(212,175,55,0.08)_100%)] pointer-events-none"
        />
      )}

      {/* Elevated Crisp Vector 3D Tool Plane (Z = 28px) */}
      <div
        style={{ transform: "translateZ(28px)" }}
        className={`relative z-10 flex items-center justify-center ${
          isSmall ? "w-10 h-10" : "w-28 h-28"
        }`}
      >
        {iconKey === "clippers" && (
          <svg
            viewBox="0 0 120 120"
            className="w-full h-full drop-shadow-[0_12px_16px_rgba(0,0,0,0.16)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={id("clipperGold")} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFF5CC" />
                <stop offset="42%" stopColor="#D4AF37" />
                <stop offset="100%" stopColor="#9A7110" />
              </linearGradient>
              <linearGradient id={id("clipperBody")} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#32353E" />
                <stop offset="52%" stopColor="#141519" />
                <stop offset="100%" stopColor="#090A0C" />
              </linearGradient>
              <linearGradient id={id("bladeSteel")} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="48%" stopColor="#D4D4D8" />
                <stop offset="100%" stopColor="#9CA3AF" />
              </linearGradient>
            </defs>

            <g transform="rotate(-24 60 60)">
              {/* Precision Teeth Blade */}
              <rect
                x="41"
                y="14"
                width="38"
                height="12"
                rx="2"
                fill={`url(#${id("bladeSteel")})`}
                stroke="#6B7280"
                strokeWidth="0.9"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d="M44 14v5 M49 14v5 M54 14v5 M59 14v5 M64 14v5 M69 14v5 M74 14v5"
                stroke="#374151"
                strokeWidth="1.2"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
              {/* Gold Guard Neck */}
              <rect x="43" y="25" width="34" height="7" rx="1.5" fill={`url(#${id("clipperGold")})`} />
              {/* Brushed Dark Metallic Clipper Body */}
              <rect
                x="41"
                y="31"
                width="38"
                height="66"
                rx="11"
                fill={`url(#${id("clipperBody")})`}
                stroke="#4B505E"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
              {/* Specular Vertical Rim Highlight */}
              <rect x="45" y="36" width="3" height="54" rx="1.5" fill="#FFFFFF" opacity="0.16" />
              {/* Center Gold Spine & Power Emblem */}
              <rect x="52" y="39" width="16" height="44" rx="8" fill={`url(#${id("clipperGold")})`} opacity="0.96" />
              <circle cx="60" cy="52" r="4" fill="#111111" />
              <circle cx="60" cy="52" r="1.6" fill="#FFF3C4" />
              {/* Taper Lever */}
              <path
                d="M36 33h6v14l-5 2z"
                fill={`url(#${id("clipperGold")})`}
                stroke="#8A640B"
                strokeWidth="0.8"
                vectorEffect="non-scaling-stroke"
              />
              {/* Hanging Gold Ring */}
              <circle
                cx="60"
                cy="101"
                r="4.5"
                fill="none"
                stroke={`url(#${id("clipperGold")})`}
                strokeWidth="2.2"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          </svg>
        )}

        {iconKey === "shears" && (
          <svg
            viewBox="0 0 120 120"
            className="w-full h-full drop-shadow-[0_12px_16px_rgba(0,0,0,0.16)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={id("steelBladeA")} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="50%" stopColor="#D8D8DC" />
                <stop offset="100%" stopColor="#71717A" />
              </linearGradient>
              <linearGradient id={id("shearsGold")} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFF4BE" />
                <stop offset="48%" stopColor="#D4AF37" />
                <stop offset="100%" stopColor="#997011" />
              </linearGradient>
            </defs>

            {/* Left Blade */}
            <path
              d="M60 56 L30 16 C28 14 33 12 37 16 L66 54 Z"
              fill={`url(#${id("steelBladeA")})`}
              stroke="#52525B"
              strokeWidth="0.9"
              vectorEffect="non-scaling-stroke"
            />
            {/* Right Blade */}
            <path
              d="M60 56 L90 16 C92 14 87 12 83 16 L54 54 Z"
              fill={`url(#${id("steelBladeA")})`}
              stroke="#52525B"
              strokeWidth="0.9"
              vectorEffect="non-scaling-stroke"
            />
            {/* Gold Shank & Tension Screw */}
            <path
              d="M55 55 L42 82 M65 55 L78 82"
              stroke={`url(#${id("shearsGold")})`}
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <circle cx="60" cy="54" r="5" fill={`url(#${id("shearsGold")})`} stroke="#7C590A" strokeWidth="1" />
            <circle cx="60" cy="54" r="1.8" fill="#18181B" />
            {/* Finger Rings */}
            <circle
              cx="38"
              cy="91"
              r="11"
              fill="none"
              stroke={`url(#${id("shearsGold")})`}
              strokeWidth="4.5"
            />
            <circle
              cx="82"
              cy="91"
              r="11"
              fill="none"
              stroke={`url(#${id("shearsGold")})`}
              strokeWidth="4.5"
            />
            {/* Tang Rest */}
            <path
              d="M89 100 Q96 105 99 98"
              fill="none"
              stroke={`url(#${id("shearsGold")})`}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </svg>
        )}

        {iconKey === "razor" && (
          <svg
            viewBox="0 0 120 120"
            className="w-full h-full drop-shadow-[0_12px_16px_rgba(0,0,0,0.16)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={id("razorHandle")} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#323338" />
                <stop offset="50%" stopColor="#111113" />
                <stop offset="100%" stopColor="#3F3F46" />
              </linearGradient>
              <linearGradient id={id("razorEdge")} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="55%" stopColor="#E4E4E7" />
                <stop offset="100%" stopColor="#9CA3AF" />
              </linearGradient>
              <linearGradient id={id("razorGold")} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFF5C4" />
                <stop offset="50%" stopColor="#D4AF37" />
                <stop offset="100%" stopColor="#9E7410" />
              </linearGradient>
            </defs>

            {/* Open Blade */}
            <path
              d="M36 52 L88 22 C93 20 97 23 95 28 L88 38 L42 62 Z"
              fill={`url(#${id("razorEdge")})`}
              stroke="#6B7280"
              strokeWidth="0.9"
              vectorEffect="non-scaling-stroke"
            />
            {/* Gold Spine */}
            <path
              d="M36 52 L89 22"
              stroke={`url(#${id("razorGold")})`}
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            {/* Brushed Ebony & Gold Handle */}
            <path
              d="M35 55 L82 88 C88 92 85 101 77 98 L28 65 C24 62 29 53 35 55 Z"
              fill={`url(#${id("razorHandle")})`}
              stroke={`url(#${id("razorGold")})`}
              strokeWidth="1.2"
              vectorEffect="non-scaling-stroke"
            />
            {/* Pivot Pin */}
            <circle cx="34" cy="59" r="3.8" fill={`url(#${id("razorGold")})`} />
            <circle cx="79" cy="93" r="2.2" fill={`url(#${id("razorGold")})`} />
          </svg>
        )}

        {iconKey === "styling" && (
          <svg
            viewBox="0 0 120 120"
            className="w-full h-full drop-shadow-[0_12px_16px_rgba(0,0,0,0.16)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={id("jarGold")} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#B88E1E" />
                <stop offset="35%" stopColor="#FAF0BE" />
                <stop offset="70%" stopColor="#D4AF37" />
                <stop offset="100%" stopColor="#9A7110" />
              </linearGradient>
              <linearGradient id={id("jarBody")} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#32353E" />
                <stop offset="58%" stopColor="#121317" />
                <stop offset="100%" stopColor="#090A0C" />
              </linearGradient>
              <linearGradient id={id("combSteel")} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#A1A1AA" />
              </linearGradient>
            </defs>

            {/* Carbon & Gold Barber Comb Behind Pomade Jar */}
            <g transform="rotate(18 78 52)">
              <rect x="70" y="18" width="16" height="68" rx="3" fill={`url(#${id("combSteel")})`} stroke="#52525B" strokeWidth="0.9" />
              <path
                d="M70 24h7 M70 29h7 M70 34h7 M70 39h7 M70 44h7 M70 49h7 M70 54h7 M70 59h7 M70 64h7 M70 69h7 M70 74h7 M70 79h7"
                stroke="#27272A"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
            </g>

            {/* Luxury Pomade & Clay Tin */}
            <rect
              x="22"
              y="52"
              width="62"
              height="42"
              rx="8"
              fill={`url(#${id("jarBody")})`}
              stroke="#4B505E"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
            {/* Brushed Gold Screw Lid */}
            <rect
              x="20"
              y="42"
              width="66"
              height="14"
              rx="5"
              fill={`url(#${id("jarGold")})`}
              stroke="#8A640B"
              strokeWidth="0.9"
              vectorEffect="non-scaling-stroke"
            />
            {/* Crest Label */}
            <rect x="31" y="63" width="44" height="21" rx="4" fill={`url(#${id("jarGold")})`} opacity="0.95" />
            <path d="M41 73h24 M45 78h16" stroke="#111111" strokeWidth="2" strokeLinecap="round" />
          </svg>
        )}
      </div>
    </div>
  );
}
