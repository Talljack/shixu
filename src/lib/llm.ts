export interface LlmConfig {
  provider: "deepseek" | "openai";
  apiKey: string;
  baseUrl: string;
  model: string;
}

export function getLlmConfig(): LlmConfig | null {
  const deepseekKey = process.env.DEEPSEEK_API_KEY?.trim();
  if (deepseekKey) {
    return {
      provider: "deepseek",
      apiKey: deepseekKey,
      baseUrl: (
        process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com/v1"
      ).replace(/\/$/, ""),
      model: process.env.DEEPSEEK_MODEL || "deepseek-chat",
    };
  }

  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  if (openaiKey) {
    return {
      provider: "openai",
      apiKey: openaiKey,
      baseUrl: (
        process.env.OPENAI_BASE_URL || "https://api.openai.com/v1"
      ).replace(/\/$/, ""),
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    };
  }

  return null;
}

export async function callLlmJson<T>(
  systemPrompt: string,
  userPrompt: string
): Promise<{ data: T; provider: LlmConfig["provider"] } | null> {
  const cfg = getLlmConfig();
  if (!cfg) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45000);

  try {
    const res = await fetch(`${cfg.baseUrl}/chat/completions`, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${cfg.apiKey}`,
      },
      body: JSON.stringify({
        model: cfg.model,
        temperature: 0.45,
        max_tokens: 2000,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });
    clearTimeout(timeout);

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.error(`LLM (${cfg.provider}) HTTP ${res.status}:`, errText.slice(0, 200));
      return null;
    }

    const json = await res.json();
    const raw = json.choices?.[0]?.message?.content;
    if (!raw) return null;

    const cleaned = raw
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    return { data: JSON.parse(cleaned) as T, provider: cfg.provider };
  } catch (err) {
    clearTimeout(timeout);
    console.error(`LLM (${cfg.provider}) request failed:`, err);
    return null;
  }
}
