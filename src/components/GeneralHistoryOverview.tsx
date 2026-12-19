"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Landmark,
  Network,
  ScrollText,
  Search,
  Sparkles,
} from "lucide-react";
import { DYNASTIES, GENERAL_HISTORY_BOOKS } from "@/data/dynasties";
import { READING_PATHS } from "@/data/reading-paths";
import type { HistoricalEvent } from "@/data/types";
import { DYNASTY_EN_NAMES, UI_TEXT, type Locale } from "@/lib/i18n";
import { HistoryTimeMachine } from "./HistoryTimeMachine";

export type OverviewMode =
  | "timeline"
  | "timemachine"
  | "paths"
  | "institutions"
  | "idioms";

interface GeneralHistoryOverviewProps {
  events: HistoricalEvent[];
  readIds: string[];
  locale?: Locale;
  mode?: OverviewMode;
  onChangeMode?: (mode: OverviewMode) => void;
  onSelectEvent: (event: HistoricalEvent, pathId?: string | null) => void;
  onOpenGraph: (graphId: string, personId?: string) => void;
  onExploreTopic: (topic: string) => void;
}

interface InstitutionStage {
  era: string;
  name: string;
  gist: string;
  eventId?: string;
  topicFallback?: string;
}

interface InstitutionTrack {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  stages: InstitutionStage[];
}

const INSTITUTION_TRACKS: InstitutionTrack[] = [
  {
    id: "gov",
    title: "官制演进 · 皇权与相权的千年拉锯",
    subtitle: "从贵族分封到宰相共治，再到明清皇帝亲自兼任 CEO",
    badge: "中枢权力",
    stages: [
      { era: "西周", name: "分封制 & 宗法制", gist: "天子把土地分封给诸侯，靠血缘礼乐维系", eventId: "zhou-ritual" },
      { era: "秦汉", name: "三公九卿 & 中外朝", gist: "丞相总揽行政；汉武帝设中朝开始分相权", eventId: "qin-unification" },
      { era: "隋唐", name: "三省六部制", gist: "中书起草、门下封驳、尚书执行，古代最成熟的制衡分权", eventId: "sui-canal-keju" },
      { era: "两宋", name: "二府三司制", gist: "把相权一分为三：行政、军权（枢密院）、财政（三司）彻底分离", eventId: "chenqiao-song" },
      { era: "大明", name: "废宰相 · 内阁与司礼监", gist: "朱元璋废除千年相制，皇帝忙不过来催生票拟内阁与批红太监", eventId: "ming-founding" },
      { era: "大清", name: "密折制与军机处", gist: "雍正设军机处“跪受笔录”，中国古代皇权集权达到顶峰", eventId: "nine-princes-junjichu", topicFallback: "雍正密折与军机处" },
    ],
  },
  {
    id: "select",
    title: "选官演进 · 寒门子弟如何打破阶层固化",
    subtitle: "从“龙生龙凤生凤”到“朝为田舍郎，暮登天子堂”",
    badge: "人才流动",
    stages: [
      { era: "商周", name: "世卿世禄制", gist: "官位爵禄父死子继，平民几乎无上升通道", eventId: "zhou-ritual" },
      { era: "战国", name: "军功爵制", gist: "商鞅变法按战功授爵，砸碎旧贵族垄断", eventId: "shangyang-reform" },
      { era: "两汉", name: "察举制 & 征辟制", gist: "地方举孝廉，初期选贤任能，后期被豪强世家垄断", eventId: "han-wudi" },
      { era: "魏晋", name: "九品中正制", gist: "演变为“上品无寒门，下品无势族”的门阀政治", eventId: "bawang-nandu" },
      { era: "隋唐", name: "科举制初创与糊名", gist: "分科考试公开选才，武则天与唐宋持续扩大寒门比例", eventId: "wuzhou-empress" },
      { era: "明清", name: "八股取士 → 1905 废科举", gist: "考试高度标准化却日益僵化，晚清变局终结千年科举", eventId: "wuxu-gengzi" },
    ],
  },
  {
    id: "tax",
    title: "税制演进 · 帝国如何收钱与避免土地兼并",
    subtitle: "钱穆所言“历代兴亡，大半系于赋税与土地”",
    badge: "财政命脉",
    stages: [
      { era: "先秦", name: "井田制 → 初税亩", gist: "公田私田分离瓦解，承认土地私有并按亩收税", eventId: "spring-autumn-hegemons" },
      { era: "秦汉", name: "编户齐民 · 轻徭薄赋", gist: "国家直接控制小农；文景三十税一，汉武帝盐铁官营", eventId: "wenjing-seven-states" },
      { era: "北魏·唐初", name: "均田制 & 租庸调制", gist: "国家授田、农民纳粮服役，前提是朝廷手里有地可分", eventId: "nanbeichao-fusion" },
      { era: "中唐", name: "两税法（780年）", gist: "均田破产后改按资产与土地征税，是中国税制大转折", eventId: "anshi-rebellion" },
      { era: "大明", name: "一条鞭法（张居正）", gist: "把田赋、徭役、杂税合并折算白银征收，大幅减负", eventId: "wanli-15" },
      { era: "大清", name: "摊丁入亩（雍正）", gist: "彻底废除延续两千多年的人头税，清代人口突破三亿", eventId: "kangqian-shengshi" },
    ],
  },
  {
    id: "military",
    title: "兵制演进 · 军队怎么既能打仗又不造反",
    subtitle: "强干弱枝 vs 藩镇割据：古代统治者最难解的安全题",
    badge: "军权平衡",
    stages: [
      { era: "秦汉", name: "郡县普遍征兵制", gist: "农民农忙耕田、战时从军，撑起大秦与汉武帝大军", eventId: "han-wudi" },
      { era: "东汉末", name: "州牧放权与私兵化", gist: "废史立牧让将领拥有私兵，直接撕裂帝国进入三国", eventId: "yellow-turban" },
      { era: "西魏·唐初", name: "府兵制", gist: "兵农合一、将不知兵，造就贞观开元低成本强军", eventId: "houjing-fubing" },
      { era: "盛唐中后期", name: "募兵制 & 节度使", gist: "边镇职业军效忠将领不效忠朝廷，酿成安史之乱", eventId: "anshi-rebellion" },
      { era: "两宋", name: "更戌法 & 崇文抑武", gist: "兵无常帅、帅无常师，彻底杜绝兵变却导致对外积弱", eventId: "chenqiao-song" },
      { era: "明清", name: "卫所制 → 八旗 → 湘淮军", gist: "明末卫所崩坏改募兵；晚清八旗腐化后湘军淮军崛起", eventId: "taiping-jiawu" },
    ],
  },
];

