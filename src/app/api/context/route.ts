import { NextResponse } from "next/server";
import type { HistoricalEvent } from "@/data/types";
import { callLlmJson } from "@/lib/llm";
import { checkRateLimit } from "@/lib/rate-limit";
import { findStoredEvent, saveStoredEvent } from "@/lib/store";

const BUILTIN_EXTRAS: Record<string, Omit<HistoricalEvent, "id" | "isGenerated">> = {
  衣带诏: {
    title: "衣带诏事件",
    year: "公元 199—200 年",
    dynastyId: "three-kingdoms",
    eraLabel: "汉献帝建安四年—五年",
    oneLiner: "汉献帝把密诏缝在衣带里密谋除掉曹操，结果走漏风声，反而逼得刘备彻底与曹操决裂。",
    location: "许昌（今河南许昌）",
    keyFigures: [
      { name: "汉献帝刘协", role: "不甘当傀儡的傀儡皇帝", faction: "汉室" },
      { name: "董承", role: "国舅，衣带诏密谋组织者", faction: "汉室" },
      { name: "刘备", role: "参与签名，随后借机逃离许昌", faction: "蜀汉" },
      { name: "曹操", role: "果断清洗参与者的权臣", faction: "曹魏" },
    ],
    prevIds: ["dong-zhuo"],
    nextIds: ["guandu"],
    prevReason: "曹操把汉献帝迎到许昌后大权独揽，汉献帝名义上是皇帝，实则连身边侍卫都是曹操的人，于是密谋联合外戚董承诛杀曹操。",
    nextImpact: "密谋败露后董承等人被满门抄斩，怀孕的董贵人也被处死；刘备趁机脱离曹操控制、占领徐州，与曹操正式撕破脸，成为官渡之战前的重大插曲。",
    plainSummary: [
      "汉献帝把血书密诏藏在玉带里赐给国舅董承，董承联络了王子服、种辑和当时正寄居许昌的刘备，一起签字立誓要除掉曹操。",
      "恰好曹操和刘备“煮酒论英雄”后，刘备借口截击袁术逃出许昌。公元 200 年初密谋泄露，曹操雷霆清洗董承一党，随后亲征击溃徐州的刘备，这才安心回师与袁绍打官渡之战。",
    ],
    layers: {
      official: {
        title: "正史里“衣带诏”确有其事，但没有“咬破手指写血书”",
        content:
          "《三国志·先主传》明确记载“董承称受帝衣带中密诏，当诛曹公”，说明密谋是真实的；但也有学者怀疑是否是董承伪造或夸大密诏来拉拢刘备。",
        source: "《三国志·先主传》《后汉书·献帝纪》",
      },
      romance: {
        title: "咬指血书 + 吉平下毒 + 青梅煮酒",
        content:
          "《三国演义》把衣带诏与“曹操煮酒论英雄”、太医吉平试图毒杀曹操连成一场紧张的谍战大戏。",
        source: "《三国演义》第二十至二十三回",
      },
      anecdote: {
        title: "刘备当时在许昌种菜，真不是闲的",
        content:
          "刘备在许昌天天浇水种菜，就是为了向曹操证明自己“胸无大志”。结果曹操一句“今天下英雄，唯使君与操耳”，吓得刘备筷子都掉在地上，正好借打雷掩饰过去。",
        source: "《三国志·先主传》注引《华阳国志》",
      },
    },
    idioms: [
      { phrase: "青梅煮酒论英雄", explanation: "曹操试探刘备野心的经典饭局，发生在衣带诏密谋期间。" },
    ],
    books: [
      { title: "《三国志·先主传》", author: "陈寿", kind: "原典史书", note: "记载了衣带诏密谋与刘备逃离许昌的关键转折。" },
    ],
    graphId: "graph-three-kingdoms",
  },
  长安的荔枝: {
    title: "《长安的荔枝》历史背景：天宝盛世与帝国物流极限",
    year: "公元 752—755 年",
    dynastyId: "sui-tang",
    eraLabel: "唐玄宗天宝末年",
    oneLiner: "一骑红尘妃子笑的背后，是大唐表面繁花似锦、底层官僚和驿站已被透支到极限的安史之乱前夜。",
    location: "岭南（广州）→ 长安（西安）",
    keyFigures: [
      { name: "李善德", role: "小说虚构的九品小吏“荔枝使”", faction: "底层官僚" },
      { name: "杨贵妃 / 唐玄宗", role: "天宝盛世顶端的皇家享乐象征", faction: "皇室" },
      { name: "杨国忠", role: "权倾朝野的右相，安史之乱直接导火索之一", faction: "权臣" },
    ],
    prevIds: [],
    nextIds: [],
    prevReason: "开元盛世积累了巨大财富，唐玄宗晚年倦政享乐，宠信杨贵妃与杨国忠；从岭南到长安五千余里，荔枝“一日色变，二日香变，三日味变”。",
    nextImpact: "为了满足皇家一时的口腹之欲，沿途驿站跑死无数驿卒马匹、砍光荔枝园。仅仅一年多后，公元 755 年安史之乱爆发，大唐盛世瞬间崩塌。",
    plainSummary: [
      "马伯庸的《长安的荔枝》借小吏李善德做“保鲜运送荔枝”的项目管理，把盛唐最真实的官场踢皮球、预算报销、驿站税负全扒了出来。",
      "你只要抓住一个前置坐标就能秒懂全书的悲凉感：故事发生在天宝十一年到十四年——就在安史之乱爆发前夕，整个帝国像一个被吹到极致、随时要炸的肥皂泡。",
    ],
    layers: {
      official: {
        title: "唐代真有“荔枝驿”，但进贡的多半来自四川涪陵而非广东",
        content:
          "《新唐书》记载杨贵妃嗜生荔枝，朝廷“置骑传送，走数千里，味未变已至京师”。现代历史地理学者考证，当时走子午道从四川涪陵（今重庆涪陵）送往长安距离近得多，岭南路线则是小说为了极致戏剧张力选的。",
        source: "《新唐书·杨贵妃传》",
      },
      romance: {
        title: "古代职场项目管理血泪史",
        content:
          "小说把“送荔枝”写成一次不可能完成的 KPI：测算保鲜天数、借势权贵打通流程，最后发现“流程是顺了，老百姓却被压垮了”。",
        source: "马伯庸《长安的荔枝》",
      },
      anecdote: {
        title: "杜牧那句诗其实是在讽刺，不是浪漫爱情",
        content:
          "“一骑红尘妃子笑，无人知是荔枝来”常被误当成宠妻浪漫诗，其实杜牧是在痛批皇帝为了博美人一笑滥用国家军情加急驿站。",
        source: "杜牧《过华清宫绝句》",
      },
    },
    idioms: [
      { phrase: "一骑红尘妃子笑", explanation: "原指动用国家最高级军情驿递送生鲜荔枝的奢靡与荒诞。" },
    ],
    books: [
      { title: "《长安的荔枝》", author: "马伯庸", kind: "历史文学", note: "借九品小吏送荔枝切开天宝盛世的官场与驿站真相。" },
    ],
    graphId: "graph-sui-tang",
  },
  安史之乱: {
    title: "安史之乱",
    year: "公元 755—763 年",
    dynastyId: "sui-tang",
    eraLabel: "唐天宝十四载—广德元年",
    oneLiner: "打了八年的帝国大内战，直接把大唐从世界之巅打成残废，也是中国古代重心彻底南移的分水岭。",
    location: "范阳（北京）→ 洛阳 → 长安",
    keyFigures: [
      { name: "安禄山 / 史思明", role: "身兼三镇节度使的边疆军阀", faction: "叛军" },
      { name: "唐玄宗", role: "前半生英明、晚年昏聩逃往四川的皇帝", faction: "大唐" },
      { name: "郭子仪 / 李光弼", role: "力挽狂澜平定叛乱的中兴名将", faction: "大唐" },
    ],
    prevIds: [],
    nextIds: [],
    prevReason: "唐玄宗为省钱扩张边疆，实行“节度使”制度，把兵权财权全交给边将（类似东汉末年的州牧放权！），导致外重内轻，安禄山一人掌握全国三分之一精兵。",
    nextImpact: "叛乱虽被平定，但唐朝元气大伤，进入长达百余年的藩镇割据；北方战火连天，大量人口南迁，中国经济文化重心从此彻底转向江南。",
    plainSummary: [
      "公元 755 年，手握重兵的范阳节度使安禄山以“讨伐奸相杨国忠”为名起兵造反。中原承平太久、毫无防备，洛阳和长安接连沦陷，唐玄宗狼狈逃往四川，途中发生马嵬坡兵变，被迫赐死杨贵妃。",
      "这场历时八年的战乱导致全国户籍人口锐减，虽然郭子仪等名将最终收复两京，但朝廷再也管不住地方节度使，大唐盛世一去不返。",
    ],
    layers: {
      official: {
        title: "和东汉“州牧放权”惊人相似的制度教训",
        content:
          "中央为了省事把军政财权打包下放给地方强人（东汉是州牧，唐朝是节度使），短期见效，长期必然反噬中央。",
        source: "《旧唐书》《资治通鉴》",
      },
      romance: {
        title: "《长恨歌》与《长安三万里》的悲壮底色",
        content:
          "白居易《长恨歌》写玄宗与杨贵妃的爱情悲剧，电影《长安三万里》里高适与李白的人生转折，全都是以安史之乱为分界线。",
        source: "唐诗与影视文学",
      },
      anecdote: {
        title: "安禄山体重三百多斤，却能跳极轻盈的“胡旋舞”",
        content:
          "史书记载安禄山肚子大到垂过膝盖，但见了唐玄宗就能飞速旋转跳胡旋舞，还自称“肚子里只有一颗对陛下的赤心”，把晚年玄宗哄得团团转。",
        source: "《旧唐书·安禄山传》",
      },
    },
    idioms: [
      { phrase: "渔阳鼙鼓动地来", explanation: "白居易《长恨歌》名句，指安禄山在渔阳（范阳）起兵，震碎了长安歌舞升平。" },
    ],
    books: [
      { title: "《资治通鉴·唐纪》", author: "司马光", kind: "原典史书", note: "完整记录安史之乱爆发与八年平叛全过程。" },
    ],
    graphId: "graph-sui-tang",
  },
};

