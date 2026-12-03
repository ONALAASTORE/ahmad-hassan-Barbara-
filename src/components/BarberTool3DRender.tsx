import React from "react";
import { ToolIconKey } from "../config/barberConfig";

interface BarberTool3DRenderProps {
  iconKey: ToolIconKey;
  size?: "sm" | "lg";
}

/**
 * High-definition 4K vector 3D studio renders for Ahmad Hassan Barber's core tools
 * (Cordless Clippers, Japanese Steel Shears, Straight Razor, Pomade & Clay Kit).
 * Uses pure SVG linear metallic gradients, non-scaling 1px hairlines, and Z-plane layering
 * so every curve stays razor-sharp at 100% through 400% (4K/Retina) DPI scaling.
 */
export default function BarberTool3DRender({
  iconKey,
  size = "lg",
}: BarberTool3DRenderProps) {
  const isSmall = size === "sm";
  const boxClass = isSmall ? "w-14 h-14 rounded-xl" : "w-full h-36 sm:h-40 rounded-2xl";

  return (
    <div
      className={`relative ${boxClass} bg-[linear-gradient(155deg,#FFFFFF_0%,#F8F6F0_55%,#F3EEDB_100%)] border border-[#D4AF37]/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_10px_28px_rgba(212,175,55,0.12)] flex items-center justify-center overflow-hidden preserve-3d`}
    >
      {/* Subtle Studio Backdrop Halo */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(212,175,55,0.18),transparent_68%)] pointer-events-none"
      />

      {/* Recessed Ground Shadow Plane (Z = 4px) */}
      <div
        aria-hidden="true"
        style={{ transform: "translateZ(4px)" }}
        className={`absolute bottom-2.5 ${
          isSmall ? "w-8 h-1.5" : "w-24 h-2.5"
        } rounded-full bg-black/10 blur-[3px] pointer-events-none`}
      />

      {/* Elevated Crisp Vector 3D Tool Plane (Z = 22px) */}
      <div
        style={{ transform: "translateZ(22px)" }}
        className={`relative z-10 flex items-center justify-center ${
          isSmall ? "w-10 h-10" : "w-28 h-28"
        }`}
      >
        {iconKey === "clippers" && (
          <svg
            viewBox="0 0 120 120"
            className="w-full h-full drop-shadow-[0_10px_14px_rgba(0,0,0,0.14)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="clipperGold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFF2B8" />
                <stop offset="45%" stopColor="#D4AF37" />
                <stop offset="100%" stopColor="#9A7110" />
              </linearGradient>
              <linearGradient id="clipperBody" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#2A2C34" />
                <stop offset="55%" stopColor="#141519" />
                <stop offset="100%" stopColor="#090A0C" />
              </linearGradient>
              <linearGradient id="bladeSteel" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F9FAFB" />
                <stop offset="50%" stopColor="#D1D5DB" />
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
                fill="url(#bladeSteel)"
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
              <rect x="43" y="25" width="34" height="7" rx="1.5" fill="url(#clipperGold)" />
              {/* Brushed Dark Metallic Clipper Body */}
              <rect
                x="41"
                y="31"
                width="38"
                height="66"
                rx="11"
                fill="url(#clipperBody)"
                stroke="#3F424D"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
              {/* Center Gold Spine & Power Emblem */}
              <rect x="52" y="39" width="16" height="44" rx="8" fill="url(#clipperGold)" opacity="0.94" />
              <circle cx="60" cy="52" r="4" fill="#111111" />
              <circle cx="60" cy="52" r="1.6" fill="#FFF3C4" />
              {/* Taper Lever */}
              <path
                d="M36 33h6v14l-5 2z"
                fill="url(#clipperGold)"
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
                stroke="url(#clipperGold)"
                strokeWidth="2.2"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          </svg>
        )}

        {iconKey === "shears" && (
          <svg
            viewBox="0 0 120 120"
            className="w-full h-full drop-shadow-[0_10px_14px_rgba(0,0,0,0.14)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="steelBladeA" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="50%" stopColor="#D4D4D8" />
                <stop offset="100%" stopColor="#71717A" />
              </linearGradient>
              <linearGradient id="shearsGold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFF0B0" />
                <stop offset="50%" stopColor="#D4AF37" />
                <stop offset="100%" stopColor="#997011" />
              </linearGradient>
            </defs>

            {/* Left Blade */}
            <path
              d="M60 56 L30 16 C28 14 33 12 37 16 L66 54 Z"
              fill="url(#steelBladeA)"
              stroke="#52525B"
              strokeWidth="0.9"
              vectorEffect="non-scaling-stroke"
            />
            {/* Right Blade */}
            <path
              d="M60 56 L90 16 C92 14 87 12 83 16 L54 54 Z"
              fill="url(#steelBladeA)"
              stroke="#52525B"
              strokeWidth="0.9"
              vectorEffect="non-scaling-stroke"
            />
            {/* Gold Shank & Tension Screw */}
            <path
              d="M55 55 L42 82 M65 55 L78 82"
              stroke="url(#shearsGold)"
              strokeWidth="4.2"
              strokeLinecap="round"
            />
            <circle cx="60" cy="54" r="5" fill="url(#shearsGold)" stroke="#7C590A" strokeWidth="1" />
            <circle cx="60" cy="54" r="1.8" fill="#18181B" />
            {/* Finger Rings */}
            <circle
              cx="38"
              cy="91"
              r="11"
              fill="none"
              stroke="url(#shearsGold)"
              strokeWidth="4.5"
            />
            <circle
              cx="82"
              cy="91"
              r="11"
              fill="none"
              stroke="url(#shearsGold)"
              strokeWidth="4.5"
            />
            {/* Tang Rest */}
            <path
              d="M89 100 Q96 105 99 98"
              fill="none"
              stroke="url(#shearsGold)"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </svg>
        )}

        {iconKey === "razor" && (
          <svg
            viewBox="0 0 120 120"
            className="w-full h-full drop-shadow-[0_10px_14px_rgba(0,0,0,0.14)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="razorHandle" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#27272A" />
                <stop offset="50%" stopColor="#111113" />
                <stop offset="100%" stopColor="#3F3F46" />
              </linearGradient>
              <linearGradient id="razorEdge" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="55%" stopColor="#E4E4E7" />
                <stop offset="100%" stopColor="#9CA3AF" />
              </linearGradient>
              <linearGradient id="razorGold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFF2BA" />
                <stop offset="50%" stopColor="#D4AF37" />
                <stop offset="100%" stopColor="#9E7410" />
              </linearGradient>
            </defs>

            {/* Open Blade */}
            <path
              d="M36 52 L88 22 C93 20 97 23 95 28 L88 38 L42 62 Z"
              fill="url(#razorEdge)"
              stroke="#6B7280"
              strokeWidth="0.9"
              vectorEffect="non-scaling-stroke"
            />
            {/* Gold Spine */}
            <path
              d="M36 52 L89 22"
              stroke="url(#razorGold)"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            {/* Brushed Ebony & Gold Handle */}
            <path
              d="M35 55 L82 88 C88 92 85 101 77 98 L28 65 C24 62 29 53 35 55 Z"
              fill="url(#razorHandle)"
              stroke="url(#razorGold)"
              strokeWidth="1.2"
              vectorEffect="non-scaling-stroke"
            />
            {/* Pivot Pin */}
            <circle cx="34" cy="59" r="3.8" fill="url(#razorGold)" />
            <circle cx="79" cy="93" r="2.2" fill="url(#razorGold)" />
          </svg>
        )}

        {iconKey === "styling" && (
          <svg
            viewBox="0 0 120 120"
            className="w-full h-full drop-shadow-[0_10px_14px_rgba(0,0,0,0.14)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="jarGold" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#B88E1E" />
                <stop offset="35%" stopColor="#F8E7A2" />
                <stop offset="70%" stopColor="#D4AF37" />
                <stop offset="100%" stopColor="#9A7110" />
              </linearGradient>
              <linearGradient id="jarBody" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#262830" />
                <stop offset="60%" stopColor="#121317" />
                <stop offset="100%" stopColor="#090A0C" />
              </linearGradient>
              <linearGradient id="combSteel" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#F4F4F5" />
                <stop offset="100%" stopColor="#A1A1AA" />
              </linearGradient>
            </defs>

            {/* Carbon & Gold Barber Comb Behind Pomade Jar */}
            <g transform="rotate(18 78 52)">
              <rect x="70" y="18" width="16" height="68" rx="3" fill="url(#combSteel)" stroke="#52525B" strokeWidth="0.9" />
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
              fill="url(#jarBody)"
              stroke="#3F424D"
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
              fill="url(#jarGold)"
              stroke="#8A640B"
              strokeWidth="0.9"
              vectorEffect="non-scaling-stroke"
            />
            {/* Crest Label */}
            <rect x="31" y="63" width="44" height="21" rx="4" fill="url(#jarGold)" opacity="0.92" />
            <path d="M41 73h24 M45 78h16" stroke="#111111" strokeWidth="2" strokeLinecap="round" />
          </svg>
        )}
      </div>
    </div>
  );
}
