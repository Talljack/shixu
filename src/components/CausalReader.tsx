"use client";

import { useState, useEffect } from "react";
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  CheckCircle2,
  Circle,
  Columns3,
  Sparkles,
  Library,
  Network,
  Clock,
  Compass,
  Send,
  Loader2,
  Globe2,
  Bookmark,
  Share2,
  Repeat2,
  X,
  ListTree,
} from "lucide-react";
import type { HistoricalEvent, LayerKey } from "@/data/types";
import { CHARACTER_GRAPHS } from "@/data/graphs";
import { getWorldSync } from "@/data/world-sync";
import { getReadingPathById } from "@/data/reading-paths";
import { getEchoClustersForEvent } from "@/data/history-echoes";
import { exportEventShareCard } from "@/lib/share-card";
import { UI_TEXT, type Locale } from "@/lib/i18n";
import type { TranslatedEventContent } from "@/lib/store";
import { LinkedHistoryText, EntityLinkTarget } from "./LinkedHistoryText";
import { StrategyMap } from "./StrategyMap";

const CLIENT_TRANSLATION_CACHE = new Map<string, TranslatedEventContent>();

const ALL_GRAPH_NODE_NAMES = CHARACTER_GRAPHS.flatMap((g) =>
  g.nodes.map((n) => n.name)
);

