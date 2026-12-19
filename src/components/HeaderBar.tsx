"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import {
  Search,
  Sparkles,
  Sun,
  Moon,
  X,
  ArrowRight,
  Loader2,
  GraduationCap,
  Users,
  Clapperboard,
  ScrollText,
  Dices,
} from "lucide-react";
import { CHARACTER_GRAPHS } from "@/data/graphs";
import type { CompanionPack, GraphPerson, HistoricalEvent } from "@/data/types";
import { UI_TEXT, type Locale } from "@/lib/i18n";

export interface ExtraPersonSearchItem {
  graphId: string;
  person: GraphPerson;
}

export type TopTab = "history" | "graph" | "companion";

interface HeaderBarProps {
  activeTab: TopTab;
  onChangeTab: (tab: TopTab) => void;
  allEvents: HistoricalEvent[];
  allPacks: CompanionPack[];
  extraPersons?: ExtraPersonSearchItem[];
  readCount: number;
  totalCount: number;
  onSelectEvent: (event: HistoricalEvent) => void;
  onSelectPack: (pack: CompanionPack) => void;
  onOpenGraph: (graphId: string, personId?: string) => void;
  onGenerateContext: (query: string) => Promise<void>;
  onOpenQuiz: () => void;
  onRandomEvent?: () => void;
  locale?: Locale;
  onToggleLocale?: () => void;
  isGenerating: boolean;
}

const SUGGESTED_QUERIES = [
  "衣带诏",
  "长安的荔枝",
  "安史之乱",
  "赤壁之战",
  "靖难之役",
  "万历十五年",
];

const NAV_ITEMS: { id: TopTab; label: string }[] = [
  { id: "history", label: "通史长卷" },
  { id: "graph", label: "人物图谱" },
  { id: "companion", label: "剧书伴读" },
];

