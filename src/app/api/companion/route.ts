import { NextResponse } from "next/server";
import type { CompanionPack } from "@/data/types";
import { EVENTS } from "@/data/events";
import { callLlmJson } from "@/lib/llm";
import { checkRateLimit } from "@/lib/rate-limit";
import { findStoredPack, saveStoredPack } from "@/lib/store";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { workTitle?: string };
    const workTitle = (body.workTitle || "").trim();

    if (!workTitle || workTitle.length > 40) {
      return NextResponse.json(
        { error: "请输入 1~40 字以内的历史剧名、小说名或历史书名。" },
        { status: 400 }
      );
    }

    // 1. Check shared server store first
    const cachedPack = await findStoredPack(workTitle);
    if (cachedPack) {
      return NextResponse.json({ pack: cachedPack, cached: true });
    }

    const rl = checkRateLimit(request);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `AI 定制过于频繁，请 ${rl.retryAfterSec} 秒后再试。` },
        { status: 429 }
      );
    }

    const eventCatalog = EVENTS.map((e) => `${e.id}=${e.title}(${e.year})`).join(
      ", "
    );

    const prompt = `你是“史绪”剧书伴读专家。用户准备看历史剧/历史小说/历史书《${workTitle.replace(/[《》]/g, "")}》，需要一份“无剧透3分钟前置补课包”。
站内已有事件 ID 列表：${eventCatalog}
站内已有图谱 ID 列表：graph-shang-zhou, graph-qin-han, graph-three-kingdoms, graph-jin-nanbei, graph-sui-tang, graph-song-yuan, graph-ming, graph-ming-jiajing, graph-ming-late, graph-qing, graph-qing-late

请严格输出合法 JSON（不要 markdown 包裹）：
{
  "workTitle": "《规范作品名》",
  "subtitle": "一句话副标题（如：马伯庸小说 · 3分钟无剧透前置补课包）",
  "mediaType": "历史剧 / 历史小说 / 历史名著",
  "eraCoordinate": "公元 XX 年 · 朝代年号与时代大势",
  "hookQuestion": "1-2句最勾人的前置悬念问题，帮读者秒懂看之前最该搞清什么",
  "prequelIds": ["从上面站内事件 ID 中挑 2-4 个作为故事前置背景，必须精确匹配 ID"],
  "storyEventId": "从上面站内事件 ID 中挑 1 个最贴近故事时代的核心事件 ID",
  "spoilerIds": ["从上面站内事件 ID 中挑 1-2 个故事之后的真实历史后续 ID"],
  "graphId": "从上面 11 个图谱 ID 中挑 1 个最匹配的",
  "characters": [
    { "name": "核心人物姓名（4位）", "identity": "身份", "relation": "与其他人物/大局的关系", "tag": "2-6字角色定位标签" }
  ],
  "glossary": [
    { "term": "开看前最容易懵的历史名词（3-4个）", "plain": "大白话一句讲透" }
  ]
}`;

    const llmResult = await callLlmJson<Partial<CompanionPack>>(
      "你是擅长给历史新手做防剧透前置导读的专栏编辑。",
      prompt
    );

    if (!llmResult) {
      return NextResponse.json(
        { error: "DeepSeek 暂时无法生成伴读包，请稍后重试。" },
        { status: 502 }
      );
    }

    const validEventIds = new Set(EVENTS.map((e) => e.id));
    const parsed = llmResult.data;

    const prequelIds = (parsed.prequelIds || []).filter((id) =>
      validEventIds.has(id)
    );
    const storyEventId =
      parsed.storyEventId && validEventIds.has(parsed.storyEventId)
        ? parsed.storyEventId
        : prequelIds[prequelIds.length - 1] || EVENTS[0].id;
    const spoilerIds = (parsed.spoilerIds || []).filter((id) =>
      validEventIds.has(id)
    );

    const pack: CompanionPack = {
      id: `pack-ai-${Date.now()}`,
      workTitle:
        parsed.workTitle || `《${workTitle.replace(/[《》]/g, "")}》`,
      subtitle: parsed.subtitle || "DeepSeek 定制 · 防剧透前置补课包",
      mediaType: parsed.mediaType || "剧书伴读",
      eraCoordinate: parsed.eraCoordinate || "中国历史坐标",
      hookQuestion: parsed.hookQuestion || "",
      prequelIds: prequelIds.length > 0 ? prequelIds : [storyEventId],
      storyEventId,
      spoilerIds,
      graphId: parsed.graphId || "graph-three-kingdoms",
      characters: Array.isArray(parsed.characters) ? parsed.characters : [],
      glossary: Array.isArray(parsed.glossary) ? parsed.glossary : [],
    };

    await saveStoredPack(pack);
    return NextResponse.json({ pack, cached: false });
  } catch (error) {
    console.error("Companion API error:", error);
    return NextResponse.json(
      { error: "生成剧书伴读包失败，请稍后重试。" },
      { status: 500 }
    );
  }
}