function hasCuratedGraphPerson(rawName: string): boolean {
  const clean = rawName.split(/[/（(&＆、]/)[0].trim();
  return ALL_GRAPH_NODE_NAMES.some(
    (name) => name === clean || name.includes(clean) || clean.includes(name)
  );
}

interface CausalReaderProps {
  event: HistoricalEvent;
  locale?: Locale;
  prevChronoEvent?: HistoricalEvent;
  nextChronoEvent?: HistoricalEvent;
  eventsById: Map<string, HistoricalEvent>;
  isRead: boolean;
  isBookmarked?: boolean;
  activePathId?: string | null;
  onToggleRead: (id: string) => void;
  onToggleBookmark?: (id: string) => void;
  onSelectEvent: (event: HistoricalEvent, pathId?: string | null) => void;
  onClearPath?: () => void;
  onBackToOverview: () => void;
  onOpenMobileToc?: () => void;
  onOpenGraph: (graphId: string) => void;
  onExploreTopic: (topic: string) => void;
  onNavigateEntity: (target: EntityLinkTarget) => void;
  onOpenPersonByName: (name: string) => void;
  isGenerating?: boolean;
}

const LAYER_META: Record<
  LayerKey,
  {
    label: string;
    badge: string;
    borderClass: string;
    tagClass: string;
  }
> = {
  official: {
    label: "正史",
    badge: "史料实锤",
    borderClass: "border-l-jade",
    tagClass: "text-jade",
  },
  romance: {
    label: "演义 · 文学",
    badge: "艺术二创",
    borderClass: "border-l-cinnabar",
    tagClass: "text-cinnabar",
  },
  anecdote: {
    label: "野史 · 趣闻",
    badge: "笔记轶闻",
    borderClass: "border-l-amber-seal",
    tagClass: "text-amber-seal",
  },
};

export function CausalReader({
  event,
  locale = "zh",
  prevChronoEvent,
  nextChronoEvent,
  eventsById,
  isRead,
  isBookmarked = false,
  activePathId = null,
  onToggleRead,
  onToggleBookmark,
  onSelectEvent,
  onClearPath,
  onBackToOverview,
  onOpenMobileToc,
  onOpenGraph,
  onExploreTopic,
  onNavigateEntity,
  onOpenPersonByName,
  isGenerating = false,
}: CausalReaderProps) {
  const [activeLayer, setActiveLayer] = useState<LayerKey>("official");
  const [compareAll, setCompareAll] = useState(false);
  const [qaInput, setQaInput] = useState("");
  const [qaLoading, setQaLoading] = useState(false);
  const [qaHistory, setQaHistory] = useState<{ q: string; a: string }[]>([]);
  const [largeText, setLargeText] = useState(false);

  useEffect(() => {
    try {
      setLargeText(localStorage.getItem("shixu-font-size-v1") === "lg");
    } catch {}
  }, []);

  const toggleFontSize = () => {
    setLargeText((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("shixu-font-size-v1", next ? "lg" : "base");
      } catch {}
      return next;
    });
  };
  const [enContent, setEnContent] = useState<TranslatedEventContent | null>(
    null
  );
  const [enLoading, setEnLoading] = useState(false);

  const t = UI_TEXT[locale];

  useEffect(() => {
    setQaHistory([]);
    setQaInput("");
  }, [event.id]);

  // On-demand DeepSeek English translation with client + server shared cache
  useEffect(() => {
    if (locale !== "en") {
      setEnContent(null);
      setEnLoading(false);
      return;
    }
    const localHit = CLIENT_TRANSLATION_CACHE.get(event.id);
    if (localHit) {
      setEnContent(localHit);
      setEnLoading(false);
      return;
    }
    let cancelled = false;
    setEnContent(null);
    setEnLoading(true);
    fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventId: event.id, event }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled) return;
        if (data?.translation) {
          CLIENT_TRANSLATION_CACHE.set(event.id, data.translation);
          setEnContent(data.translation);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setEnLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [locale, event]);

  const displayEvent: HistoricalEvent =
    locale === "en" && enContent
      ? {
          ...event,
          title: enContent.title,
          eraLabel: enContent.eraLabel,
          oneLiner: enContent.oneLiner,
          location: enContent.location,
          prevReason: enContent.prevReason,
          nextImpact: enContent.nextImpact,
          plainSummary: enContent.plainSummary,
          layers: enContent.layers,
          idioms: enContent.idioms,
        }
      : event;

  const handleAskFollowup = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = qaInput.trim();
    if (!q || qaLoading) return;
    setQaLoading(true);
    try {
      const res = await fetch("/api/followup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topicTitle: event.title,
          eraLabel: event.eraLabel,
          question: q,
        }),
      });
      const data = await res.json();
      setQaHistory((prev) => [
        ...prev,
        { q, a: res.ok ? data.answer : data.error || "暂时无法回答，请稍后再试。" },
      ]);
      setQaInput("");
    } catch {
      setQaHistory((prev) => [
        ...prev,
        { q, a: "网络请求失败，请检查本地服务。" },
      ]);
    } finally {
      setQaLoading(false);
    }
  };

  const prevCausal = event.prevIds
    .map((id) => eventsById.get(id))
    .filter((e): e is HistoricalEvent => Boolean(e));
  const nextCausal = event.nextIds
    .map((id) => eventsById.get(id))
    .filter((e): e is HistoricalEvent => Boolean(e));

  return (
    <article className="space-y-8">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-warm pb-4">
        <div className="flex items-center gap-2">
          {onOpenMobileToc && (
            <button
              type="button"
              onClick={onOpenMobileToc}
              aria-label="打开全站八卷目录"
              title="打开全站目录"
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-border-warm bg-card px-2 text-xs font-medium text-ink-secondary transition hover:border-cinnabar hover:text-cinnabar lg:hidden"
            >
              <ListTree className="h-3.5 w-3.5" />
              <span>目录</span>
            </button>
          )}
          <button
            type="button"
            onClick={onBackToOverview}
            className="inline-flex items-center gap-1.5 text-xs text-ink-muted transition hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t.backToOverview}</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={toggleFontSize}
            aria-label={largeText ? "切换标准字号" : "切换大字阅读"}
            title={largeText ? "当前大字号（点击切标准）" : "切换大字号阅读"}
            className={`inline-flex h-8 items-center justify-center rounded-lg border px-2 text-xs font-semibold transition ${
              largeText
                ? "border-cinnabar/50 bg-cinnabar-soft text-cinnabar"
                : "border-border-warm bg-card text-ink-secondary hover:border-cinnabar hover:text-cinnabar"
            }`}
          >
            {largeText ? "A-" : "A+"}
          </button>
          {!event.isGenerated && (
            <button
              type="button"
              disabled={isGenerating}
              onClick={() => onExploreTopic(`${event.title}深度细节与权谋复盘`)}
              title="让 DeepSeek 为本节生成更详尽的长文与时间轴"
              className="inline-flex items-center gap-1.5 rounded-lg border border-cinnabar/40 bg-cinnabar-soft px-2.5 py-1.5 text-xs font-medium text-cinnabar transition hover:bg-cinnabar hover:text-paper disabled:cursor-wait disabled:opacity-70"
            >
              {isGenerating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">
                {isGenerating ? "DeepSeek 扩写中…" : "DeepSeek 深度扩写"}
              </span>
            </button>
          )}
          {event.graphId && (
            <button
              type="button"
              onClick={() => onOpenGraph(event.graphId!)}
              aria-label="查看本时代人物关系图"
              title="查看本时代人物关系图"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border-warm bg-card px-2.5 py-1.5 text-xs text-ink-secondary transition hover:border-cinnabar hover:text-cinnabar"
            >
              <Network className="h-3.5 w-3.5" />
              <span>人物关系图</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onToggleRead(event.id)}
            aria-label={isRead ? "取消已读标记" : "标记为已读"}
            title={isRead ? "已点亮（点击取消）" : "点亮此节"}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition ${
              isRead
                ? "border-jade/40 bg-jade-soft text-jade"
                : "border-border-warm bg-card text-ink-secondary hover:border-jade hover:text-jade"
            }`}
          >
            {isRead ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <Circle className="h-3.5 w-3.5" />
            )}
            <span>{isRead ? "已点亮" : "点亮"}</span>
          </button>
          {onToggleBookmark && (
            <button
              type="button"
              onClick={() => onToggleBookmark(event.id)}
              aria-label={isBookmarked ? "取消收藏本节" : "收藏本节"}
              title={isBookmarked ? "已收藏（点击取消）" : "收藏本节"}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition ${
                isBookmarked
                  ? "border-amber-seal/50 bg-amber-soft text-amber-seal"
                  : "border-border-warm bg-card text-ink-secondary hover:border-amber-seal hover:text-amber-seal"
              }`}
            >
              <Bookmark
                className={`h-3.5 w-3.5 ${isBookmarked ? "fill-current" : ""}`}
              />
            </button>
          )}
          <button
            type="button"
            onClick={() => exportEventShareCard(event)}
            aria-label="导出精装知识卡 PNG"
            title="导出精装知识卡 PNG（1080×1440）"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-warm bg-card text-ink-secondary transition hover:border-cinnabar hover:text-cinnabar"
          >
            <Share2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Active Reading Path Navigator */}
      {(() => {
        const activePath = getReadingPathById(activePathId);
        if (!activePath) return null;
        const idx = activePath.eventIds.indexOf(event.id);
        if (idx < 0) return null;
        const prevPathEv =
          idx > 0 ? eventsById.get(activePath.eventIds[idx - 1]) : undefined;
        const nextPathEv =
          idx < activePath.eventIds.length - 1
            ? eventsById.get(activePath.eventIds[idx + 1])
            : undefined;
        return (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cinnabar/35 bg-cinnabar-soft/50 px-4 py-3 text-xs">
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 shrink-0 text-cinnabar" />
              <div>
                <span className="font-semibold text-ink">{activePath.title}</span>
                <span className="ml-2 tabular-nums text-cinnabar">
                  第 {idx + 1} / {activePath.eventIds.length} 节
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {prevPathEv && (
                <button
                  type="button"
                  onClick={() => onSelectEvent(prevPathEv, activePath.id)}
                  className="shrink-0 whitespace-nowrap rounded-lg border border-border-warm bg-card px-2.5 py-1 text-xs text-ink-secondary transition hover:border-cinnabar hover:text-cinnabar"
                >
                  ← 上一节
                </button>
              )}
              {nextPathEv ? (
                <button
                  type="button"
                  onClick={() => onSelectEvent(nextPathEv, activePath.id)}
                  className="inline-flex items-center gap-1 rounded-lg bg-cinnabar px-2.5 py-1 text-xs font-semibold text-paper transition hover:opacity-90"
                >
                  <span>路线下一节：{nextPathEv.title.slice(0, 10)}…</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              ) : (
                <span className="rounded-lg bg-jade-soft px-2.5 py-1 font-semibold text-jade">
                  ✓ 本路线已通关
                </span>
              )}
              {onClearPath && (
                <button
                  type="button"
                  onClick={onClearPath}
                  aria-label="退出精读路线"
                  title="退出精读路线"
                  className="rounded p-1 text-ink-muted hover:bg-subtle hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        );
      })()}

      {/* On-demand English Translation Status Pill */}
      {locale === "en" && enLoading && (
        <div className="flex items-center gap-2 rounded-xl border border-cinnabar/35 bg-cinnabar-soft/50 px-3.5 py-2.5 text-xs text-ink">
          <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-cinnabar" />
          <span>{t.translatingNotice}</span>
        </div>
      )}

      {/* Title & Metadata */}
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
          <span className="font-semibold text-cinnabar">{displayEvent.year}</span>
          <span>·</span>
          <span>{displayEvent.eraLabel}</span>
          <span>·</span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            {displayEvent.location}
          </span>
          {locale === "en" && enContent && (
            <span className="rounded bg-jade-soft px-1.5 py-0.5 text-[10px] font-medium text-jade">
              {t.translatedBadge}
            </span>
          )}
          {event.isGenerated && (
            <span className="inline-flex items-center gap-1 text-amber-seal">
              <Sparkles className="h-3 w-3" />
              即时伴读生成
            </span>
          )}
        </div>

        <h1 className="font-serif-cn text-3xl font-bold leading-snug text-ink sm:text-4xl">
          {displayEvent.title}
        </h1>
        {locale === "en" && enContent && (
          <div className="text-xs text-ink-muted">Original: {event.title}</div>
        )}

        <p className="border-l-2 border-cinnabar pl-4 font-serif-cn text-base leading-relaxed text-ink-secondary">
          {displayEvent.oneLiner}
        </p>
      </header>

      {/* Compact Causal Context Strip (承上 · 启下) */}
      <section className="grid gap-4 rounded-xl border border-border-warm bg-card/70 p-4 sm:grid-cols-2 sm:p-5">
        <div className="space-y-2">
          <div className="text-[11px] font-semibold tracking-wider text-ink-muted">
            {t.causeLabel}
          </div>
          <p className="text-xs leading-relaxed text-ink-secondary">
            <LinkedHistoryText
              text={displayEvent.prevReason}
              excludeId={event.id}
              excludeName={event.title}
              onNavigateEntity={onNavigateEntity}
            />
          </p>
          {prevCausal.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {prevCausal.map((pe) => (
                <button
                  key={pe.id}
                  type="button"
                  onClick={() => onSelectEvent(pe)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-cinnabar hover:underline"
                >
                  <span>← {pe.title}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-2 border-t border-border-warm pt-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
          <div className="text-[11px] font-semibold tracking-wider text-ink-muted">
            {t.impactLabel}
          </div>
          <p className="text-xs leading-relaxed text-ink-secondary">
            <LinkedHistoryText
              text={displayEvent.nextImpact}
              excludeId={event.id}
              excludeName={event.title}
              onNavigateEntity={onNavigateEntity}
            />
          </p>
          {nextCausal.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {nextCausal.map((ne) => (
                <button
                  key={ne.id}
                  type="button"
                  onClick={() => onSelectEvent(ne)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-cinnabar hover:underline"
                >
                  <span>继续：{ne.title} →</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Parallel World History Anchor (同期世界坐标) */}
      {(() => {
        const ws = getWorldSync(event.id, event.dynastyId);
        if (!ws) return null;
        return (
          <section className="rounded-xl border border-jade/30 bg-jade-soft/50 px-4 py-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-jade">
                <Globe2 className="h-3.5 w-3.5" />
                <span>同期世界在发生什么 · {ws.region}</span>
              </span>
              <span className="tabular-nums text-ink-muted">{ws.worldYear}</span>
            </div>
            <div className="mt-1.5 font-serif-cn text-sm font-bold text-ink">
              {ws.headline}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
              {ws.compare}
            </p>
          </section>
        );
      })()}

      {/* Strategic Route Diagram */}
      <StrategyMap eventId={event.id} dynastyId={event.dynastyId} />

      {/* Main Book-Style Prose */}
      <section
        className={`space-y-4 text-ink/90 ${
          largeText ? "text-[18.5px] leading-[2.05]" : "text-[16px] leading-[1.95]"
        }`}
      >
        {displayEvent.plainSummary.map((para, idx) => (
          <p key={idx}>
            <LinkedHistoryText
              text={para}
              excludeId={event.id}
              excludeName={event.title}
              onNavigateEntity={onNavigateEntity}
            />
          </p>
        ))}
      </section>

      {/* Chronological Turning Points Timeline */}
      {event.timeline && event.timeline.length > 0 && (
        <section className="space-y-3 border-t border-border-warm pt-6">
          <h2 className="flex items-center gap-1.5 font-serif-cn text-base font-bold text-ink">
            <Clock className="h-4 w-4 text-cinnabar" />
            <span>关键转折时间轴</span>
          </h2>
          <ol className="relative space-y-4 border-l border-border-warm pl-5">
            {event.timeline.map((beat, idx) => (
              <li key={idx} className="relative">
                <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-cinnabar bg-paper" />
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="text-xs font-semibold tabular-nums text-cinnabar">
                    {beat.year}
                  </span>
                  <span className="font-serif-cn text-sm font-bold text-ink">
                    {beat.title}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                  <LinkedHistoryText
                    text={beat.detail}
                    excludeId={event.id}
                    excludeName={event.title}
                    onNavigateEntity={onNavigateEntity}
                  />
                </p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Key Figures (Clickable to Jump to Person Profile & Graph) */}
      {event.keyFigures.length > 0 && (
        <section className="space-y-3 border-t border-border-warm pt-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif-cn text-base font-bold text-ink">
              本节核心人物
            </h2>
            <span className="text-[11px] text-ink-muted">
              点击任意人物直达列传与关系网
            </span>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {event.keyFigures.map((fig) => {
              const inGraph = hasCuratedGraphPerson(fig.name);
              return (
                <button
                  key={fig.name}
                  type="button"
                  onClick={() => onOpenPersonByName(fig.name)}
                  className="group flex items-start justify-between gap-3 rounded-xl border border-border-warm bg-card/70 px-3.5 py-2.5 text-left transition hover:border-cinnabar hover:bg-card"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-semibold text-sm text-ink group-hover:text-cinnabar">
                        {fig.name}
                      </span>
                      {fig.faction && (
                        <span className="text-[11px] text-ink-muted">
                          {fig.faction}
                        </span>
                      )}
                      {inGraph ? (
                        <span className="rounded bg-jade-soft px-1.5 py-0.5 text-[10px] font-medium text-jade">
                          图谱
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-0.5 rounded bg-subtle px-1.5 py-0.5 text-[10px] font-medium text-ink-muted">
                          <Sparkles className="h-2.5 w-2.5 text-cinnabar" />
                          AI 列传
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 text-xs text-ink-secondary">
                      {fig.role}
                    </div>
                  </div>
                  <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-ink-muted transition group-hover:translate-x-0.5 group-hover:text-cinnabar" />
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Three-Layer Comparison: 正史 / 演义 / 野史 */}
      <section className="space-y-4 border-t border-border-warm pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-5 border-b border-transparent">
            {(["official", "romance", "anecdote"] as LayerKey[]).map((key) => {
              const meta = LAYER_META[key];
              const active = !compareAll && activeLayer === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setCompareAll(false);
                    setActiveLayer(key);
                  }}
                  className={`relative pb-1.5 text-sm transition ${
                    active
                      ? "font-semibold text-ink"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {locale === "en"
                    ? key === "official"
                      ? t.officialTab
                      : key === "romance"
                        ? t.romanceTab
                        : t.anecdoteTab
                    : meta.label}
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-cinnabar" />
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setCompareAll((v) => !v)}
            aria-label={compareAll ? "切回单栏阅读" : "三栏并排对照"}
            title={compareAll ? "切回单栏阅读" : "三栏并排对照"}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs transition ${
              compareAll
                ? "border-cinnabar bg-cinnabar-soft text-cinnabar"
                : "border-border-warm bg-card text-ink-muted hover:text-ink"
            }`}
          >
            <Columns3 className="h-3.5 w-3.5" />
            <span>{compareAll ? "单栏" : "三栏对照"}</span>
          </button>
        </div>

        {compareAll ? (
          <div className="grid gap-4 md:grid-cols-3">
            {(["official", "romance", "anecdote"] as LayerKey[]).map((key) => {
              const meta = LAYER_META[key];
              const layer = displayEvent.layers[key];
              return (
                <div
                  key={key}
                  className={`flex flex-col justify-between rounded-r-xl border border-border-warm border-l-2 bg-card/80 p-4 ${meta.borderClass}`}
                >
                  <div>
                    <div className={`text-[11px] font-semibold ${meta.tagClass}`}>
                      {locale === "en"
                    ? key === "official"
                      ? t.officialTab
                      : key === "romance"
                        ? t.romanceTab
                        : t.anecdoteTab
                    : meta.label} · {meta.badge}
                    </div>
                    <h3 className="mt-2 font-serif-cn text-sm font-bold text-ink">
                      {layer.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                      <LinkedHistoryText
                        text={layer.content}
                        excludeId={event.id}
                        excludeName={event.title}
                        onNavigateEntity={onNavigateEntity}
                      />
                    </p>
                  </div>
                  <div className="mt-3 pt-2 text-[11px] text-ink-muted">
                    出处：{layer.source}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          (() => {
            const meta = LAYER_META[activeLayer];
            const layer = displayEvent.layers[activeLayer];
            return (
              <div
                className={`rounded-r-xl border border-border-warm border-l-2 bg-card/80 p-5 ${meta.borderClass}`}
              >
                <div className={`text-xs font-semibold ${meta.tagClass}`}>
                  {locale === "en"
                    ? activeLayer === "official"
                      ? t.officialTab
                      : activeLayer === "romance"
                        ? t.romanceTab
                        : t.anecdoteTab
                    : meta.label}{" "}
                  · {meta.badge}
                </div>
                <h3 className="mt-2 font-serif-cn text-lg font-bold text-ink">
                  {layer.title}
                </h3>
                <p className="mt-2 text-[15px] leading-[1.85] text-ink-secondary">
                  <LinkedHistoryText
                    text={layer.content}
                    excludeId={event.id}
                    excludeName={event.title}
                    onNavigateEntity={onNavigateEntity}
                  />
                </p>
                <div className="mt-3 text-xs text-ink-muted">
                  史料 / 文献出处：{layer.source}
                </div>
              </div>
            );
          })()
        )}
      </section>

      {/* Appendix: Idioms & History Books */}
      <section className="grid gap-6 border-t border-border-warm pt-6 sm:grid-cols-2">
        {event.idioms.length > 0 && (
          <div className="space-y-3">
            <h2 className="font-serif-cn text-base font-bold text-ink">
              关联典故与成语
            </h2>
            <div className="space-y-2">
              {event.idioms.map((idiom) => (
                <button
                  key={idiom.phrase}
                  type="button"
                  onClick={() => onExploreTopic(idiom.phrase)}
                  className="group block w-full rounded-xl border border-border-warm bg-card/60 px-3.5 py-2.5 text-left transition hover:border-cinnabar hover:bg-card"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-serif-cn text-sm font-bold text-cinnabar">
                      「{idiom.phrase}」
                    </span>
                    <ArrowRight className="h-3 w-3 shrink-0 text-ink-muted transition group-hover:translate-x-0.5 group-hover:text-cinnabar" />
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">
                    {idiom.explanation}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {event.books && event.books.length > 0 && (
          <div className="space-y-3">
            <h2 className="flex items-center gap-1.5 font-serif-cn text-base font-bold text-ink">
              <Library className="h-4 w-4 text-jade" />
              <span>延伸历史书单（点击看导读）</span>
            </h2>
            <div className="space-y-2">
              {event.books.map((book) => (
                <button
                  key={book.title}
                  type="button"
                  onClick={() => onExploreTopic(book.title)}
                  className="group block w-full rounded-xl border border-border-warm bg-card/70 px-3.5 py-2.5 text-left transition hover:border-jade hover:bg-card"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-serif-cn text-sm font-bold text-ink group-hover:text-jade">
                      {book.title}
                    </span>
                    <span className="text-[11px] text-ink-muted">
                      {book.author} · {book.kind}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                    {book.note}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Rabbit-Hole Related Topics (顺藤摸瓜继续深挖) */}
      {event.relatedTopics && event.relatedTopics.length > 0 && (
        <section className="space-y-3 border-t border-border-warm pt-6">
          <h2 className="flex items-center gap-1.5 font-serif-cn text-base font-bold text-ink">
            <Compass className="h-4 w-4 text-cinnabar" />
            <span>顺藤摸瓜 · 点击继续深挖</span>
          </h2>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {event.relatedTopics.map((topic) => (
              <button
                key={topic.label}
                type="button"
                onClick={() => onExploreTopic(topic.label)}
                className="group flex items-start justify-between gap-3 rounded-xl border border-border-warm bg-card/80 px-3.5 py-3 text-left transition hover:border-cinnabar hover:bg-card"
              >
                <div className="min-w-0">
                  <div className="font-serif-cn text-sm font-bold text-ink group-hover:text-cinnabar">
                    {topic.label}
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                    {topic.reason}
                  </p>
                </div>
                <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-ink-muted transition group-hover:translate-x-0.5 group-hover:text-cinnabar" />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Interactive Follow-up Q&A with DeepSeek */}
      <section className="space-y-3 rounded-2xl border border-border-warm bg-card/70 p-4 sm:p-5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-ink">
          <Sparkles className="h-3.5 w-3.5 text-cinnabar" />
          <span>读到这里有疑问？直接追问 DeepSeek 伴读</span>
        </div>

        {qaHistory.length > 0 && (
          <div className="space-y-3 pt-1">
            {qaHistory.map((item, idx) => (
              <div
                key={idx}
                className="space-y-1.5 rounded-xl border border-border-warm bg-paper p-3.5"
              >
                <div className="text-xs font-semibold text-cinnabar">
                  问：{item.q}
                </div>
                <div className="whitespace-pre-line text-sm leading-[1.85] text-ink/90">
                  {item.a}
                </div>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleAskFollowup} className="flex items-center gap-2">
          <input
            type="text"
            value={qaInput}
            onChange={(e) => setQaInput(e.target.value)}
            placeholder={`例如：关于「${event.title.split("：")[0]}」，正史里还有哪些没写出来的细节或争议？`}
            className="flex-1 rounded-xl border border-border-warm bg-paper px-3.5 py-2 text-xs text-ink placeholder:text-ink-muted focus:border-cinnabar focus:outline-none"
          />
          <button
            type="submit"
            disabled={!qaInput.trim() || qaLoading}
            aria-label="发送追问"
            className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-cinnabar px-3 text-xs font-medium text-paper transition hover:opacity-90 disabled:opacity-40"
          >
            {qaLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            <span>追问</span>
          </button>
        </form>
      </section>

      {/* Cross-Dynasty Historical Echoes (跨朝代历史回响) */}
      {(() => {
        const echoes = getEchoClustersForEvent(event.id);
        if (echoes.length === 0) return null;
        return (
          <section className="space-y-3 border-t border-border-warm pt-6">
            <h2 className="flex items-center gap-1.5 font-serif-cn text-base font-bold text-ink">
              <Repeat2 className="h-4 w-4 text-cinnabar" />
              <span>跨朝代历史回响 · 千年相似剧本</span>
            </h2>
            <div className="space-y-3">
              {echoes.map((cluster) => {
                const peers = cluster.eventIds
                  .filter((id) => id !== event.id)
                  .map((id) => eventsById.get(id))
                  .filter((e): e is HistoricalEvent => Boolean(e));
                if (peers.length === 0) return null;
                return (
                  <div
                    key={cluster.id}
                    className="rounded-xl border border-border-warm bg-card/70 p-4"
                  >
                    <div className="text-xs font-semibold text-cinnabar">
                      共性规律：{cluster.theme}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                      {cluster.insight}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {peers.map((peer) => (
                        <button
                          key={peer.id}
                          type="button"
                          onClick={() => onSelectEvent(peer)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-border-warm bg-paper px-2.5 py-1.5 text-xs text-ink transition hover:border-cinnabar hover:text-cinnabar"
                        >
                          <span className="tabular-nums text-[10px] text-ink-muted">
                            {peer.year.replace("公元", "")}
                          </span>
                          <span className="font-medium">{peer.title}</span>
                          <ArrowRight className="h-3 w-3 text-ink-muted" />
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })()}

      {/* Book-Style Previous / Next Chapter Navigation (Path-Aware!) */}
      {(() => {
        const activePath = getReadingPathById(activePathId);
        const pathIdx = activePath ? activePath.eventIds.indexOf(event.id) : -1;
        const inPath = Boolean(activePath && pathIdx >= 0);
        const prevTarget = inPath
          ? pathIdx > 0
            ? eventsById.get(activePath!.eventIds[pathIdx - 1])
            : undefined
          : prevChronoEvent;
        const nextTarget = inPath
          ? pathIdx < activePath!.eventIds.length - 1
            ? eventsById.get(activePath!.eventIds[pathIdx + 1])
            : undefined
          : nextChronoEvent;

        return (
          <nav
            aria-label="上下节导航"
            className="flex flex-wrap items-center justify-between gap-4 border-t border-border-warm pt-6"
          >
            {prevTarget ? (
              <button
                type="button"
                onClick={() =>
                  onSelectEvent(prevTarget, inPath ? activePath!.id : null)
                }
                className="group flex items-center gap-2 text-left"
              >
                <ArrowLeft className="h-4 w-4 text-ink-muted transition group-hover:-translate-x-0.5 group-hover:text-cinnabar" />
                <div>
                  <div className="text-[11px] text-ink-muted">
                    {inPath ? `路线上一节 (${pathIdx}/${activePath!.eventIds.length})` : "上一节"}
                  </div>
                  <div className="font-serif-cn text-sm font-bold text-ink group-hover:text-cinnabar">
                    {prevTarget.title}
                  </div>
                </div>
              </button>
            ) : (
              <div />
            )}

            {nextTarget ? (
              <button
                type="button"
                onClick={() =>
                  onSelectEvent(nextTarget, inPath ? activePath!.id : null)
                }
                className="group flex items-center gap-2 text-right"
              >
                <div>
                  <div className="text-[11px] text-cinnabar">
                    {inPath
                      ? `路线下一节 (${pathIdx + 2}/${activePath!.eventIds.length})`
                      : "下一节"}
                  </div>
                  <div className="font-serif-cn text-sm font-bold text-ink group-hover:text-cinnabar">
                    {nextTarget.title}
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-ink-muted transition group-hover:translate-x-0.5 group-hover:text-cinnabar" />
              </button>
            ) : inPath ? (
              <button
                type="button"
                onClick={onBackToOverview}
                className="inline-flex items-center gap-1.5 rounded-xl bg-jade px-3.5 py-2 text-xs font-semibold text-paper transition hover:opacity-90"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>本路线已全部读完 · 返回精读路线</span>
              </button>
            ) : null}
          </nav>
        );
      })()}
    </article>
  );
}
