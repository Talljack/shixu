import { NextResponse } from "next/server";
import type { GraphEdge, GraphPerson, RelationTone } from "@/data/types";
import { CHARACTER_GRAPHS } from "@/data/graphs";
import { callLlmJson } from "@/lib/llm";
import { checkRateLimit } from "@/lib/rate-limit";
import { findStoredPerson, saveStoredPerson } from "@/lib/store";

interface PersonLookupPayload {
  graphId: string;
  person: GraphPerson;
  edge?: GraphEdge;
  edges?: GraphEdge[];
  source: "shared-cache" | "builtin" | "live-ai" | "wikipedia";
  cached?: boolean;
}

const DYNASTY_INFER: {
  graphId: string;
  faction: string;
  factionColor: GraphPerson["factionColor"];
  eventId: string;
  keywords: string[];
}[] = [
  {
    graphId: "graph-shang-zhou",
    faction: "先秦",
    factionColor: "amber",
    eventId: "shangyang-reform",
    keywords: ["商朝", "西周", "东周", "春秋", "战国", "齐国", "楚国", "赵国", "魏国", "韩国", "燕国", "秦国", "诸子"],
  },
  {
    graphId: "graph-qin-han",
    faction: "秦汉",
    factionColor: "jade",
    eventId: "han-wudi",
    keywords: ["秦朝", "西汉", "东汉", "汉朝", "楚汉", "汉武帝", "汉高祖", "光武"],
  },
  {
    graphId: "graph-three-kingdoms",
    faction: "三国",
    factionColor: "cinnabar",
    eventId: "chibi",
    keywords: ["三国", "曹魏", "蜀汉", "东吴", "建安", "汉末", "刘备", "曹操", "孙权", "诸葛亮", "曹丕", "曹植"],
  },
  {
    graphId: "graph-jin-nanbei",
    faction: "魏晋南北朝",
    factionColor: "indigo",
    eventId: "bawang-nandu",
    keywords: ["西晋", "东晋", "南北朝", "十六国", "北魏", "南朝", "魏晋"],
  },
  {
    graphId: "graph-sui-tang",
    faction: "隋唐",
    factionColor: "jade",
    eventId: "xuanwumen-zhenguan",
    keywords: ["隋朝", "唐朝", "盛唐", "晚唐", "大唐", "武周", "开元", "贞观"],
  },
  {
    graphId: "graph-song-yuan",
    faction: "宋元",
    factionColor: "indigo",
    eventId: "chenqiao-song",
    keywords: ["北宋", "南宋", "宋朝", "元朝", "辽朝", "金朝", "蒙古", "五代"],
  },
  {
    graphId: "graph-ming-jiajing",
    faction: "大明",
    factionColor: "cinnabar",
    eventId: "wanli-15",
    keywords: ["嘉靖", "万历", "隆庆", "抗倭", "严嵩", "张居正"],
  },
  {
    graphId: "graph-ming-late",
    faction: "明末",
    factionColor: "amber",
    eventId: "jiashen-1644",
    keywords: ["崇祯", "天启", "南明", "东林", "明末", "魏忠贤", "李自成"],
  },
  {
    graphId: "graph-ming",
    faction: "大明",
    factionColor: "amber",
    eventId: "ming-founding",
    keywords: ["明朝", "大明", "洪武", "永乐", "宣德", "正统", "朱元璋", "朱棣"],
  },
  {
    graphId: "graph-qing-late",
    faction: "晚清近代",
    factionColor: "slate",
    eventId: "opium-war",
    keywords: ["晚清", "鸦片战争", "洋务", "太平天国", "戊戌", "辛亥", "民国", "清末", "光绪", "慈禧"],
  },
  {
    graphId: "graph-qing",
    faction: "大清",
    factionColor: "amber",
    eventId: "kangqian-shengshi",
    keywords: ["清朝", "大清", "康熙", "雍正", "乾隆", "顺治", "满清", "后金"],
  },
];

function inferEra(text: string) {
  for (const rule of DYNASTY_INFER) {
    if (rule.keywords.some((kw) => text.includes(kw))) {
      return rule;
    }
  }
  return DYNASTY_INFER[2];
}

