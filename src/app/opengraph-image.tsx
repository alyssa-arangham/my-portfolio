import { ImageResponse } from "next/og";
import { identity } from "@/content/resume";

export const alt = `${identity.name} — ${identity.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Social card. Deliberately matches the site: off-white ground, lavender
 * bloom, violet node motif — no black, no stock imagery.
 */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          /* Satori has no multi-layer `background` shorthand — a flat colour
             plus one gradient layer is the portable way to get the bloom. */
          backgroundColor: "#fdfcff",
          backgroundImage:
            "radial-gradient(900px 600px at 8% 0%, #ede4fd 0%, rgba(253,252,255,0) 60%)",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: "linear-gradient(135deg, #6d28d9, #a855f7)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              fontSize: 24,
              fontWeight: 700,
            }}
          >
            A
          </div>
          <div
            style={{
              fontSize: 20,
              letterSpacing: 4,
              textTransform: "uppercase",
              color: "#7a6c99",
            }}
          >
            Portfolio
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: 92,
              fontWeight: 700,
              letterSpacing: -3,
              color: "#1b1130",
              lineHeight: 1.02,
            }}
          >
            {identity.name}
          </div>
          <div
            style={{
              marginTop: 18,
              fontSize: 34,
              color: "#6d28d9",
              fontWeight: 600,
            }}
          >
            {identity.role}
          </div>
          <div style={{ marginTop: 12, fontSize: 26, color: "#4a3b6b" }}>
            {identity.tagline}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: 12,
            fontSize: 20,
            color: "#4a3b6b",
          }}
        >
          {["100M+ records modeled", "18% forecast lift", "8-person team led"].map(
            (chip) => (
              <div
                key={chip}
                style={{
                  padding: "10px 20px",
                  borderRadius: 999,
                  background: "rgba(255,255,255,0.75)",
                  border: "1px solid #dcc9fb",
                }}
              >
                {chip}
              </div>
            )
          )}
        </div>
      </div>
    ),
    size
  );
}