function findBuiltinExtra(query: string) {
  const normalized = query.trim();
  for (const [key, value] of Object.entries(BUILTIN_EXTRAS)) {
    if (normalized.includes(key) || key.includes(normalized)) {
      return value;
    }
  }
  return null;
}

const DYNASTY_TO_GRAPH_ID: Record<string, string> = {
  "shang-zhou": "graph-shang-zhou",
  "qin-han": "graph-qin-han",
  "three-kingdoms": "graph-three-kingdoms",
  "jin-nanbei": "graph-jin-nanbei",
  "sui-tang": "graph-sui-tang",
  "song-yuan": "graph-song-yuan",
  ming: "graph-ming",
  qing: "graph-qing",
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { query?: string };
    const query = (body.query || "").trim();

    if (!query || query.length > 60) {
      return NextResponse.json(
        { error: "请输入 1~60 字以内的历史事件、典故或影视书名。" },
        { status: 400 }
      );
    }

    // 0. Check shared server-side persisted library first (instant reuse for all users)
    const cachedEvent = await findStoredEvent(query);
    if (cachedEvent) {
      return NextResponse.json({
        event: cachedEvent,
        mode: "shared-cache",
        cached: true,
      });
    }

    // 1. Check built-in extended cards first for instant zero-latency response
    const builtin = findBuiltinExtra(query);
    if (builtin) {
      const event: HistoricalEvent = {
        ...builtin,
        id: `gen-${Date.now()}`,
        isGenerated: true,
      };
      return NextResponse.json({ event, mode: "builtin-cache" });
    }

    // 2. Rate-limit live DeepSeek generation (cached hits above remain unlimited)
    const rl = checkRateLimit(request);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `AI 生成请求过于频繁，请 ${rl.retryAfterSec} 秒后再试。` },
        { status: 429 }
      );
    }

    // Call DeepSeek (or fallback OpenAI-compatible LLM) if configured
    const systemPrompt = `你是“史绪”资深历史专栏作者与伴读专家（写作风格参考当年明月与马伯庸：考据严谨、逻辑透彻、有画面感与人性洞察，拒绝干巴巴的百度百科摘要）。
请针对用户输入的历史事件/历史人物/典故/历史剧名，写一篇**信息密度高、故事感强、前后脉络扎实**的深度伴读长文，并严格输出一个合法 JSON 对象（不要用 markdown 代码块包裹）：
{
  "title": "有张力的精炼标题",
  "year": "公元 XX 年（或生卒/起止年份）",
  "dynastyId": "shang-zhou | qin-han | three-kingdoms | jin-nanbei | sui-tang | song-yuan | ming | qing 之一",
  "eraLabel": "具体朝代与年号坐标",
  "oneLiner": "一句话讲透它/他在历史大局中的真正分量（深刻有洞察）",
  "location": "关键历史地名（标出今地名）",
  "keyFigures": [{ "name": "姓名", "role": "具体身份与在本事中的作用", "faction": "阵营" }],
  "prevReason": "前置大背景与直接导火索（3句话，讲透利益格局和前因，不要泛泛而谈）",
  "nextImpact": "深远后置影响与连锁反应（3句话，讲清它改变了什么历史走向）",
  "plainSummary": [
    "第一段（约160-220字）：拉开幕布，交代时代局势、人物处境与核心矛盾，有具体细节与场景感",
    "第二段（约160-220字）：展开核心博弈与关键转折过程，讲清各方算计、关键决策与具体事件",
    "第三段（约160-220字）：高潮冲突与转折点，还原真实历史现场的张力与人物性格",
    "第四段（约140-200字）：结局收束与跳出表象的深层历史反思（制度/人性/时代局限）"
  ],
  "timeline": [
    { "year": "年份或阶段", "title": "关键节点名", "detail": "一句话讲清发生了什么及为何关键" }
  ],
  "relatedTopics": [
    { "label": "延伸历史事件/人物/典故名（4-6个，如杨修之死、甄宓与洛神赋）", "reason": "一句话说明为什么看完本篇适合接着看它" }
  ],
  "layers": {
    "official": { "title": "正史视角小标题", "content": "120-180字：依据正史典籍还原最硬核的真实细节，指出大众最容易误解的地方", "source": "具体正史篇目" },
    "romance": { "title": "演义/文学/影视视角小标题", "content": "120-180字：讲清小说或热播剧做了哪些戏剧化加工，为什么这样改", "source": "具体文学或影视作品" },
    "anecdote": { "title": "野史/笔记趣闻小标题", "content": "120-180字：讲一个鲜活有趣的古代笔记八卦或冷知识，并客观说明可信度", "source": "具体笔记出处如《世说新语》《万历野获编》等" }
  },
  "idioms": [{ "phrase": "关联成语/诗句/典故（2-4个）", "explanation": "讲清来历与背后故事" }],
  "books": [{ "title": "推荐历史书名（2-3本，原典+现代通俗搭配）", "author": "作者", "kind": "原典史书 | 现代通俗 | 历史文学", "note": "具体说明读这本书能看懂哪一层" }]
}
要求：timeline 必须给 4~6 个按时间排序的关键节点；relatedTopics 必须给 4~6 个最值得顺藤摸瓜继续点开的关联词条。`;

    const llmResult = await callLlmJson<Record<string, unknown>>(
      systemPrompt,
      `请为我撰写「${query}」的深度历史上下文伴读长文（不要简略版，要有故事细节、时间线和可继续深挖的关联词条）。`
    );

    if (llmResult) {
      const parsed = llmResult.data;
      const dynastyId = (parsed.dynastyId as string) || "three-kingdoms";
      const event: HistoricalEvent = {
        id: `ai-${Date.now()}`,
        title: (parsed.title as string) || query,
        year: (parsed.year as string) || "待考",
        dynastyId,
        eraLabel: (parsed.eraLabel as string) || "历史词条",
        oneLiner: (parsed.oneLiner as string) || "",
        location: (parsed.location as string) || "中国",
        keyFigures: Array.isArray(parsed.keyFigures)
          ? (parsed.keyFigures as HistoricalEvent["keyFigures"])
          : [],
        prevIds: [],
        nextIds: [],
        prevReason: (parsed.prevReason as string) || "",
        nextImpact: (parsed.nextImpact as string) || "",
        plainSummary: Array.isArray(parsed.plainSummary)
          ? (parsed.plainSummary as string[])
          : [],
        timeline: Array.isArray(parsed.timeline)
          ? (parsed.timeline as HistoricalEvent["timeline"])
          : [],
        relatedTopics: Array.isArray(parsed.relatedTopics)
          ? (parsed.relatedTopics as HistoricalEvent["relatedTopics"])
          : [],
        layers: (parsed.layers as HistoricalEvent["layers"]) || {
          official: { title: "正史视角", content: "暂无", source: "史料" },
          romance: { title: "演义视角", content: "暂无", source: "文学" },
          anecdote: { title: "野史趣闻", content: "暂无", source: "笔记" },
        },
        idioms: Array.isArray(parsed.idioms)
          ? (parsed.idioms as HistoricalEvent["idioms"])
          : [],
        books: Array.isArray(parsed.books)
          ? (parsed.books as HistoricalEvent["books"])
          : [],
        graphId: DYNASTY_TO_GRAPH_ID[dynastyId] || "graph-three-kingdoms",
        isGenerated: true,
      };
      await saveStoredEvent(event);
      return NextResponse.json({
        event,
        mode: llmResult.provider,
        cached: false,
      });
    }

    // 3. Friendly fallback when no API key is configured yet
    return NextResponse.json(
      {
        needsApiKey: true,
        message: `站内暂未收录「${query}」。在 .env.local 中配置 DEEPSEEK_API_KEY 即可通过 DeepSeek 实时生成任意历史词条的因果卡片。`,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Context API error:", error);
    return NextResponse.json(
      { error: "生成上下文卡片时出了点小状况，请稍后再试。" },
      { status: 500 }
    );
  }
}