function findNonOverlappingSpot(
  graphId: string,
  preferredTargetIds: string[]
): { x: number; y: number } {
  const graph = CHARACTER_GRAPHS.find((g) => g.id === graphId);
  const existing = graph ? graph.nodes : [];

  // Calculate centroid of preferred connected nodes so the new node sits nearby without overlapping
  const anchors = existing.filter((n) => preferredTargetIds.includes(n.id));
  const targetX =
    anchors.length > 0
      ? anchors.reduce((s, a) => s + a.x, 0) / anchors.length
      : 50;
  const targetY =
    anchors.length > 0
      ? anchors.reduce((s, a) => s + a.y, 0) / anchors.length
      : 50;

  let best = { x: 18, y: 88, score: -Infinity };

  for (let x = 12; x <= 90; x += 6) {
    for (let y = 14; y <= 88; y += 6) {
      let minDist = Infinity;
      for (const n of existing) {
        // Rectangular clearance weighted for wide 108x44 nodes on 1040x560 canvas
        const dx = (x - n.x) / 14;
        const dy = (y - n.y) / 11;
        const d = Math.hypot(dx, dy);
        if (d < minDist) minDist = d;
      }
      if (minDist < 1.15) continue; // strict no-overlap threshold
      const distToAnchor = Math.hypot(x - targetX, y - targetY);
      const score = Math.min(minDist, 2.2) * 35 - distToAnchor * 0.45;
      if (score > best.score) {
        best = { x, y, score };
      }
    }
  }

  return { x: best.x, y: best.y };
}

function extractLifespan(text: string): string {
  const m = text.match(/[（(]([^）)]*\d{2,4}[^）)]*年[^）)]*)[）)]/);
  if (m && m[1].length <= 28) return m[1];
  return "详见生平";
}

