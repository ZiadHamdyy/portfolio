import { ImageResponse } from "next/og";
import { resume } from "@/lib/resume";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";
export const ogAlt = `${resume.name} — ${resume.title}`;

/** Share image: the same prompt the site opens with, readable at a glance. */
export function OgCard() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#14161b",
          color: "#ffffff",
          padding: "72px",
          fontFamily: "monospace",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              width: 18,
              height: 18,
              borderRadius: 9,
              background: "#cc6666",
              marginRight: 12,
            }}
          />
          <div
            style={{
              width: 18,
              height: 18,
              borderRadius: 9,
              background: "#f0c674",
              marginRight: 12,
            }}
          />
          <div
            style={{
              width: 18,
              height: 18,
              borderRadius: 9,
              background: "#b5bd68",
              marginRight: 28,
            }}
          />
          <div style={{ display: "flex", color: "#9aa2b1", fontSize: 28 }}>
            ziadhamdy@portfolio:~/portfolio
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 68, fontWeight: 700 }}>{resume.name}</div>
          <div style={{ display: "flex", marginTop: 16, fontSize: 34, color: "#81a2be" }}>
            {resume.title}
          </div>
          <div style={{ display: "flex", marginTop: 10, fontSize: 30, color: "#b5bd68" }}>
            scalable backend · distributed systems
          </div>
        </div>

        <div style={{ display: "flex", fontSize: 28, color: "#c5c8c6" }}>
          Type help to see the commands.
        </div>
      </div>
    ),
    { ...ogSize },
  );
}
