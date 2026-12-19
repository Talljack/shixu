import { NextResponse } from "next/server";
import { getLlmConfig } from "@/lib/llm";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      topicTitle?: string;
      eraLabel?: string;
      question?: string;
    };
    const topicTitle = (body.topicTitle || "").trim();
    const eraLabel = (body.eraLabel || "").trim();
    const question = (body.question || "").trim();

    if (!question || question.length > 200) {
      return NextResponse.json(
        { error: "请输入 1~200 字以内的追问。" },
        { status: 400 }
      );
    }

    const rl = checkRateLimit(request);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `追问过于频繁，请 ${rl.retryAfterSec} 秒后再试。` },
        { status: 429 }
      );
    }

    const cfg = getLlmConfig();
    if (!cfg) {
      return NextResponse.json(
        { error: "尚未配置 DEEPSEEK_API_KEY，暂时无法使用实时追问。" },
        { status: 503 }
      );
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);

    const res = await fetch(`${cfg.baseUrl}/chat/completions`, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${cfg.apiKey}`,
      },
      body: JSON.stringify({
        model: cfg.model,
        temperature: 0.5,
        max_tokens: 900,
        messages: [
          {
            role: "system",
            content:
              "你是“史绪”历史伴读专家。用户正在精读一篇历史文章并提出追问。请用清晰、通俗、有洞察力的中文直接解答（约200-350字），分 2~3 个自然段，明确区分正史实锤与野史/演义传闻，不要说客套废话。",
          },
          {
            role: "user",
            content: `当前阅读主题：「${topicTitle}」（${eraLabel}）\n用户追问：${question}`,
          },
        ],
      }),
    });
    clearTimeout(timeout);

    if (!res.ok) {
      return NextResponse.json(
        { error: "DeepSeek 暂时开小差了，请稍后再试。" },
        { status: 502 }
      );
    }

    const data = await res.json();
    const answer = (data.choices?.[0]?.message?.content || "").trim();
    return NextResponse.json({ answer });
  } catch (err) {
    console.error("Followup API error:", err);
    return NextResponse.json(
      { error: "追问请求超时或失败，请稍后重试。" },
      { status: 500 }
    );
  }
}
