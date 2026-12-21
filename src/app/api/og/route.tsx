import { ImageResponse } from "next/og";
import { getEventById } from "@/data/events";
import { COMPANION_PACKS } from "@/data/companions";
import { CHARACTER_GRAPHS } from "@/data/graphs";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const eventId = searchParams.get("event");
  const packId = searchParams.get("pack");
  const graphId = searchParams.get("graph");

  let badge = "史绪 · 中国通史因果伴读志";
  let title = "把散落的朝代、人物与典故串成一条看得懂的因果长卷";
  let subtitle = "117 篇通史完整故事 · 251 位人物关系图谱 · 15 套防剧透剧书伴读包";
  let footerLeft = "正史 / 演义 / 野史三层对照";

  if (eventId) {
    const ev = getEventById(eventId);
    if (ev) {
      badge = `${ev.year} · ${ev.eraLabel}`;
      title = ev.title;
      subtitle = ev.oneLiner;
      footerLeft = `正史：${ev.layers.official.title.slice(0, 26)}`;
    }
  } else if (packId) {
    const pk = COMPANION_PACKS.find((p) => p.id === packId);
    if (pk) {
      badge = `防剧透伴读包 · ${pk.eraCoordinate}`;
      title = `${pk.workTitle} 历史前置课`;
      subtitle = pk.hookQuestion;
      footerLeft = `${pk.characters.length} 位核心人物防脸盲 · 从剧入史三层深读`;
    }
  } else if (graphId) {
    const g = CHARACTER_GRAPHS.find((x) => x.id === graphId);
    if (g) {
      badge = `人物关系图谱 · 收录 ${g.nodes.length} 位核心名人`;
      title = g.title;
      subtitle = g.subtitle;
      footerLeft = `典籍依据：${g.sourceBook}`;
    }
  }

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
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            <div
              style={{
                width: "56px",
                height: "56px",
                borderRadius: "14px",
                background: "#c94a3d",
                color: "#faf6f0",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "30px",
                fontWeight: 700,
              }}
            >
              史
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: "24px", fontWeight: 700 }}>史绪 · Shixu</div>
              <div style={{ fontSize: "16px", color: "#7a7066" }}>中国通史因果伴读志</div>
            </div>
          </div>

          <div
            style={{
              background: "#f2e7dc",
              color: "#a63429",
              padding: "10px 20px",
              borderRadius: "999px",
              fontSize: "18px",
              fontWeight: 600,
              maxWidth: "560px",
              overflow: "hidden",
            }}
          >
            {badge.slice(0, 38)}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
          <div
            style={{
              fontSize: title.length > 18 ? "48px" : "56px",
              fontWeight: 700,
              lineHeight: 1.25,
              color: "#1f1a17",
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: "26px",
              lineHeight: 1.5,
              color: "#574e45",
            }}
          >
            {subtitle.length > 74 ? `${subtitle.slice(0, 74)}…` : subtitle}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "2px solid #e4dccf",
            paddingTop: "20px",
            fontSize: "20px",
            color: "#7a7066",
          }}
        >
          <span>{footerLeft}</span>
          <span style={{ color: "#a63429", fontWeight: 600 }}>shixu-drab.vercel.app</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
