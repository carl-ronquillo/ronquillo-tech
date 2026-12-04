import { useId } from "react";

interface LogoProps {
  size?: number;
  /** Draws the monogram on with a stroke animation. */
  animated?: boolean;
  /** Uses currentColor instead of neon lime. */
  monochrome?: boolean;
  className?: string;
}

/**
 * CR monogram. One stroke weight, rounded caps.
 * - An open "C" arc wraps the "R" (stem + bowl).
 * - The R's leg crosses the C with an over/under break, then extends and
 *   fades out like a trail of light.
 */
export function Logo({
  size = 40,
  animated = false,
  monochrome = false,
  className = "",
}: LogoProps) {
  const uid = useId().replace(/:/g, "");
  const color = monochrome ? "currentColor" : "#c6ff3d";
  const gradId = `crTrail-${uid}`;
  const maskId = `crMask-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={`${animated ? "logo-animated" : ""} ${className}`}
    >
      <defs>
        <linearGradient
          id={gradId}
          gradientUnits="userSpaceOnUse"
          x1="33"
          y1="32"
          x2="56"
          y2="61.5"
        >
          <stop offset="0" stopColor={color} />
          <stop offset="0.5" stopColor={color} />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">
          <rect width="64" height="64" fill="white" />
          <circle cx="45.4" cy="47.8" r="4.2" fill="black" />
        </mask>
      </defs>

      {/* C: open arc */}
      <path
        className="logo-stroke"
        pathLength={1}
        d="M48.2 19.7 A22 22 0 1 0 48.2 44.3"
        stroke={color}
        strokeWidth="3.6"
        strokeLinecap="round"
        mask={`url(#${maskId})`}
      />
      {/* R: stem + bowl */}
      <path
        className="logo-stroke"
        pathLength={1}
        d="M27 46 V18 H37.5 A7 7 0 0 1 37.5 32 H27"
        stroke={color}
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* R: leg that extends into a fading trail */}
      <path
        className="logo-stroke"
        pathLength={1}
        d="M33 32 L56 61.5"
        stroke={`url(#${gradId})`}
        strokeWidth="3.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
