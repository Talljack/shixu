import type { HistoricalEvent } from "@/data/types";
import { getWorldSync } from "@/data/world-sync";
import type { RelationPathStep } from "@/lib/relation-path";

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const lines: string[] = [];
  let line = "";
  for (const ch of text) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line.length > 0) {
      lines.push(line);
      line = ch;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function exportEventShareCard(event: HistoricalEvent): void {
  if (typeof window === "undefined") return;
  const W = 1080;
  const H = 1440;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Warm Xuan paper background
  ctx.fillStyle = "#faf6f0";
  ctx.fillRect(0, 0, W, H);

  // Outer editorial border
  ctx.strokeStyle = "#e4dacb";
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 42, 42, W - 84, H - 84, 28);
  ctx.stroke();

  // Top brand seal & header
  ctx.fillStyle = "#c94a3d";
  drawRoundedRect(ctx, 88, 92, 56, 56, 12);
  ctx.fill();
  ctx.fillStyle = "#faf6f0";
  ctx.font = 'bold 30px "Songti SC", "Noto Serif SC", serif';
  ctx.textAlign = "center";
  ctx.fillText("史", 116, 130);

  ctx.textAlign = "left";
  ctx.fillStyle = "#1f1a17";
  ctx.font = 'bold 28px "Songti SC", "Noto Serif SC", serif';
  ctx.fillText("史绪 · 中国通史伴读志", 162, 122);
  ctx.fillStyle = "#8a7f74";
  ctx.font = '20px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText(`${event.year}  ·  ${event.eraLabel}`, 162, 152);

  let y = 228;

  // Title
  ctx.fillStyle = "#1f1a17";
  ctx.font = 'bold 50px "Songti SC", "Noto Serif SC", serif';
  const titleLines = wrapText(ctx, event.title, W - 176);
  for (const tl of titleLines.slice(0, 3)) {
    ctx.fillText(tl, 88, y);
    y += 66;
  }

  y += 14;

  // One-liner callout with cinnabar vertical bar
  ctx.font = '28px "Songti SC", "Noto Serif SC", serif';
  const oneLines = wrapText(ctx, event.oneLiner, W - 216);
  const oneBoxH = oneLines.length * 44 + 28;
  ctx.fillStyle = "#c94a3d";
  ctx.fillRect(88, y - 24, 6, oneBoxH);
  ctx.fillStyle = "#4d433b";
  let oy = y + 8;
  for (const ol of oneLines.slice(0, 4)) {
    ctx.fillText(ol, 114, oy);
    oy += 44;
  }
  y += oneBoxH + 34;

  // World Sync card
  const ws = getWorldSync(event.id, event.dynastyId);
  if (ws) {
    ctx.font = '23px -apple-system, "PingFang SC", sans-serif';
    const wsLines = wrapText(ctx, `${ws.headline} — ${ws.compare}`, W - 224);
    const wsH = 74 + Math.min(wsLines.length, 3) * 36;
    ctx.fillStyle = "#edf5f2";
    drawRoundedRect(ctx, 88, y, W - 176, wsH, 18);
    ctx.fill();
    ctx.fillStyle = "#2d7a64";
    ctx.font = 'bold 22px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(`同期世界在发生什么 · ${ws.region}`, 114, y + 40);
    ctx.fillStyle = "#364640";
    ctx.font = '23px -apple-system, "PingFang SC", sans-serif';
    let wy = y + 80;
    for (const wl of wsLines.slice(0, 3)) {
      ctx.fillText(wl, 114, wy);
      wy += 36;
    }
    y += wsH + 28;
  }

  // Official vs Romance contrast card
  ctx.fillStyle = "#f4ede2";
  const cardH = Math.min(460, H - y - 140);
  drawRoundedRect(ctx, 88, y, W - 176, cardH, 20);
  ctx.fill();

  let cy = y + 48;
  ctx.fillStyle = "#2d7a64";
  ctx.font = 'bold 22px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText(`正史实锤 · ${event.layers.official.title}`, 118, cy);
  cy += 38;
  ctx.fillStyle = "#3a322c";
  ctx.font = '23px -apple-system, "PingFang SC", sans-serif';
  for (const l of wrapText(ctx, event.layers.official.content, W - 236).slice(0, 4)) {
    ctx.fillText(l, 118, cy);
    cy += 35;
  }

  cy += 22;
  if (cy < y + cardH - 80) {
    ctx.fillStyle = "#c94a3d";
    ctx.font = 'bold 22px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(`演义 / 趣闻 · ${event.layers.anecdote.title}`, 118, cy);
    cy += 38;
    ctx.fillStyle = "#3a322c";
    ctx.font = '23px -apple-system, "PingFang SC", sans-serif';
    for (const l of wrapText(ctx, event.layers.anecdote.content, W - 236).slice(0, 3)) {
      if (cy < y + cardH - 22) {
        ctx.fillText(l, 118, cy);
        cy += 35;
      }
    }
  }

  // Footer
  ctx.fillStyle = "#8a7f74";
  ctx.font = '20px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText("史绪 Shixu · 把散落的朝代、人物与典故串成一条因果长卷", 88, H - 82);

  const link = document.createElement("a");
  link.download = `史绪-${event.title.replace(/[\\/:*?"<>|]/g, "")}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

export function exportRelationChainCard(
  graphTitle: string,
  steps: RelationPathStep[]
) {
  if (steps.length === 0) return;
  const W = 1080;
  const H = 1440;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const fromName = steps[0].from.name;
  const toName = steps[steps.length - 1].to.name;

  // Rice-paper editorial background
  ctx.fillStyle = "#faf6f0";
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = "#e3d9c8";
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 44, 44, W - 88, H - 88, 28);
  ctx.stroke();

  // Brand seal
  ctx.fillStyle = "#c94a3d";
  drawRoundedRect(ctx, 88, 90, 68, 68, 16);
  ctx.fill();
  ctx.fillStyle = "#faf6f0";
  ctx.font = 'bold 36px "Songti SC", "Noto Serif SC", serif';
  ctx.textAlign = "center";
  ctx.fillText("史", 122, 136);
  ctx.textAlign = "left";

  ctx.fillStyle = "#1f1a17";
  ctx.font = 'bold 30px "Songti SC", "Noto Serif SC", serif';
  ctx.fillText("史绪 · 人物关系链", 174, 122);
  ctx.fillStyle = "#7a7066";
  ctx.font = '21px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText(graphTitle, 174, 152);

  // Title
  let y = 248;
  ctx.fillStyle = "#c94a3d";
  ctx.font = 'bold 24px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText(`真实历史最短关系链 · 仅需 ${steps.length} 步打通`, 88, y);
  y += 66;

  ctx.fillStyle = "#1f1a17";
  ctx.font = 'bold 54px "Songti SC", "Noto Serif SC", serif';
  ctx.fillText(`${fromName}  ↔  ${toName}`, 88, y);
  y += 42;

  ctx.strokeStyle = "#e3d9c8";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(88, y);
  ctx.lineTo(W - 88, y);
  ctx.stroke();
  y += 42;

  // Step-by-step chain cards
  const maxSteps = Math.min(steps.length, 4);
  const availH = H - y - 150;
  const cardH = Math.min(210, Math.floor((availH - (maxSteps - 1) * 24) / maxSteps));

  for (let i = 0; i < maxSteps; i++) {
    const st = steps[i];
    ctx.fillStyle = "#f4ede2";
    drawRoundedRect(ctx, 88, y, W - 176, cardH, 20);
    ctx.fill();

    // Left cinnabar accent bar
    ctx.fillStyle = "#c94a3d";
    drawRoundedRect(ctx, 88, y, 8, cardH, 4);
    ctx.fill();

    // Step header: Person A -> [Label] -> Person B
    ctx.fillStyle = "#1f1a17";
    ctx.font = 'bold 30px "Songti SC", "Noto Serif SC", serif';
    ctx.fillText(`${i + 1}.  ${st.from.name}  →  ${st.to.name}`, 120, y + 52);

    // Edge label badge
    ctx.fillStyle = "#c94a3d";
    ctx.font = 'bold 22px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(`关系：${st.edge.label}`, 120, y + 92);

    // Detail lines
    ctx.fillStyle = "#4d443c";
    ctx.font = '22px -apple-system, "PingFang SC", sans-serif';
    const detailLines = wrapText(ctx, st.edge.detail, W - 248).slice(0, 2);
    let dy = y + 132;
    for (const dl of detailLines) {
      ctx.fillText(dl, 120, dy);
      dy += 34;
    }

    y += cardH + 24;
  }

  // Footer
  ctx.fillStyle = "#8a7f74";
  ctx.font = '20px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText("史绪 Shixu · 251 位中国历史名人关系网 · shixu-drab.vercel.app", 88, H - 82);

  const link = document.createElement("a");
  link.download = `史绪关系链-${fromName}-${toName}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