function validTone(t: unknown): RelationTone {
  if (
    t === "family" ||
    t === "ally" ||
    t === "rival" ||
    t === "betray" ||
    t === "mentor"
  ) {
    return t;
  }
  return "mentor";
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { name?: string };
    const name = (body.name || "").trim();

    if (!name || name.length > 24) {
      return NextResponse.json(
        { error: "请输入 1~24 字以内的历史人物姓名。" },
        { status: 400 }
      );
    }

    // 0. Check shared server-side persisted library first
    const storedPerson = await findStoredPerson(name);
    if (storedPerson) {
      return NextResponse.json({
        graphId: storedPerson.graphId,
        person: storedPerson.person,
        edge: storedPerson.edge,
        edges: storedPerson.edges,
        source: "shared-cache",
        cached: true,
      } satisfies PersonLookupPayload);
    }

    // 1. Rate-limit live DeepSeek lookup (shared cache hits above remain unlimited)
    const rl = checkRateLimit(request);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `AI 检索过于频繁，请 ${rl.retryAfterSec} 秒后再试。` },
        { status: 429 }
      );
    }

    // Ask DeepSeek with the full catalog of existing graphs & node IDs so relations are 100% historically accurate
    const graphCatalog = CHARACTER_GRAPHS.map(
      (g) =>
        `- ${g.id}（${g.title}）: ${g.nodes.map((n) => `${n.id}=${n.name}`).join(", ")}`
    ).join("\n");

    const prompt = `请为中国历史人物「${name}」生成严谨、准确的人物列传与图谱关系 JSON（不要 markdown 代码块包裹）。
下面是站内已有的 11 张朝代图谱及其现有人物 ID 列表：
${graphCatalog}

请严格按以下 JSON 格式输出：
{
  "graphId": "必须从上面 11 个 graphId 中选出最匹配该人物时代的一个",
  "name": "规范姓名",
  "title": "4-10字精准头衔",
  "lifespan": "生卒年，如 192—232年",
  "faction": "所属阵营（2-5字，如 曹魏 / 蜀汉 / 东吴 / 严党 / 洋务派）",
  "bio": "3句生平小传（通俗精炼、有核心细节）",
  "highlights": ["代表功业/代表作1", "代表功业/代表作2"],
  "quote": "代表名言、诗句或史评",
  "impression": "一句话正史与民间印象对比",
  "relations": [
    {
      "targetId": "必须精确使用所选 graphId 下真实存在的节点 ID（严禁编造 ID，严禁把与A的关系安到B头上！）",
      "label": "2-7字精准关系标签（如 父子/宠爱→失望、君臣、宿敌、师徒、同朝名臣）",
      "tone": "family | ally | rival | betray | mentor 之一",
      "detail": "一句话说明两人真实历史关系"
    }
  ]
}
注意：relations 请返回 1~3 条最真实、直接的历史关系（确保 targetId 与 label/detail 100% 匹配对应人物，例如曹植连 caocao 必须是父子关系，绝不能把与曹丕的兄弟关系安在曹操头上）。`;

    const llmResult = await callLlmJson<{
      graphId?: string;
      name?: string;
      title?: string;
      lifespan?: string;
      faction?: string;
      bio?: string;
      highlights?: string[];
      quote?: string;
      impression?: string;
      relations?: {
        targetId: string;
        label: string;
        tone: string;
        detail: string;
      }[];
    }>(
      "你是严谨的中国通史专家，极度重视人物关系的史实准确性，绝不张冠李戴。",
      prompt
    );

    if (llmResult) {
      const parsed = llmResult.data;
      const matchedGraph =
        CHARACTER_GRAPHS.find((g) => g.id === parsed.graphId) ||
        CHARACTER_GRAPHS.find(
          (g) =>
            g.id ===
            inferEra(`${parsed.faction || ""} ${parsed.bio || ""}`).graphId
        ) ||
        CHARACTER_GRAPHS[2];

      const validNodeIds = new Set(matchedGraph.nodes.map((n) => n.id));
      const eraMeta =
        DYNASTY_INFER.find((d) => d.graphId === matchedGraph.id) ||
        DYNASTY_INFER[2];

      const id = `ai-person-${Date.now()}`;
      const rawRels = Array.isArray(parsed.relations) ? parsed.relations : [];
      const seenTargets = new Set<string>();
      const edges: GraphEdge[] = rawRels
        .filter((r) => {
          if (!r || !validNodeIds.has(r.targetId) || seenTargets.has(r.targetId)) {
            return false;
          }
          seenTargets.add(r.targetId);
          return true;
        })
        .slice(0, 3)
        .map((r) => ({
          from: r.targetId,
          to: id,
          label: (r.label || "同代关联").slice(0, 10),
          tone: validTone(r.tone),
          detail: r.detail || "同处一个时代的历史交集。",
        }));

      const spot = findNonOverlappingSpot(
        matchedGraph.id,
        edges.map((e) => e.from)
      );

      const person: GraphPerson = {
        id,
        name: parsed.name || name,
        title: parsed.title || "历史名人",
        lifespan: parsed.lifespan || "待考",
        faction: parsed.faction || eraMeta.faction,
        factionColor: eraMeta.factionColor,
        x: spot.x,
        y: spot.y,
        bio: parsed.bio || "",
        highlights: Array.isArray(parsed.highlights) ? parsed.highlights : [],
        quote: parsed.quote || "",
        impression: parsed.impression || "",
        eventIds: [eraMeta.eventId],
      };

      await saveStoredPerson({
        graphId: matchedGraph.id,
        person,
        edge: edges[0],
        edges,
      });

      return NextResponse.json({
        graphId: matchedGraph.id,
        person,
        edge: edges[0],
        edges,
        source: "live-ai",
        cached: false,
      } satisfies PersonLookupPayload);
    }

    // 2. Fallback: Chinese Wikipedia REST Summary API
    const wikiUrl = `https://zh.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
      name
    )}`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    try {
      const wikiRes = await fetch(wikiUrl, {
        signal: controller.signal,
        headers: {
          "User-Agent": "ShixuHistoryCompanion/1.0 (local-dev)",
          Accept: "application/json",
        },
      });
      clearTimeout(timeout);

      if (wikiRes.ok) {
        const wiki = (await wikiRes.json()) as {
          title?: string;
          description?: string;
          extract?: string;
          type?: string;
        };

        if (wiki.extract && wiki.type !== "disambiguation") {
          const era = inferEra(`${wiki.description || ""} ${wiki.extract}`);
          const spot = findNonOverlappingSpot(era.graphId, []);
          const id = `wiki-${Date.now()}`;
          const person: GraphPerson = {
            id,
            name: wiki.title || name,
            title: wiki.description || `${era.faction}历史人物`,
            lifespan: extractLifespan(wiki.extract),
            faction: era.faction,
            factionColor: era.factionColor,
            x: spot.x,
            y: spot.y,
            bio:
              wiki.extract.length > 220
                ? `${wiki.extract.slice(0, 220)}…`
                : wiki.extract,
            highlights: ["来自中文维基百科即时检索，已自动挂载到对应朝代图谱"],
            quote: "“读史以明人物，知人而论世。”",
            impression: "已自动收录进服务端共享人物库。",
            eventIds: [era.eventId],
          };
          await saveStoredPerson({
            graphId: era.graphId,
            person,
            edges: [],
          });
          return NextResponse.json({
            graphId: era.graphId,
            person,
            edges: [],
            source: "wikipedia",
            cached: false,
          } satisfies PersonLookupPayload);
        }
      }
    } catch {
      clearTimeout(timeout);
    }

    return NextResponse.json(
      { error: `暂未检索到「${name}」，请确认姓名写法后重试。` },
      { status: 404 }
    );
  } catch (error) {
    console.error("Person lookup error:", error);
    return NextResponse.json(
      { error: "查询历史人物时发生异常，请稍后重试。" },
      { status: 500 }
    );
  }
}
