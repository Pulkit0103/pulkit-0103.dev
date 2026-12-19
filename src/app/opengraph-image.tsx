import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";

export const alt = `${siteConfig.name} — ${siteConfig.roles[0]}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Social preview card. Rendered by Satori, which supports only a flexbox
// subset of CSS — every element with more than one child needs display:flex.
export default function OpenGraphImage() {
  const featured = siteConfig.projects.slice(0, 3).map((p) => p.name);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0A0A0A",
          backgroundImage:
            "radial-gradient(circle at 15% 0%, rgba(59,130,246,0.22), transparent 45%), radial-gradient(circle at 85% 100%, rgba(139,92,246,0.18), transparent 45%)",
          padding: "72px 80px",
        }}
      >
        {/* Accent bar */}
        <div
          style={{
            display: "flex",
            width: 96,
            height: 8,
            borderRadius: 999,
            backgroundImage: "linear-gradient(90deg, #60A5FA, #A78BFA)",
          }}
        />

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: 82,
              fontWeight: 700,
              color: "#FFFFFF",
              letterSpacing: "-0.03em",
              lineHeight: 1.05,
            }}
          >
            {siteConfig.name}
          </div>

          <div
            style={{
              display: "flex",
              fontSize: 34,
              color: "#A1A1AA",
              marginTop: 18,
            }}
          >
            {siteConfig.roles[0]} · {siteConfig.about.location}
          </div>

          <div style={{ display: "flex", gap: 14, marginTop: 40 }}>
            {featured.map((name) => (
              <div
                key={name}
                style={{
                  display: "flex",
                  fontSize: 24,
                  color: "#E4E4E7",
                  border: "1px solid rgba(96,165,250,0.35)",
                  backgroundColor: "rgba(96,165,250,0.10)",
                  borderRadius: 12,
                  padding: "10px 20px",
                }}
              >
                {name}
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 26,
            color: "#71717A",
          }}
        >
          <div style={{ display: "flex" }}>
            {siteConfig.url.replace("https://", "")}
          </div>
          <div style={{ display: "flex" }}>github.com/Pulkit0103</div>
        </div>
      </div>
    ),
    size
  );
}
