"use client";

import { useState } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  Users,
  BookMarked,
  ChevronRight,
  Lock,
  CheckCircle2,
  Sparkles,
  Loader2,
  Network,
  ArrowRight,
} from "lucide-react";
import type { CompanionPack, HistoricalEvent } from "@/data/types";

interface CompanionBriefingProps {
  packs: CompanionPack[];
  activePack: CompanionPack;
  eventsById: Map<string, HistoricalEvent>;
  activeEventId: string;
  readIds: string[];
  onSelectPack: (pack: CompanionPack) => void;
  onSelectEvent: (event: HistoricalEvent) => void;
  onOpenGraph: (graphId: string) => void;
  onOpenPersonByName: (name: string) => void;
  onGeneratePack: (workTitle: string) => Promise<void>;
  isGeneratingPack: boolean;
}

export function CompanionBriefing({
  packs,
  activePack,
  eventsById,
  activeEventId,
  readIds,
  onSelectPack,
  onSelectEvent,
  onOpenGraph,
  onOpenPersonByName,
  onGeneratePack,
  isGeneratingPack,
}: CompanionBriefingProps) {
  const [antiSpoiler, setAntiSpoiler] = useState(true);
  const [newWorkTitle, setNewWorkTitle] = useState("");
  const [eraFilter, setEraFilter] = useState<"ALL" | "EARLY" | "MIDDLE" | "LATE">("ALL");

  const filteredPacks = packs.filter((p) => {
    if (eraFilter === "ALL") return true;
    const g = p.graphId || "";
    if (eraFilter === "EARLY") {
      return (
        g.includes("shang-zhou") ||
        g.includes("qin-han") ||
        g.includes("three-kingdoms")
      );
    }
    if (eraFilter === "MIDDLE") {
      return (
        g.includes("jin-nanbei") ||
        g.includes("sui-tang") ||
        g.includes("song-yuan")
      );
    }
    return g.includes("ming") || g.includes("qing");
  });

  const prequelEvents = activePack.prequelIds
    .map((id) => eventsById.get(id))
    .filter((e): e is HistoricalEvent => Boolean(e));
  const storyEvent = eventsById.get(activePack.storyEventId);
  const spoilerEvents = activePack.spoilerIds
    .map((id) => eventsById.get(id))
    .filter((e): e is HistoricalEvent => Boolean(e));

  return (
    <div className="grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
      {/* Left Curated Shelf + Custom Pack Creator */}
      <aside className="min-w-0 space-y-5 lg:sticky lg:top-20 lg:self-start">
        <div className="space-y-2">
          <div className="text-xs font-medium tracking-[0.16em] text-cinnabar">
            剧书伴读书架 · {packs.length} 部
          </div>
          <p className="text-xs leading-relaxed text-ink-muted">
            开看历史剧或历史小说前，3 分钟补齐前置时代坐标、人物关系与必懂名词。
          </p>
        </div>

        {/* Custom Pack Form */}
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const t = newWorkTitle.trim();
            if (!t || isGeneratingPack) return;
            await onGeneratePack(t);
            setNewWorkTitle("");
          }}
          className="space-y-2 rounded-xl border border-border-warm bg-card p-3"
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold text-ink">
            <Sparkles className="h-3.5 w-3.5 text-cinnabar" />
            <span>定制任意新剧 / 新书</span>
          </div>
          <input
            type="text"
            value={newWorkTitle}
            onChange={(e) => setNewWorkTitle(e.target.value)}
            placeholder="输入剧名或书名，如：风起陇西"
            className="w-full rounded-lg border border-border-warm bg-paper px-2.5 py-1.5 text-xs text-ink placeholder:text-ink-muted focus:border-cinnabar focus:outline-none"
          />
          <button
            type="submit"
            disabled={!newWorkTitle.trim() || isGeneratingPack}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-cinnabar py-1.5 text-xs font-medium text-paper transition hover:opacity-90 disabled:opacity-40"
          >
            {isGeneratingPack ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>DeepSeek 正在定制…</span>
              </>
            ) : (
              <span>生成防剧透伴读包</span>
            )}
          </button>
        </form>

        {/* Era Filter Pills */}
        <div className="flex flex-wrap items-center gap-1">
          {(
            [
              { id: "ALL", label: "全部" },
              { id: "EARLY", label: "先秦汉三国" },
              { id: "MIDDLE", label: "晋唐宋元" },
              { id: "LATE", label: "明清近代" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setEraFilter(tab.id)}
              className={`rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                eraFilter === tab.id
                  ? "bg-ink text-paper"
                  : "border border-border-warm bg-card text-ink-secondary hover:text-ink"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Shelf List (Horizontal swipeable strip on mobile, vertical sidebar on desktop) */}
        <nav
          aria-label="伴读包列表"
          className="flex flex-nowrap gap-2 overflow-x-auto pb-1 lg:block lg:max-h-[55vh] lg:space-y-1.5 lg:overflow-y-auto lg:pb-0 lg:pr-0.5"
        >
          {filteredPacks.map((pack) => {
            const selected = pack.id === activePack.id;
            return (
              <button
                key={pack.id}
                type="button"
                onClick={() => onSelectPack(pack)}
                className={`w-[210px] shrink-0 rounded-xl border px-3.5 py-2.5 text-left transition lg:w-full ${
                  selected
                    ? "border-cinnabar bg-cinnabar-soft/70 text-ink"
                    : "border-transparent bg-card/60 text-ink-secondary hover:border-border-warm hover:bg-card hover:text-ink"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-serif-cn text-sm font-bold ${
                      selected ? "text-cinnabar" : "text-ink"
                    }`}
                  >
                    {pack.workTitle}
                  </span>
                  <span className="shrink-0 text-[10px] text-ink-muted">
                    {pack.mediaType.split("/")[0].trim()}
                  </span>
                </div>
                <div className="mt-0.5 line-clamp-1 text-[11px] text-ink-muted">
                  {pack.eraCoordinate}
                </div>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Right Open 3-Minute Briefing Stage */}
      <section className="space-y-8 rounded-2xl border border-border-warm bg-card p-6 sm:p-8">
        {/* Hero Header */}
        <header className="space-y-4 border-b border-border-warm pb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="rounded-md bg-subtle px-2.5 py-1 text-xs text-ink-secondary">
              {activePack.eraCoordinate}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenGraph(activePack.graphId)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border-warm bg-paper px-3 py-1.5 text-xs font-medium text-ink-secondary transition hover:border-cinnabar hover:text-cinnabar"
              >
                <Network className="h-3.5 w-3.5" />
                <span>本剧人物关系图</span>
              </button>

              <button
                type="button"
                onClick={() => setAntiSpoiler((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                  antiSpoiler
                    ? "border-jade/40 bg-jade-soft text-jade"
                    : "border-amber-seal/40 bg-amber-soft text-amber-seal"
                }`}
              >
                {antiSpoiler ? (
                  <>
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>防剧透开启</span>
                  </>
                ) : (
                  <>
                    <ShieldAlert className="h-3.5 w-3.5" />
                    <span>已解锁真实结局</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div>
            <h1 className="font-serif-cn text-3xl font-bold text-ink sm:text-4xl">
              {activePack.workTitle}
            </h1>
            <p className="mt-1 text-xs text-ink-muted">{activePack.subtitle}</p>
          </div>

          <p className="border-l-2 border-cinnabar pl-4 font-serif-cn text-base leading-relaxed text-ink-secondary">
            {activePack.hookQuestion}
          </p>
        </header>

        {/* Step 1: Prequel Causal Chain */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-cn text-base font-bold text-ink">
              第一步 · 看前必懂的前置因果链
            </h2>
            <span className="text-xs text-ink-muted">点击任意卡片直接精读</span>
          </div>

          <div className="flex items-stretch gap-2 overflow-x-auto pb-2">
            {prequelEvents.map((ev, index) => {
              const isRead = readIds.includes(ev.id);
              return (
                <div key={ev.id} className="flex shrink-0 items-center">
                  <button
                    type="button"
                    onClick={() => onSelectEvent(ev)}
                    className={`flex h-full w-44 flex-col justify-between rounded-xl border p-3.5 text-left transition ${
                      ev.id === activeEventId
                        ? "border-cinnabar bg-cinnabar-soft/60"
                        : "border-border-warm bg-paper hover:border-cinnabar/70"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] text-ink-muted">
                      <span>前置 {index + 1}</span>
                      {isRead && <CheckCircle2 className="h-3.5 w-3.5 text-jade" />}
                    </div>
                    <div className="mt-2 font-serif-cn text-sm font-bold leading-snug text-ink">
                      {ev.title}
                    </div>
                    <div className="mt-1 text-[11px] text-ink-muted">
                      {ev.year.replace("公元 ", "")}
                    </div>
                  </button>
                  <ChevronRight className="mx-0.5 h-4 w-4 shrink-0 text-ink-muted" />
                </div>
              );
            })}

            {storyEvent && (
              <div className="flex shrink-0 items-center">
                <button
                  type="button"
                  onClick={() => onSelectEvent(storyEvent)}
                  className="flex h-full w-48 flex-col justify-between rounded-xl border-2 border-cinnabar bg-cinnabar p-3.5 text-left text-paper shadow-xs transition hover:opacity-95"
                >
                  <div className="text-[11px] font-semibold text-paper/85">
                    ★ 故事核心坐标
                  </div>
                  <div className="mt-2 font-serif-cn text-sm font-bold leading-snug">
                    {storyEvent.title}
                  </div>
                  <div className="mt-1 text-[11px] text-paper/80">
                    {storyEvent.year.replace("公元 ", "")}
                  </div>
                </button>
                {spoilerEvents.length > 0 && (
                  <ChevronRight className="mx-0.5 h-4 w-4 shrink-0 text-ink-muted" />
                )}
              </div>
            )}

            {spoilerEvents.map((ev) =>
              antiSpoiler ? (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => setAntiSpoiler(false)}
                  className="flex h-full w-40 shrink-0 flex-col justify-between rounded-xl border border-dashed border-border-warm bg-subtle/50 p-3.5 text-left text-ink-muted transition hover:border-amber-seal hover:text-amber-seal"
                >
                  <div className="flex items-center gap-1 text-[11px]">
                    <Lock className="h-3 w-3" />
                    <span>真实历史后续</span>
                  </div>
                  <div className="mt-2 text-xs leading-relaxed">
                    防剧透折叠中 · 点击解锁
                  </div>
                </button>
              ) : (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => onSelectEvent(ev)}
                  className="flex h-full w-44 shrink-0 flex-col justify-between rounded-xl border border-amber-seal/50 bg-amber-soft/50 p-3.5 text-left transition hover:border-amber-seal"
                >
                  <div className="text-[11px] font-medium text-amber-seal">
                    真实后续
                  </div>
                  <div className="mt-2 font-serif-cn text-sm font-bold leading-snug text-ink">
                    {ev.title}
                  </div>
                  <div className="mt-1 text-[11px] text-ink-muted">
                    {ev.year.replace("公元 ", "")}
                  </div>
                </button>
              )
            )}
          </div>
        </div>

        {/* Step 2: Open Character Cards (Clickable to Graph) */}
        <div className="space-y-3 border-t border-border-warm pt-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 font-serif-cn text-base font-bold text-ink">
              <Users className="h-4 w-4 text-cinnabar" />
              <span>第二步 · 核心人物防脸盲</span>
            </h2>
            <span className="text-xs text-ink-muted">点击人物直达关系图与列传</span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {activePack.characters.map((ch) => (
              <button
                key={ch.name}
                type="button"
                onClick={() => onOpenPersonByName(ch.name)}
                className="group flex flex-col justify-between rounded-xl border border-border-warm bg-paper p-4 text-left transition hover:border-cinnabar"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-serif-cn text-base font-bold text-ink group-hover:text-cinnabar">
                      {ch.name}
                    </span>
                    <span className="rounded bg-cinnabar-soft px-2 py-0.5 text-[10px] font-medium text-cinnabar">
                      {ch.tag}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-medium text-ink-secondary">
                    {ch.identity}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                    {ch.relation}
                  </p>
                </div>
                <div className="mt-2.5 flex items-center gap-1 text-[11px] font-medium text-ink-muted group-hover:text-cinnabar">
                  <span>查看人物列传与关系</span>
                  <ArrowRight className="h-3 w-3" />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Step 3: Open Glossary Terms */}
        <div className="space-y-3 border-t border-border-warm pt-6">
          <h2 className="flex items-center gap-1.5 font-serif-cn text-base font-bold text-ink">
            <BookMarked className="h-4 w-4 text-jade" />
            <span>第三步 · 开看前必懂名词</span>
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {activePack.glossary.map((g) => (
              <div
                key={g.term}
                className="rounded-xl border border-border-warm bg-paper p-4"
              >
                <div className="font-serif-cn text-sm font-bold text-cinnabar">
                  {g.term}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                  {g.plain}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Step 4: Bridge from Drama/Book Viewer to Long-Term Chronicle Reader */}
        {(() => {
          const bridgeEvents = antiSpoiler
            ? prequelEvents
            : [...prequelEvents, ...spoilerEvents];
          if (bridgeEvents.length === 0) return null;
          return (
            <div className="space-y-3 border-t border-border-warm pt-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-serif-cn text-base font-bold text-ink">
                    第四步 · 从剧入史：正史 vs 演义三层深读
                  </h2>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    看完剧意犹未尽？顺着真实因果点进通史长卷，看正史、演义与野史的真实反差
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenGraph(activePack.graphId)}
                  className="inline-flex items-center gap-1 rounded-lg border border-border-warm bg-paper px-3 py-1.5 text-xs font-medium text-ink-secondary transition hover:border-cinnabar hover:text-cinnabar"
                >
                  <Network className="h-3.5 w-3.5" />
                  <span>追踪人物关系链</span>
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {bridgeEvents.slice(0, 4).map((ev) => (
                  <button
                    key={`bridge-${ev.id}`}
                    type="button"
                    onClick={() => onSelectEvent(ev)}
                    className="group flex flex-col justify-between rounded-xl border border-border-warm bg-paper p-4 text-left transition hover:border-cinnabar"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-serif-cn text-sm font-bold text-ink group-hover:text-cinnabar">
                          {ev.title}
                        </span>
                        <span className="shrink-0 text-[10px] text-ink-muted">
                          {ev.year.replace("公元 ", "")}
                        </span>
                      </div>
                      <div className="space-y-1 text-[11px] leading-relaxed">
                        <div className="line-clamp-1 text-jade">
                          <span className="font-semibold">正史：</span>
                          {ev.layers.official.title}
                        </div>
                        <div className="line-clamp-1 text-amber-seal">
                          <span className="font-semibold">演义/影视：</span>
                          {ev.layers.romance.title}
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center gap-1 text-[11px] font-medium text-cinnabar">
                      <span>进入因果长卷与三层对照</span>
                      <ArrowRight className="h-3 w-3 transition group-hover:translate-x-0.5" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          );
        })()}
      </section>
    </div>
  );
}
