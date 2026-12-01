import { ImageResponse } from "next/og";

export const alt = "Zübeyde Ocakbaşı";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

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
          padding: "72px",
          backgroundColor: "#F6F1E9",
          color: "#1C1714",
          border: "12px solid #E3D8C8",
        }}
      >
        <div
          style={{
            fontSize: 22,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#B3361E",
          }}
        >
          OCAKBAŞI &amp; MEZE SOFRASI
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontSize: 76, fontWeight: 600, lineHeight: 1.05 }}>
            Zübeyde Ocakbaşı
          </div>
          <div style={{ fontSize: 30, color: "#6B6158" }}>
            Közün başında, geleneğin izinde.
          </div>
        </div>
        <div
          style={{
            display: "flex",
            gap: 28,
            fontSize: 22,
            color: "#1C1714",
          }}
        >
          <span>Güncel Menü</span>
          <span>·</span>
          <span>Online Rezervasyon</span>
        </div>
      </div>
    ),
    size,
  );
}