export function HeaderBar({
  activeTab,
  onChangeTab,
  allEvents,
  allPacks,
  extraPersons = [],
  readCount,
  totalCount,
  onSelectEvent,
  onSelectPack,
  onOpenGraph,
  onGenerateContext,
  onOpenQuiz,
  onRandomEvent,
  locale = "zh",
  onToggleLocale,
  isGenerating,
}: HeaderBarProps) {
  const t = UI_TEXT[locale];
  const navLabels: Record<TopTab, string> = {
    history: t.navHistory,
    graph: t.navGraph,
    companion: t.navCompanion,
  };
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [isDark, setIsDark] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [searchOpen]);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("shixu-theme", next ? "dark" : "light");
    } catch {}
  };

  const trimmed = query.trim();
  const qLower = trimmed.toLowerCase();

  const personMatches = useMemo(() => {
    if (!qLower) return [];
    const out: { graphId: string; graphTitle: string; id: string; name: string; title: string; faction: string }[] = [];
    const seen = new Set<string>();
    for (const g of CHARACTER_GRAPHS) {
      for (const n of g.nodes) {
        const hay = `${n.name} ${n.title} ${n.faction}`.toLowerCase();
        if (hay.includes(qLower) && !seen.has(n.name)) {
          seen.add(n.name);
          out.push({
            graphId: g.id,
            graphTitle: g.title.split("·")[0].trim(),
            id: n.id,
            name: n.name,
            title: n.title,
            faction: n.faction,
          });
          if (out.length >= 5) return out;
        }
      }
    }
    for (const ep of extraPersons) {
      const n = ep.person;
      const hay = `${n.name} ${n.title} ${n.faction}`.toLowerCase();
      if (hay.includes(qLower) && !seen.has(n.name)) {
        seen.add(n.name);
        out.push({
          graphId: ep.graphId,
          graphTitle: "共享扩编人物",
          id: n.id,
          name: n.name,
          title: n.title,
          faction: n.faction,
        });
        if (out.length >= 5) return out;
      }
    }
    return out;
  }, [qLower, extraPersons]);

  const packMatches = useMemo(() => {
    if (!qLower) return [];
    return allPacks
      .filter((p) =>
        `${p.workTitle} ${p.subtitle} ${p.eraCoordinate}`
          .toLowerCase()
          .includes(qLower)
      )
      .slice(0, 3);
  }, [allPacks, qLower]);

  const matches = trimmed
    ? allEvents.filter((ev) => {
        const hay = [
          ev.title,
          ev.oneLiner,
          ev.eraLabel,
          ...ev.keyFigures.map((f) => f.name),
          ...ev.idioms.map((i) => i.phrase),
          ...(ev.books || []).map((b) => b.title),
        ]
          .join(" ")
          .toLowerCase();
        return hay.includes(qLower);
      })
    : [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmed || isGenerating) return;
    if (packMatches.length > 0 && packMatches[0].workTitle.toLowerCase().includes(qLower)) {
      onSelectPack(packMatches[0]);
      setSearchOpen(false);
      setQuery("");
      return;
    }
    if (personMatches.length > 0 && personMatches[0].name.toLowerCase() === qLower) {
      onOpenGraph(personMatches[0].graphId, personMatches[0].id);
      setSearchOpen(false);
      setQuery("");
      return;
    }
    if (matches.length > 0 && matches[0].title.includes(trimmed)) {
      onSelectEvent(matches[0]);
      setSearchOpen(false);
      setQuery("");
      return;
    }
    await onGenerateContext(trimmed);
    setSearchOpen(false);
    setQuery("");
  };

  return (
    <>
      <header className="sticky top-0 z-40 h-14 border-b border-border-warm bg-paper/90 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-1 px-2.5 sm:gap-4 sm:px-6">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onChangeTab("history")}
            className="flex shrink-0 items-center gap-2 text-left"
          >
            <span
              aria-hidden="true"
              className="relative flex h-7 w-7 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-[#d45244] to-[#a83227] shadow-xs ring-1 ring-inset ring-[#f7e7ce]/40 sm:h-8 sm:w-8"
            >
              <span className="-mt-1 font-serif-cn text-[14px] font-bold leading-none text-[#faf6f0] sm:text-[15px]">
                史
              </span>
              <svg
                viewBox="0 0 32 8"
                className="pointer-events-none absolute bottom-0.5 left-1 right-1 h-2 w-6"
              >
                <path
                  d="M 2 6 Q 16 2 30 6"
                  fill="none"
                  stroke="#f7e7ce"
                  strokeOpacity="0.75"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
                <circle cx="4" cy="5.5" r="1.1" fill="#faf6f0" />
                <circle cx="16" cy="4" r="1.25" fill="#f7e7ce" />
                <circle cx="28" cy="5.5" r="1.1" fill="#faf6f0" />
              </svg>
            </span>
            <span className="hidden font-serif-cn text-base font-bold tracking-wider text-ink sm:inline">
              {t.brandName}
            </span>
            <span className="hidden text-xs text-ink-muted md:inline">
              {t.brandSub}
            </span>
          </button>

          {/* Center Minimal Navigation */}
          <nav aria-label="主导航" className="flex h-full items-center gap-0.5 sm:gap-2">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeTab(item.id)}
                  className={`relative flex h-full shrink-0 items-center whitespace-nowrap px-1.5 text-xs transition sm:px-3.5 sm:text-sm ${
                    active
                      ? "font-semibold text-ink"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {navLabels[item.id]}
                  {active && (
                    <span className="absolute bottom-0 left-1.5 right-1.5 h-0.5 rounded-full bg-cinnabar sm:left-3.5 sm:right-3.5" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Minimal Controls */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <span
              title="已点亮的历史节点进度"
              className="hidden text-xs tabular-nums text-ink-muted sm:inline"
            >
              {t.readProgress} {readCount}/{totalCount}
            </span>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="搜索历史事件、典故或书名"
              title="搜索或 AI 查上下文 (⌘K)"
              className="flex h-7 w-7 items-center justify-center gap-1.5 rounded-lg border border-border-warm bg-card text-xs text-ink-muted transition hover:border-cinnabar/60 hover:text-ink sm:h-8 sm:w-auto sm:px-2.5"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.searchHint}</span>
              <kbd className="hidden rounded bg-subtle px-1 py-0.5 text-[10px] text-ink-muted md:inline">
                ⌘K
              </kbd>
            </button>

            {onToggleLocale && (
              <button
                type="button"
                onClick={onToggleLocale}
                aria-label={locale === "zh" ? "Switch to English" : "切换为中文"}
                title={locale === "zh" ? "Switch to English (AI on-demand cached translation)" : "切换为中文"}
                className="flex h-7 items-center justify-center rounded-lg border border-border-warm bg-card px-1.5 text-[11px] font-semibold tracking-wide text-ink-secondary transition hover:border-cinnabar/60 hover:text-cinnabar sm:h-8 sm:px-2"
              >
                {locale === "zh" ? "EN" : "中"}
              </button>
            )}

            {onRandomEvent && (
              <button
                type="button"
                onClick={onRandomEvent}
                aria-label="随机逛一节历史典故"
                title="随机逛一节（优先抽取未读）"
                className="hidden h-8 w-8 items-center justify-center rounded-lg border border-border-warm bg-card text-ink-secondary transition hover:border-cinnabar/60 hover:text-cinnabar sm:flex"
              >
                <Dices className="h-4 w-4" />
              </button>
            )}

            <button
              type="button"
              onClick={onOpenQuiz}
              aria-label="30秒正史防记混小测"
              title="30秒正史防记混小测"
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-border-warm bg-card text-ink-secondary transition hover:border-cinnabar/60 hover:text-cinnabar sm:h-8 sm:w-8"
            >
              <GraduationCap className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? "切换浅色宣纸模式" : "切换深色墨黑模式"}
              title={isDark ? "切换浅色宣纸模式" : "切换深色墨黑模式"}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-border-warm bg-card text-ink-secondary transition hover:border-cinnabar/60 hover:text-ink sm:h-8 sm:w-8"
            >
              {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Command Palette Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/35 px-4 pt-20 backdrop-blur-xs"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-border-warm bg-card shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <form
              onSubmit={handleSubmit}
              className="flex items-center border-b border-border-warm px-4"
            >
              <Search className="h-4 w-4 shrink-0 text-ink-muted" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="输入任意历史事件、典故、人物或历史书名..."
                className="w-full bg-transparent px-3 py-3.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none"
              />
              {isGenerating ? (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin text-cinnabar" />
              ) : (
                <button
                  type="button"
                  aria-label="关闭搜索"
                  onClick={() => setSearchOpen(false)}
                  className="rounded-md p-1 text-ink-muted hover:bg-subtle hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </form>

            <div className="max-h-80 overflow-y-auto">
              {isGenerating ? (
                <div className="flex items-center gap-3 px-4 py-6 text-sm text-ink-secondary">
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-cinnabar" />
                  <div>
                    <div className="font-medium text-ink">
                      正在检索并生成「{trimmed || "历史词条"}」上下文卡…
                    </div>
                    <div className="mt-0.5 text-xs text-ink-muted">
                      命中共享历史库立即秒开；新词条由 DeepSeek 生成并自动存入共享库供所有人复用
                    </div>
                  </div>
                </div>
              ) : !trimmed ? (
                <div className="p-4">
                  <div className="mb-2.5 text-xs text-ink-muted">
                    快捷查询上下文：
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {SUGGESTED_QUERIES.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={async () => {
                          const existing = allEvents.find((ev) =>
                            ev.title.includes(item)
                          );
                          if (existing) {
                            setSearchOpen(false);
                            onSelectEvent(existing);
                          } else {
                            setQuery(item);
                            await onGenerateContext(item);
                            setSearchOpen(false);
                            setQuery("");
                          }
                        }}
                        className="rounded-lg border border-border-warm bg-paper px-3 py-1.5 text-xs text-ink-secondary transition hover:border-cinnabar hover:text-cinnabar"
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="divide-y divide-border-warm">
                  {personMatches.length > 0 && (
                    <div>
                      <div className="flex items-center gap-1.5 bg-paper px-4 py-1.5 text-[10px] font-semibold tracking-wider text-ink-muted">
                        <Users className="h-3 w-3 text-cinnabar" />
                        <span>人物图谱直达</span>
                      </div>
                      {personMatches.map((p) => (
                        <button
                          key={`${p.graphId}-${p.id}`}
                          type="button"
                          onClick={() => {
                            onOpenGraph(p.graphId, p.id);
                            setSearchOpen(false);
                            setQuery("");
                          }}
                          className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition hover:bg-subtle/60"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-serif-cn text-sm font-bold text-ink">
                                {p.name}
                              </span>
                              <span className="rounded bg-cinnabar-soft px-1.5 py-0.5 text-[10px] text-cinnabar">
                                {p.faction}
                              </span>
                            </div>
                            <div className="mt-0.5 truncate text-xs text-ink-muted">
                              {p.graphTitle} · {p.title}
                            </div>
                          </div>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                        </button>
                      ))}
                    </div>
                  )}

                  {packMatches.length > 0 && (
                    <div>
                      <div className="flex items-center gap-1.5 bg-paper px-4 py-1.5 text-[10px] font-semibold tracking-wider text-ink-muted">
                        <Clapperboard className="h-3 w-3 text-jade" />
                        <span>剧书防剧透伴读包</span>
                      </div>
                      {packMatches.map((pk) => (
                        <button
                          key={pk.id}
                          type="button"
                          onClick={() => {
                            onSelectPack(pk);
                            setSearchOpen(false);
                            setQuery("");
                          }}
                          className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition hover:bg-subtle/60"
                        >
                          <div className="min-w-0">
                            <div className="truncate font-serif-cn text-sm font-bold text-ink">
                              {pk.workTitle}
                            </div>
                            <div className="mt-0.5 truncate text-xs text-ink-muted">
                              {pk.eraCoordinate}
                            </div>
                          </div>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                        </button>
                      ))}
                    </div>
                  )}

                  {matches.length > 0 && (
                    <div>
                      <div className="flex items-center gap-1.5 bg-paper px-4 py-1.5 text-[10px] font-semibold tracking-wider text-ink-muted">
                        <ScrollText className="h-3 w-3 text-amber-seal" />
                        <span>通史事件与典故</span>
                      </div>
                      {matches.slice(0, 5).map((ev) => (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => {
                            onSelectEvent(ev);
                            setSearchOpen(false);
                            setQuery("");
                          }}
                          className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition hover:bg-subtle/60"
                        >
                          <div className="min-w-0">
                            <div className="truncate font-serif-cn text-sm font-bold text-ink">
                              {ev.title}
                            </div>
                            <div className="mt-0.5 truncate text-xs text-ink-muted">
                              {ev.year} · {ev.oneLiner}
                            </div>
                          </div>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                        </button>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={isGenerating}
                    onClick={async () => {
                      await onGenerateContext(trimmed);
                      setSearchOpen(false);
                      setQuery("");
                    }}
                    className="flex w-full items-center gap-2 bg-cinnabar-soft/50 px-4 py-3 text-left text-xs font-medium text-cinnabar transition hover:bg-cinnabar-soft disabled:opacity-50"
                  >
                    <Sparkles className="h-3.5 w-3.5 shrink-0" />
                    <span>为「{trimmed}」即时生成前后上下文卡（自动存入共享库）</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
