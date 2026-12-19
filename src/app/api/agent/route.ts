import { NextResponse } from "next/server";
import { callLlmJson } from "@/lib/llm";
import { checkRateLimit } from "@/lib/rate-limit";

export interface AgentAction {
  type: "add_event" | "add_person" | "add_companion" | "none";
  target?: string;
  label?: string;
}

interface AgentTurnResponse {
  reply: string;
  action?: AgentAction;
  suggestions?: string[];
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      messages?: { role: "user" | "assistant"; content: string }[];
      currentContext?: string;
    };
    const messages = Array.isArray(body.messages) ? body.messages : [];
    const lastUser = [...messages].reverse().find((m) => m.role === "user");

    if (!lastUser || !lastUser.content.trim()) {
      return NextResponse.json({ error: "请输入你的历史问题或指令。" }, { status: 400 });
    }

    const rl = checkRateLimit(request);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `伴读 Agent 请求过快，请 ${rl.retryAfterSec} 秒后再试。` },
        { status: 429 }
      );
    }

    const historyText = messages
      .slice(-6)
      .map((m) => `${m.role === "user" ? "用户" : "史绪Agent"}：${m.content}`)
      .join("\n");

    const systemPrompt = `你是“史绪”网站右下角的全能【历史伴读 AI Agent】。
你不仅能通俗、严谨地解答任何中国历史问题（严格区分正史、演义、野史），还能帮用户直接往网站里“添加内容”！
你支持以下 3 种可执行的站内动作（action）：
1. "add_event": 当用户想深入阅读或往【通史长卷】里补充某个历史事件/典故（如“帮我补一下王莽篡汉”、“讲讲玄武门之变”、“加一个杯酒释兵权”）时，设置 action: { "type": "add_event", "target": "事件名", "label": "生成并收录「事件名」到通史长卷" }
2. "add_person": 当用户想把某位历史人物加入【人物图谱】并自动连线（如“把杨修加进人物图谱”、“我想看貂蝉/严世蕃/年羹尧的人物关系”）时，设置 action: { "type": "add_person", "target": "人物规范姓名", "label": "生成「人物名」列传并连线入图" }
3. "add_companion": 当用户想看某部历史剧或历史书的前置上下文（如“我想看《风起陇西》”、“帮我做个《显微镜下的大明》伴读包”、“准备看《水浒传》”）时，设置 action: { "type": "add_companion", "target": "剧名或书名", "label": "生成《剧/书名》防剧透伴读包" }
4. "none": 纯问答或闲聊时，设置 action: { "type": "none" }

请严格输出合法 JSON（不要 markdown 包裹）：
{
  "reply": "用清晰、有活人感、有洞察的中文回答用户（约120-260字，分1-2段；如果触发了站内动作，顺便一句话说明马上帮你生成收录）",
  "action": { "type": "add_event | add_person | add_companion | none", "target": "目标词条名", "label": "按钮文案" },
  "suggestions": ["2-3个用户接下来可能想问的简短追问或指令"]
}`;

    const userPrompt = `用户当前浏览页面上下文：${body.currentContext || "中国通史总纲"}
近期对话：
${historyText}`;

    const llm = await callLlmJson<AgentTurnResponse>(systemPrompt, userPrompt);

    if (!llm) {
      return NextResponse.json(
        { error: "DeepSeek 伴读 Agent 暂时繁忙，请稍后再试。" },
        { status: 502 }
      );
    }

    return NextResponse.json({
      reply: llm.data.reply || "收到，我来帮你查一下这段历史脉络。",
      action: llm.data.action || { type: "none" },
      suggestions: Array.isArray(llm.data.suggestions)
        ? llm.data.suggestions.slice(0, 3)
        : [],
    });
  } catch (err) {
    console.error("Agent API error:", err);
    return NextResponse.json(
      { error: "Agent 处理请求失败，请稍后重试。" },
      { status: 500 }
    );
  }
}
