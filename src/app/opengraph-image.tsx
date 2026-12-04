import { ImageResponse } from "next/og";

export const alt = "Carl Ronquillo | Full Stack Developer";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          backgroundColor: "#050805",
          backgroundImage:
            "radial-gradient(circle at 82% 22%, rgba(198, 255, 61, 0.28), transparent 46%), radial-gradient(circle at 12% 88%, rgba(42, 143, 156, 0.2), transparent 44%)",
          color: "#f5f5f0",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <svg width="76" height="76" viewBox="0 0 64 64" fill="none">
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
                <stop offset="1" stopColor="#c6ff3d" stopOpacity="0.1" />
              </linearGradient>
            </defs>
            <path
              d="M48.2 19.7 A22 22 0 1 0 48.2 44.3"
              stroke="#c6ff3d"
              strokeWidth="3.4"
              strokeLinecap="round"
            />
            <path
              d="M27 46 V18 H37.5 A7 7 0 0 1 37.5 32 H27"
              stroke="#c6ff3d"
              strokeWidth="3.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M33 32 L56 61.5"
              stroke="url(#t)"
              strokeWidth="3.4"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              fontSize: 92,
              fontWeight: 300,
              lineHeight: 1,
              letterSpacing: "-0.04em",
            }}
          >
            Carl Ronquillo
          </div>
          <div
            style={{
              fontSize: 30,
              color: "#c6ff3d",
              maxWidth: 880,
              lineHeight: 1.3,
            }}
          >
            Full stack web developer building ML and LLM applications.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(245, 245, 240, 0.16)",
            paddingTop: 24,
            fontSize: 20,
            color: "#9a9a94",
          }}
        >
          <span>Pasig City, Philippines</span>
          <span>BS Computer Science, PLP</span>
        </div>
      </div>
    ),
    size
  );
}