const DYNASTY_TO_GRAPH: Record<string, string> = {
  "shang-zhou": "graph-shang-zhou",
  "qin-han": "graph-qin-han",
  "three-kingdoms": "graph-three-kingdoms",
  "jin-nanbei": "graph-jin-nanbei",
  "sui-tang": "graph-sui-tang",
  "song-yuan": "graph-song-yuan",
  ming: "graph-ming",
  qing: "graph-qing",
};

export function GeneralHistoryOverview({
  events,
  readIds,
  locale = "zh",
  mode: controlledMode,
  onChangeMode,
  onSelectEvent,
  onOpenGraph,
  onExploreTopic,
}: GeneralHistoryOverviewProps) {
  const t = UI_TEXT[locale];
  const [internalMode, setInternalMode] = useState<OverviewMode>("timeline");
  const mode = controlledMode ?? internalMode;
  const setMode = (next: OverviewMode) => {
    setInternalMode(next);
    onChangeMode?.(next);
  };
  const [idiomQuery, setIdiomQuery] = useState("");
  const [idiomDynasty, setIdiomDynasty] = useState<string>("ALL");

  const eventsById = useMemo(() => {
    const map = new Map<string, HistoricalEvent>();
    for (const ev of events) map.set(ev.id, ev);
    return map;
  }, [events]);

  const allIdioms = useMemo(() => {
    const list: {
      phrase: string;
      explanation: string;
      event: HistoricalEvent;
      dynastyName: string;
    }[] = [];
    const dynMap = new Map(DYNASTIES.map((d) => [d.id, d.shortName]));
    for (const ev of events) {
      for (const idiom of ev.idioms) {
        list.push({
          phrase: idiom.phrase,
          explanation: idiom.explanation,
          event: ev,
          dynastyName: dynMap.get(ev.dynastyId) || "通史",
        });
      }
    }
    return list;
  }, [events]);

  const filteredIdioms = useMemo(() => {
    const q = idiomQuery.trim().toLowerCase();
    return allIdioms.filter((item) => {
      if (idiomDynasty !== "ALL" && item.event.dynastyId !== idiomDynasty) {
        return false;
      }
      if (!q) return true;
      return (
        item.phrase.toLowerCase().includes(q) ||
        item.explanation.toLowerCase().includes(q) ||
        item.event.title.toLowerCase().includes(q)
      );
    });
  }, [allIdioms, idiomQuery, idiomDynasty]);

  const scrollToDynasty = (id: string) => {
    setMode("timeline");
    setTimeout(() => {
      const el = document.getElementById(`dynasty-vol-${id}`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 30);
  };

  return (
    <div className="space-y-8">
      {/* Editorial Hero */}
      <header className="border-b border-border-warm pb-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-medium tracking-[0.2em] text-cinnabar">
            {locale === "en"
              ? `${t.heroEyebrow} · ${events.length} CHAPTERS / ${allIdioms.length} IDIOMS`
              : `${t.heroEyebrow} · 已收录 ${events.length} 篇事件 / ${allIdioms.length} 条典故`}
          </div>
        </div>
        <h1 className="mt-2 font-serif-cn text-3xl font-bold leading-snug text-ink sm:text-4xl">
          {t.heroTitle1}
          <br className="hidden sm:inline" />
          {t.heroTitle2}
        </h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-[1.85] text-ink-secondary">
          {t.heroDesc}
        </p>

        {/* Mode Switcher */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMode("timeline")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              mode === "timeline"
                ? "bg-ink text-paper"
                : "border border-border-warm bg-card text-ink-secondary hover:border-cinnabar hover:text-ink"
            }`}
          >
            <ScrollText className="h-3.5 w-3.5" />
            <span>
              {t.modeTimeline} ({events.length})
            </span>
          </button>
          <button
            type="button"
            onClick={() => setMode("timemachine")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              mode === "timemachine"
                ? "bg-ink text-paper"
                : "border border-border-warm bg-card text-ink-secondary hover:border-cinnabar hover:text-ink"
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            <span>{t.modeTimeMachine}</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("paths")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              mode === "paths"
                ? "bg-ink text-paper"
                : "border border-border-warm bg-card text-ink-secondary hover:border-cinnabar hover:text-ink"
            }`}
          >
            <Compass className="h-3.5 w-3.5" />
            <span>{t.modePaths} (4)</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("institutions")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              mode === "institutions"
                ? "bg-ink text-paper"
                : "border border-border-warm bg-card text-ink-secondary hover:border-cinnabar hover:text-ink"
            }`}
          >
            <Landmark className="h-3.5 w-3.5" />
            <span>{t.modeInstitutions}</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("idioms")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              mode === "idioms"
                ? "bg-ink text-paper"
                : "border border-border-warm bg-card text-ink-secondary hover:border-cinnabar hover:text-ink"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>
              {t.modeIdioms} ({allIdioms.length})
            </span>
          </button>
        </div>

        {/* Quick 8-Volume Anchor Spine */}
        {mode === "timeline" && (
          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            {DYNASTIES.map((d, i) => {
              const count = events.filter((e) => e.dynastyId === d.id).length;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => scrollToDynasty(d.id)}
                  className="rounded-lg border border-border-warm bg-card px-2.5 py-1.5 text-xs text-ink-secondary transition hover:border-cinnabar hover:text-cinnabar"
                >
                  <span className="mr-1 text-[10px] text-ink-muted">
                    0{i + 1}
                  </span>
                  <span className="font-medium">{d.shortName}</span>
                  <span className="ml-1 text-[10px] opacity-65">({count})</span>
                </button>
              );
            })}
          </div>
        )}

        {/* 4 Core General History Books (All Clickable!) */}
        {mode === "timeline" && (
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {GENERAL_HISTORY_BOOKS.map((book) => (
              <button
                key={book.title}
                type="button"
                onClick={() => onExploreTopic(book.title)}
                className="group rounded-xl border border-border-warm bg-card/70 px-4 py-3 text-left transition hover:border-jade hover:bg-card"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-serif-cn text-sm font-bold text-ink group-hover:text-jade">
                    {book.title}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-ink-muted">
                    <span>{book.author}</span>
                    <ArrowRight className="h-3 w-3 transition group-hover:translate-x-0.5 group-hover:text-jade" />
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                  {book.focus}
                </p>
              </button>
            ))}
          </div>
        )}
      </header>

      {/* MODE 1: Vertical Dynasty Long Scroll */}
      {mode === "timeline" && (
        <section aria-label="八大时代演进长卷" className="relative space-y-10">
          {DYNASTIES.map((dynasty, idx) => {
            const dynastyEvents = events.filter(
              (ev) => ev.dynastyId === dynasty.id
            );
            const litCount = dynastyEvents.filter((ev) =>
              readIds.includes(ev.id)
            ).length;

            return (
              <div
                key={dynasty.id}
                id={`dynasty-vol-${dynasty.id}`}
                className="relative grid scroll-mt-20 gap-4 border-b border-border-warm/80 pb-10 last:border-b-0 sm:grid-cols-[156px_minmax(0,1fr)]"
              >
                {/* Left Era Column */}
                <div className="space-y-1">
                  <div className="text-[11px] font-semibold tracking-wider text-cinnabar">
                    第 {String(idx + 1).padStart(2, "0")} 卷
                  </div>
                  <h2 className="font-serif-cn text-xl font-bold text-ink">
                    {dynasty.name}
                  </h2>
                  <div className="text-xs tabular-nums text-ink-muted">
                    {dynasty.span}
                  </div>
                  <div className="flex flex-col items-start gap-1.5 pt-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenGraph(
                          DYNASTY_TO_GRAPH[dynasty.id] || "graph-three-kingdoms"
                        )
                      }
                      className="inline-flex items-center gap-1 text-xs text-ink-muted transition hover:text-cinnabar"
                    >
                      <Network className="h-3.5 w-3.5" />
                      <span>本朝人物关系图</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onExploreTopic(`${dynasty.shortName}历史制度与兴衰脉络`)
                      }
                      className="inline-flex items-center gap-1 text-xs text-ink-muted transition hover:text-jade"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>AI 深度纵览本卷</span>
                    </button>
                  </div>
                </div>

                {/* Right Content Column */}
                <div className="space-y-4">
                  <div>
                    <p className="font-serif-cn text-base font-semibold text-ink">
                      {dynasty.tagline}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                      {dynasty.turningPoint}
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
                      <span>
                        <strong className="font-medium text-ink-secondary">
                          制度主线：
                        </strong>
                        {dynasty.institution}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="h-3 w-3 text-jade" />
                        {dynasty.coreBook}
                      </span>
                    </div>
                  </div>

                  {/* Clickable Milestone List */}
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {dynastyEvents.map((ev) => {
                      const isRead = readIds.includes(ev.id);
                      return (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => onSelectEvent(ev)}
                          className="group flex items-start justify-between gap-3 rounded-xl border border-border-warm bg-card/80 px-3.5 py-3 text-left transition hover:border-cinnabar/70 hover:bg-card"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 text-[11px] text-ink-muted">
                              <span>{ev.year.replace("公元", "")}</span>
                              {ev.isGenerated && (
                                <span className="rounded bg-amber-soft px-1 py-0.5 text-[10px] text-amber-seal">
                                  共享扩编
                                </span>
                              )}
                              {isRead && (
                                <CheckCircle2 className="h-3 w-3 text-jade" />
                              )}
                            </div>
                            <div className="mt-0.5 font-serif-cn text-sm font-bold text-ink group-hover:text-cinnabar">
                              {ev.title}
                            </div>
                            <div className="mt-1 line-clamp-1 text-xs text-ink-muted">
                              {ev.oneLiner}
                            </div>
                          </div>
                          <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-ink-muted transition group-hover:translate-x-0.5 group-hover:text-cinnabar" />
                        </button>
                      );
                    })}
                  </div>

                  {litCount > 0 && (
                    <div className="text-[11px] text-jade">
                      本卷已点亮 {litCount} / {dynastyEvents.length} 节
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* MODE 1.2: 4000-Year Time Machine */}
      {mode === "timemachine" && (
        <HistoryTimeMachine
          events={events}
          onSelectEvent={onSelectEvent}
          onOpenGraph={onOpenGraph}
          onExploreTopic={onExploreTopic}
        />
      )}

      {/* MODE 1.5: Curated Reading Paths */}
      {mode === "paths" && (
        <section aria-label="四大主题精读打卡路线" className="space-y-6">
          <div className="rounded-xl border border-border-warm bg-card/70 px-4 py-3 text-xs leading-relaxed text-ink-secondary">
            不想东点一下西点一下？选一条主题路线按顺序读完，系统会自动记录你的点亮进度，帮你把零散故事真正串成知识网。
          </div>

          <div className="space-y-5">
            {READING_PATHS.map((path) => {
              const pathEvents = path.eventIds
                .map((id) => eventsById.get(id))
                .filter((e): e is HistoricalEvent => Boolean(e));
              const completed = pathEvents.filter((e) =>
                readIds.includes(e.id)
              ).length;
              const pct =
                pathEvents.length > 0
                  ? Math.round((completed / pathEvents.length) * 100)
                  : 0;
              const nextUnread =
                pathEvents.find((e) => !readIds.includes(e.id)) ||
                pathEvents[0];

              return (
                <div
                  key={path.id}
                  className="space-y-4 rounded-2xl border border-border-warm bg-card/70 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-[11px]">
                        <span className="rounded bg-cinnabar-soft px-2 py-0.5 font-semibold text-cinnabar">
                          {path.tag}
                        </span>
                        <span className="text-ink-muted">
                          共 {pathEvents.length} 节 · {path.estimated}
                        </span>
                      </div>
                      <h2 className="font-serif-cn text-lg font-bold text-ink">
                        {path.title}
                      </h2>
                      <p className="text-xs leading-relaxed text-ink-secondary">
                        {path.subtitle}
                      </p>
                    </div>

                    {nextUnread && (
                      <button
                        type="button"
                        onClick={() => onSelectEvent(nextUnread, path.id)}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-cinnabar px-3.5 py-2 text-xs font-semibold text-paper transition hover:opacity-90"
                      >
                        <span>
                          {completed === 0
                            ? "开始第 1 节"
                            : completed >= pathEvents.length
                              ? "重温本路线"
                              : `继续第 ${completed + 1} 节`}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] text-ink-muted">
                      <span>
                        已点亮 {completed} / {pathEvents.length} 节
                      </span>
                      <span className="tabular-nums font-medium text-jade">
                        {pct}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-subtle">
                      <div
                        className="h-full rounded-full bg-jade transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Ordered Step Chips */}
                  <div className="grid gap-2 sm:grid-cols-2">
                    {pathEvents.map((ev, i) => {
                      const done = readIds.includes(ev.id);
                      return (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => onSelectEvent(ev, path.id)}
                          className={`group flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition ${
                            done
                              ? "border-jade/35 bg-jade-soft/30 text-ink"
                              : "border-border-warm bg-paper text-ink-secondary hover:border-cinnabar/70 hover:text-ink"
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span
                              className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                                done
                                  ? "bg-jade text-paper"
                                  : "bg-subtle text-ink-muted"
                              }`}
                            >
                              {i + 1}
                            </span>
                            <span className="truncate font-medium">
                              {ev.title}
                            </span>
                          </div>
                          {done ? (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-jade" />
                          ) : (
                            <ArrowRight className="h-3 w-3 shrink-0 text-ink-muted group-hover:text-cinnabar" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* MODE 2: Four Institutional Evolution Tracks */}
      {mode === "institutions" && (
        <section aria-label="中国历代制度演进四脉" className="space-y-8">
          <div className="rounded-xl border border-border-warm bg-card/70 px-4 py-3 text-xs leading-relaxed text-ink-secondary">
            参考钱穆《中国历代政治得失》与《国史大纲》，把三千年最容易混淆的<strong>官制、选官、税制、兵制</strong>浓缩成四条因果链。点击任意朝代节点，直接跳到对应的历史现场精读。
          </div>
          {INSTITUTION_TRACKS.map((track) => (
            <div
              key={track.id}
              className="space-y-3 rounded-2xl border border-border-warm bg-card/60 p-5"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <span className="mr-2 rounded bg-cinnabar-soft px-2 py-0.5 text-[10px] font-semibold text-cinnabar">
                    {track.badge}
                  </span>
                  <h2 className="inline font-serif-cn text-lg font-bold text-ink">
                    {track.title}
                  </h2>
                </div>
                <p className="text-xs text-ink-muted">{track.subtitle}</p>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {track.stages.map((st, idx) => {
                  const targetEv = st.eventId
                    ? eventsById.get(st.eventId)
                    : undefined;
                  return (
                    <button
                      key={`${track.id}-${idx}`}
                      type="button"
                      onClick={() => {
                        if (targetEv) {
                          onSelectEvent(targetEv);
                        } else {
                          onExploreTopic(
                            st.topicFallback || `${st.era}${st.name}`
                          );
                        }
                      }}
                      className="group flex flex-col justify-between rounded-xl border border-border-warm bg-paper px-3.5 py-3 text-left transition hover:border-cinnabar/70"
                    >
                      <div>
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-cinnabar">
                            0{idx + 1} · {st.era}
                          </span>
                          <ArrowRight className="h-3 w-3 text-ink-muted transition group-hover:translate-x-0.5 group-hover:text-cinnabar" />
                        </div>
                        <div className="mt-1 font-serif-cn text-sm font-bold text-ink group-hover:text-cinnabar">
                          {st.name}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                          {st.gist}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* MODE 3: Searchable Idiom & Allusion Dictionary */}
      {mode === "idioms" && (
        <section aria-label="全站典故成语速查词典" className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
              <input
                type="text"
                value={idiomQuery}
                onChange={(e) => setIdiomQuery(e.target.value)}
                placeholder="搜成语或历史黑话（如：推恩令、背水一战、杯酒释兵权、一条鞭法…）"
                className="w-full rounded-xl border border-border-warm bg-card py-2 pl-9 pr-3 text-xs text-ink placeholder:text-ink-muted focus:border-cinnabar focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                onClick={() => setIdiomDynasty("ALL")}
                className={`rounded-lg px-2.5 py-1.5 text-xs transition ${
                  idiomDynasty === "ALL"
                    ? "bg-cinnabar text-paper font-medium"
                    : "border border-border-warm bg-card text-ink-secondary hover:text-ink"
                }`}
              >
                全部 ({allIdioms.length})
              </button>
              {DYNASTIES.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setIdiomDynasty(d.id)}
                  className={`rounded-lg px-2 py-1.5 text-xs transition ${
                    idiomDynasty === d.id
                      ? "bg-cinnabar text-paper font-medium"
                      : "border border-border-warm bg-card text-ink-secondary hover:text-ink"
                  }`}
                >
                  {d.shortName}
                </button>
              ))}
            </div>
          </div>

          {filteredIdioms.length === 0 ? (
            <div className="rounded-xl border border-border-warm bg-card p-6 text-center text-xs text-ink-muted">
              当前词典未命中「{idiomQuery}」，
              <button
                type="button"
                onClick={() => onExploreTopic(idiomQuery)}
                className="font-semibold text-cinnabar underline"
              >
                让 DeepSeek 现场拆解该典故
              </button>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {filteredIdioms.map((item, idx) => (
                <button
                  key={`${item.event.id}-${idx}`}
                  type="button"
                  onClick={() => onSelectEvent(item.event)}
                  className="group flex flex-col justify-between rounded-xl border border-border-warm bg-card/80 p-4 text-left transition hover:border-cinnabar/70 hover:bg-card"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-serif-cn text-sm font-bold text-ink group-hover:text-cinnabar">
                        「{item.phrase}」
                      </span>
                      <span className="shrink-0 rounded bg-subtle px-1.5 py-0.5 text-[10px] text-ink-muted">
                        {item.dynastyName}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                      {item.explanation}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-border-warm/70 pt-2 text-[11px] text-ink-muted">
                    <span className="truncate">出处：{item.event.title}</span>
                    <ArrowRight className="h-3 w-3 shrink-0 transition group-hover:translate-x-0.5 group-hover:text-cinnabar" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
