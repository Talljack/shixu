import { ImageResponse } from "next/og";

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
          background: "#faf6f0",
          padding: "56px 72px",
          color: "#1f1a17",
          border: "16px solid #efe7da",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          <div
            style={{
              width: "64px",
              height: "64px",
              borderRadius: "16px",
              background: "#c94a3d",
              color: "#faf6f0",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "34px",
              fontWeight: 700,
            }}
          >
            史
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: "28px", fontWeight: 700 }}>
              史绪 · Shixu
            </div>
            <div style={{ fontSize: "18px", color: "#7a7066" }}>
              中国通史因果伴读志
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "58px",
              fontWeight: 700,
              lineHeight: 1.2,
              color: "#1f1a17",
            }}
          >
            把散落的朝代、人物与典故
          </div>
          <div
            style={{
              fontSize: "58px",
              fontWeight: 700,
              lineHeight: 1.2,
              color: "#c94a3d",
            }}
          >
            串成一条看得懂的因果长卷
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "24px",
            fontSize: "22px",
            color: "#574e45",
          }}
        >
          <span>117 篇通史典故</span>
          <span>·</span>
          <span>251 位人物关系图</span>
          <span>·</span>
          <span>15 套热剧伴读包</span>
          <span>·</span>
          <span>四千年年份时光机</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
