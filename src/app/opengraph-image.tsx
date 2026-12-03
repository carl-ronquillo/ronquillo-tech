import { ImageResponse } from "next/og";

export const alt = "Carl C. Ronquillo | Full Stack Developer";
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
          backgroundColor: "#070E24",
          backgroundImage:
            "radial-gradient(circle at 80% 25%, rgba(28, 51, 107, 0.75), transparent 55%), radial-gradient(circle at 20% 80%, rgba(140, 155, 192, 0.2), transparent 50%)",
          color: "#FBF7EC",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 18,
            letterSpacing: "0.18em",
            color: "#8C9BC0",
            textTransform: "uppercase",
          }}
        >
          <span>RONQUILLO TECH</span>
          <span style={{ color: "#E8A04C" }}>PORTFOLIO</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              fontSize: 76,
              fontWeight: 300,
              lineHeight: 1.02,
              letterSpacing: "-0.03em",
            }}
          >
            Carl Ronquillo
          </div>
          <div
            style={{
              fontSize: 28,
              color: "#F4EDDC",
              maxWidth: 880,
              lineHeight: 1.35,
            }}
          >
            FullStack Web Developer
            applications.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(251, 247, 236, 0.16)",
            paddingTop: 24,
            fontSize: 18,
            color: "#8C9BC0",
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
