import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#050805",
        }}
      >
        <svg width="132" height="132" viewBox="0 0 64 64" fill="none">
          <defs>
            <linearGradient
              id="t"
              gradientUnits="userSpaceOnUse"
              x1="33"
              y1="32"
              x2="56"
              y2="61.5"
            >
              <stop offset="0" stopColor="#c6ff3d" />
              <stop offset="0.55" stopColor="#c6ff3d" />
              <stop offset="1" stopColor="#c6ff3d" stopOpacity="0.15" />
            </linearGradient>
          </defs>
          <path
            d="M48.2 19.7 A22 22 0 1 0 48.2 44.3"
            stroke="#c6ff3d"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M27 46 V18 H37.5 A7 7 0 0 1 37.5 32 H27"
            stroke="#c6ff3d"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M33 32 L56 61.5"
            stroke="url(#t)"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </svg>
      </div>
    ),
    size
  );
}
