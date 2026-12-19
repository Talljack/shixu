export interface ReadingPath {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  estimated: string;
  eventIds: string[];
}

export const READING_PATHS: ReadingPath[] = [
  {
    id: "path-4000",
    title: "10 节极速串通中华四千年主线",
    subtitle:
      "零基础入门首选：挑出最具决定性的十个历史拐点，两小时搭起完整通史骨架。",
    tag: "零基础必读",
    estimated: "约 25 分钟",
    eventIds: [
      "xia-shang-origin",
      "zhou-ritual",
      "shangyang-reform",
      "qin-unification",
      "han-wudi",
      "bawang-nandu",
      "sui-canal-keju",
      "chenqiao-song",
      "ming-founding",
      "xinhai-1911",
    ],
  },
  {
    id: "path-cycle",
    title: "历史周期律：为什么王朝总活不过 300 年？",
    subtitle:
      "从东汉州牧、盛唐节度使到晚明财政与小冰河期，看清土地兼并、军权失控与税制死结。",
    tag: "制度深度",
    estimated: "约 20 分钟",
    eventIds: [
      "wangmang-xin",
      "yellow-turban",
      "anshi-rebellion",
      "late-tang-huangchao",
      "wanganshi-reform",
      "wanli-15",
      "jiashen-1644",
      "macartney-1793",
    ],
  },
  {
    id: "path-3k",
    title: "从黄巾到归晋：一口气读懂真实三国",
    subtitle:
      "拆掉演义滤镜，顺着时间线走完近百年三国兴亡，看懂曹操、刘备、孙权与司马懿的终极博弈。",
    tag: "三国迷专享",
    estimated: "约 20 分钟",
    eventIds: [
      "donghan-danggu",
      "yellow-turban",
      "dong-zhuo",
      "guandu",
      "sangu-maolu",
      "chibi",
      "jingzhou-fall",
      "yiling",
      "wuzhangyuan",
      "gaopingling-jin",
    ],
  },
  {
    id: "path-ming",
    title: "从靖难到 1644：大明两百七十六年兴衰录",
    subtitle:
      "串联《两京十五日》《大明王朝 1566》《万历十五年》三大爆款，把明史一次读透。",
    tag: "明史热剧",
    estimated: "约 22 分钟",
    eventIds: [
      "ming-founding",
      "jingnan",
      "zhenghe-voyages",
      "yongle-relocation",
      "fifteen-days",
      "tumubao",
      "daliyi-yansong",
      "longqing-silver",
      "wanli-15",
      "jiashen-1644",
    ],
  },
];

export function getReadingPathById(id: string | null | undefined): ReadingPath | undefined {
  if (!id) return undefined;
  return READING_PATHS.find((p) => p.id === id);
}
