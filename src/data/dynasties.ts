export interface GeneralHistoryBook {
  title: string;
  author: string;
  focus: string;
}

export interface DynastyNode {
  id: string;
  name: string;
  shortName: string;
  span: string;
  tagline: string;
  institution: string;
  turningPoint: string;
  coreBook: string;
}

export const GENERAL_HISTORY_BOOKS: GeneralHistoryBook[] = [
  {
    title: "《史记》",
    author: "司马迁",
    focus: "上起黄帝、下至汉武帝的通史鼻祖，人物鲜活如小说，读秦汉先秦必看。",
  },
  {
    title: "《资治通鉴》",
    author: "司马光",
    focus: "战国到五代 1362 年编年通史，专讲治乱兴衰与政治得失，最适合串因果。",
  },
  {
    title: "《中国历代政治得失》",
    author: "钱穆",
    focus: "十万字薄书讲透汉唐宋明清五代制度演变（宰相、科举、兵役、赋税），新手神书。",
  },
  {
    title: "《万古江河》",
    author: "许倬云",
    focus: "跳出帝王将相，从地理、气候、族群融合与普通人生活看懂中华文明大脉络。",
  },
];

export const DYNASTIES: DynastyNode[] = [
  {
    id: "shang-zhou",
    name: "夏商周 · 春秋战国",
    shortName: "夏商周战国",
    span: "前2070 — 前221",
    tagline: "家天下开端、甲骨文信史、礼乐分封瓦解与诸子百家大爆发",
    institution: "禅让→家天下 → 分封宗法制 → 礼崩乐坏 → 商鞅军功县制",
    turningPoint: "夏商开启早期国家，西周用血缘分封治国，几百年后血缘淡了诸侯混战，倒逼出法家改革与思想轴心时代。",
    coreBook: "《左传》《史记》《最早的中国》《翦商》",
  },
  {
    id: "qin-han",
    name: "秦汉帝国",
    shortName: "秦汉",
    span: "前221 — 184",
    tagline: "废分封行郡县、大一统基因定型与丝绸之路开拓",
    institution: "中央集权郡县制 · 推恩令 · 独尊儒术",
    turningPoint: "秦朝用高压焊成大一统却速亡；汉朝吸收教训休养生息，将“汉”塑造成民族与文化底座。",
    coreBook: "《史记》《汉书》《中国历代政治得失》",
  },
  {
    id: "three-kingdoms",
    name: "东汉末 · 三国",
    shortName: "三国",
    span: "184 — 280",
    tagline: "州牧放权引发军阀割据，魏蜀吴极致的谋略与名士风流",
    institution: "废史立牧（地方集权）→ 九品中正制雏形",
    turningPoint: "中央为平乱下放兵权财权，彻底失去对地方控制，最终三家归晋。",
    coreBook: "《三国志》《三国演义》《品三国》",
  },
  {
    id: "jin-nanbei",
    name: "两晋南北朝",
    shortName: "魏晋南北朝",
    span: "266 — 589",
    tagline: "衣冠南渡开发江南，胡汉三百年冲突与深度大融合",
    institution: "门阀士族政治 · 北魏汉化改革",
    turningPoint: "西晋宗室分封引爆八王之乱；北方游牧与中原制度深度融合，孕育出包容宏大的隋唐基因。",
    coreBook: "《资治通鉴》《世说新语》",
  },
  {
    id: "sui-tang",
    name: "隋唐盛世",
    shortName: "隋唐",
    span: "581 — 907",
    tagline: "大运河贯通南北、科举打破门阀，盛唐气象与安史转折",
    institution: "三省六部制 · 科举制 · 节度使藩镇",
    turningPoint: "隋唐造就世界级开放帝国，但边疆节度使重演东汉州牧教训，安史之乱令经济重心彻底南移。",
    coreBook: "《贞观政要》《旧唐书》《长安的荔枝》",
  },
  {
    id: "song-yuan",
    name: "两宋 · 大元",
    shortName: "宋元",
    span: "960 — 1368",
    tagline: "文治商业与科技巅峰、崖山易代与草原大一统",
    institution: "重文轻武（杯酒释兵权）→ 元朝行省制",
    turningPoint: "宋朝根治了武将兵变却酿成外患；元朝首次定都北京、创立行省制，勾勒出后世行政版图。",
    coreBook: "《宋史》《东京梦华录》《忽必烈的挑战》",
  },
  {
    id: "ming",
    name: "大明王朝",
    shortName: "大明",
    span: "1368 — 1644",
    tagline: "废宰相、南北两京、运河漕运与皇权内阁百年拉锯",
    institution: "废丞相 → 内阁与司礼监 · 南北两京 · 一条鞭法",
    turningPoint: "朱棣靖难迁都留南北两京；土木堡转入守势，万历年间帝国陷入道德与制度双重死锁。",
    coreBook: "《明史》《万历十五年》《两京十五日》",
  },
  {
    id: "qing",
    name: "大清与近代变局",
    shortName: "清与近代",
    span: "1644 — 1912",
    tagline: "康乾盛世版图定型、闭关锁国与三千年未有之大变局",
    institution: "军机处 · 摊丁入亩 → 洋务/变法 → 辛亥终结帝制",
    turningPoint: "传统农耕帝国达到极致却错过工业革命，鸦片战争强行把中国推入现代世界体系。",
    coreBook: "《清史稿》《叫魂》《天朝的崩溃》",
  },
];
