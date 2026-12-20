import { ImageResponse } from "next/og";

export const alt = "POPULATION LABS — Global Population Growth Dashboard";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const PREVIEW_BARS = [
  { label: "India", width: 410, color: "#F59E0B", value: "1.45B" },
  { label: "China", width: 398, color: "#F43F5E", value: "1.41B" },
  { label: "United States", width: 126, color: "#22D3EE", value: "340M" },
  { label: "Indonesia", width: 108, color: "#3B82F6", value: "283M" },
  { label: "Pakistan", width: 96, color: "#0EA5E9", value: "251M" },
  { label: "Nigeria", width: 88, color: "#14B8A6", value: "233M" },
];

export default function OpenGraphImage(): ImageResponse {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background:
            "radial-gradient(circle at 20% 0%, #13223B 0%, #0B1120 60%)",
          color: "#F8FAFC",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top Row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <div
              style={{
                width: "64px",
                height: "64px",
                borderRadius: "18px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(34, 211, 238, 0.14)",
                border: "2px solid rgba(34, 211, 238, 0.45)",
              }}
            >
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
                <path
                  d="M22 12h-4l-3 9L9 3l-3 9H2"
                  stroke="#22D3EE"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontSize: "28px",
                  fontWeight: 700,
                  letterSpacing: "2px",
                  color: "#F8FAFC",
                }}
              >
                POPULATION LABS
              </span>
              <span style={{ fontSize: "16px", color: "#94A3B8" }}>
                Global Population Growth Dashboard • v2.1
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "10px 20px",
              borderRadius: "999px",
              border: "1px solid rgba(52, 211, 153, 0.35)",
              background: "rgba(16, 185, 129, 0.12)",
              color: "#6EE7B7",
              fontSize: "16px",
              fontWeight: 600,
            }}
          >
            <div
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "999px",
                background: "#34D399",
              }}
            />
            World Bank Open Data
          </div>
        </div>

        {/* Center Content */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "48px",
          }}
        >
          {/* Left Copy */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              width: "480px",
              gap: "20px",
            }}
          >
            <div
              style={{
                fontSize: "52px",
                fontWeight: 800,
                lineHeight: 1.12,
                color: "#FFFFFF",
              }}
            >
              Interactive World Population Analytics
            </div>
            <div
              style={{
                fontSize: "20px",
                lineHeight: 1.45,
                color: "#94A3B8",
              }}
            >
              Explore 65 years of global demographics with a live choropleth
              map, animated bar chart race, and bilingual TH / EN support.
            </div>
          </div>

          {/* Right Mini Preview Card */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "14px",
              width: "560px",
              padding: "28px 30px",
              borderRadius: "24px",
              border: "1px solid #1E293B",
              background: "rgba(17, 24, 39, 0.92)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "4px",
              }}
            >
              <span
                style={{ fontSize: "16px", fontWeight: 600, color: "#E2E8F0" }}
              >
                Top Populations Snapshot (2024)
              </span>
              <span
                style={{ fontSize: "15px", fontWeight: 700, color: "#22D3EE" }}
              >
                8.12B Total
              </span>
            </div>

            {PREVIEW_BARS.map((bar) => (
              <div
                key={bar.label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "14px",
                }}
              >
                <span
                  style={{
                    width: "110px",
                    fontSize: "14px",
                    color: "#CBD5E1",
                    textAlign: "right",
                  }}
                >
                  {bar.label}
                </span>
                <div
                  style={{
                    display: "flex",
                    flex: 1,
                    height: "18px",
                    borderRadius: "6px",
                    background: "rgba(30, 41, 59, 0.85)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${bar.width}px`,
                      height: "18px",
                      borderRadius: "6px",
                      background: bar.color,
                    }}
                  />
                </div>
                <span
                  style={{
                    width: "56px",
                    fontSize: "14px",
                    fontWeight: 700,
                    color: "#F8FAFC",
                    textAlign: "right",
                  }}
                >
                  {bar.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Stats Strip */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            fontSize: "16px",
            color: "#CBD5E1",
          }}
        >
          <span
            style={{
              padding: "8px 16px",
              borderRadius: "999px",
              border: "1px solid #1E293B",
              background: "#0F172A",
            }}
          >
            1960–2024 Timeline
          </span>
          <span
            style={{
              padding: "8px 16px",
              borderRadius: "999px",
              border: "1px solid #1E293B",
              background: "#0F172A",
            }}
          >
            215 Countries
          </span>
          <span
            style={{
              padding: "8px 16px",
              borderRadius: "999px",
              border: "1px solid #1E293B",
              background: "#0F172A",
            }}
          >
            Choropleth Map • Bar Race
          </span>
          <span
            style={{
              padding: "8px 16px",
              borderRadius: "999px",
              border: "1px solid rgba(34, 211, 238, 0.3)",
              background: "rgba(34, 211, 238, 0.1)",
              color: "#67E8F9",
            }}
          >
            EN / ไทย
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
