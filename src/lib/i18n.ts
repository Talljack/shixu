export type Locale = "zh" | "en";

export const DYNASTY_EN_NAMES: Record<
  string,
  { name: string; shortName: string; tagline: string }
> = {
  "shang-zhou": {
    name: "Xia, Shang & Zhou · Warring States",
    shortName: "Pre-Qin",
    tagline: "Bronze Age origins, oracle bones, Hundred Schools & Shang Yang's reform",
  },
  "qin-han": {
    name: "Qin & Han Empires",
    shortName: "Qin & Han",
    tagline: "First unification, Silk Road, Han Wudi & Eastern Han restoration",
  },
  "three-kingdoms": {
    name: "Late Han & Three Kingdoms",
    shortName: "3 Kingdoms",
    tagline: "Warlord fragmentation, Red Cliffs & the rise of the Sima clan",
  },
  "jin-nanbei": {
    name: "Jin & Northern/Southern Dynasties",
    shortName: "Jin-Nanbei",
    tagline: "Aristocratic clans, southward migration & ethnic fusion",
  },
  "sui-tang": {
    name: "Sui & Tang Golden Age",
    shortName: "Sui & Tang",
    tagline: "Grand Canal, imperial exams, Chang'an cosmopolitanism & An Lushan",
  },
  "song-yuan": {
    name: "Song & Yuan Dynasties",
    shortName: "Song & Yuan",
    tagline: "Commercial revolution, scholar-official culture & Mongol provinces",
  },
  ming: {
    name: "Ming Dynasty",
    shortName: "Ming",
    tagline: "Dual capitals, Zheng He's voyages, silver globalization & 1644",
  },
  qing: {
    name: "Qing & Modern Transition",
    shortName: "Qing & 1911",
    tagline: "High Qing peak, Industrial Revolution clash & the end of empire",
  },
};

export const UI_TEXT = {
  zh: {
    brandName: "史绪",
    brandSub: "· 中国通史伴读志",
    navHistory: "通史长卷",
    navGraph: "人物图谱",
    navCompanion: "剧书伴读",
    readProgress: "已读",
    searchHint: "查典故 / 书名",
    overviewBtn: "通史总纲 · 八卷全景",
    bookmarksTitle: "我的收藏",
    heroEyebrow: "中华四千年信史 · 通史总纲",
    heroTitle1: "把散落的朝代、制度与典故，",
    heroTitle2: "串成一条看得懂的因果长卷",
    heroDesc:
      "读历史最容易卡壳的不是记不住年份，而是前后接不上：为什么西周分封会演化出战国？为什么唐朝安史之乱和东汉州牧割据如出一辙？支持按八卷时间轴、年份时光机、主题精读路线、制度演进四脉与典故词典随时切入。",
    modeTimeline: "八卷通史时间轴",
    modeTimeMachine: "年份时光机",
    modePaths: "主题精读路线",
    modeInstitutions: "制度演进四脉（官/选/税/兵）",
    modeIdioms: "典故成语速查",
    backToOverview: "返回通史总纲",
    causeLabel: "承上 · 为何走到这一步",
    impactLabel: "启下 · 引爆了什么后续",
    worldSyncPrefix: "同期世界在发生什么",
    officialTab: "正史",
    romanceTab: "演义 · 文学",
    anecdoteTab: "野史 · 趣闻",
    prevChapter: "上一节",
    nextChapter: "下一节",
    translatingNotice: "正在由 DeepSeek 精译为地道英文并永久存入共享缓存（后续访客秒开）…",
    translatedBadge: "EN · 已缓存秒开",
    footerCredit:
      "史绪 · 中国通史伴读志 — 结合《史记》《资治通鉴》《中国历代政治得失》《万古江河》构建",
  },
  en: {
    brandName: "Shixu",
    brandSub: "· Chinese History Companion",
    navHistory: "Chronicle",
    navGraph: "Figures",
    navCompanion: "Companion",
    readProgress: "Read",
    searchHint: "Search history",
    overviewBtn: "Overview · 8 Eras",
    bookmarksTitle: "Bookmarks",
    heroEyebrow: "4,000 YEARS OF CHINESE HISTORY · CAUSAL CHRONICLE",
    heroTitle1: "Connect Scattered Dynasties & Legends",
    heroTitle2: "Into One Clear Causal Timeline",
    heroDesc:
      "The hardest part of Chinese history isn't memorizing dates—it's seeing how eras connect. Explore 104 curated chapters, 248 interactive historical figures, a 4,000-year Time Machine, institutional evolution, and spoiler-free drama companions.",
    modeTimeline: "8-Era Timeline",
    modeTimeMachine: "Time Machine",
    modePaths: "Reading Paths",
    modeInstitutions: "4 Institutions",
    modeIdioms: "Idioms & Allusions",
    backToOverview: "Back to Overview",
    causeLabel: "CAUSE · WHY IT HAPPENED",
    impactLabel: "IMPACT · WHAT FOLLOWED",
    worldSyncPrefix: "Meanwhile in World History",
    officialTab: "Official History",
    romanceTab: "Romance & Fiction",
    anecdoteTab: "Anecdotes",
    prevChapter: "Previous",
    nextChapter: "Next",
    translatingNotice:
      "Translating this chapter into idiomatic English via DeepSeek (cached globally for instant reuse)…",
    translatedBadge: "EN · Cached",
    footerCredit:
      "Shixu · Chinese History Companion — Built upon Shiji, Zizhi Tongjian & Qian Mu's Institutional History",
  },
} as const;
