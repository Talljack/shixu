"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { CheckCircle2, Sparkles, Info, X, BookOpen, Loader2, Bookmark } from "lucide-react";
import { EVENTS } from "@/data/events";
import { DYNASTIES } from "@/data/dynasties";
import { COMPANION_PACKS } from "@/data/companions";
import { CHARACTER_GRAPHS } from "@/data/graphs";
import type { CompanionPack, GraphPerson, HistoricalEvent } from "@/data/types";
import { DYNASTY_EN_NAMES, UI_TEXT, type Locale } from "@/lib/i18n";
import { HeaderBar, TopTab, type ExtraPersonSearchItem } from "./HeaderBar";
import { GeneralHistoryOverview, type OverviewMode } from "./GeneralHistoryOverview";
import { CompanionBriefing } from "./CompanionBriefing";
import { CausalReader } from "./CausalReader";
import { CharacterGraph } from "./CharacterGraph";
import { HistoryAgentWidget } from "./HistoryAgentWidget";
import { HistoryQuizModal } from "./HistoryQuizModal";
import {
  registerDynamicEntities,
  type EntityLinkTarget,
} from "./LinkedHistoryText";
import type { AgentAction } from "@/app/api/agent/route";

const READ_STORAGE_KEY = "shixu-read-ids-v1";
const BOOKMARK_STORAGE_KEY = "shixu-bookmarks-v1";
const CUSTOM_EVENTS_KEY = "shixu-custom-events-v1";
const QUERY_CACHE_KEY = "shixu-query-cache-v1";
const LOCALE_STORAGE_KEY = "shixu-locale-v1";

function normalizeQueryKey(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[《》「」『』""''·\s]/g, "");
}

function readQueryCacheMap(): Record<string, string> {
  try {
    const raw = localStorage.getItem(QUERY_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeQueryCacheAlias(query: string, eventId: string) {
  try {
    const key = normalizeQueryKey(query);
    if (!key) return;
    const map = readQueryCacheMap();
    map[key] = eventId;
    localStorage.setItem(QUERY_CACHE_KEY, JSON.stringify(map));
  } catch {}
}

export function ShixuWorkspace() {
  const [locale, setLocale] = useState<Locale>("zh");
  const [activeTab, setActiveTab] = useState<TopTab>("history");
  const [activeEventId, setActiveEventId] = useState<string | null>(null);
  const [overviewMode, setOverviewMode] = useState<OverviewMode>("timeline");
  const [activePathId, setActivePathId] = useState<string | null>(null);
  const [activePack, setActivePack] = useState<CompanionPack>(COMPANION_PACKS[0]);
  const [customPacks, setCustomPacks] = useState<CompanionPack[]>([]);
  const [isGeneratingPack, setIsGeneratingPack] = useState(false);
  const [activeGraphId, setActiveGraphId] = useState<string>("graph-three-kingdoms");
  const [focusedPersonId, setFocusedPersonId] = useState<string | null>(null);
  const [activeFaction, setActiveFaction] = useState<string>("ALL");
  const [graphSubView, setGraphSubView] = useState<"graph" | "roster">("graph");
  const [graphRefreshKey, setGraphRefreshKey] = useState(0);
  const [customEvents, setCustomEvents] = useState<HistoricalEvent[]>([]);
  const [customPersons, setCustomPersons] = useState<ExtraPersonSearchItem[]>([]);
  const [readIds, setReadIds] = useState<string[]>([]);
  const [bookmarkIds, setBookmarkIds] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatingQuery, setGeneratingQuery] = useState<string>("");
  const [quizOpen, setQuizOpen] = useState(false);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const topRef = useRef<HTMLDivElement>(null);

  const syncUrl = (params: {
    tab: TopTab;
    event?: string | null;
    mode?: OverviewMode | null;
    path?: string | null;
    graph?: string | null;
    person?: string | null;
    faction?: string | null;
    view?: "graph" | "roster" | null;
    pack?: string | null;
    lang?: Locale;
  }) => {
    if (typeof window === "undefined") return;
    const sp = new URLSearchParams();
    const effectiveLang = params.lang ?? locale;
    if (effectiveLang === "en") sp.set("lang", "en");
    sp.set("tab", params.tab);
    if (params.tab === "history") {
      if (params.event) {
        sp.set("event", params.event);
        if (params.path) sp.set("path", params.path);
      } else if (params.mode && params.mode !== "timeline") {
        sp.set("mode", params.mode);
      }
    } else if (params.tab === "graph") {
      if (params.graph) sp.set("graph", params.graph);
      if (params.faction && params.faction !== "ALL") {
        sp.set("faction", params.faction);
      }
      if (params.view === "roster") sp.set("view", "roster");
      if (params.person) sp.set("person", params.person);
    } else if (params.tab === "companion" && params.pack) {
      sp.set("pack", params.pack);
    }
    const nextUrl = `${window.location.pathname}?${sp.toString()}`;
    if (nextUrl !== `${window.location.pathname}${window.location.search}`) {
      window.history.pushState(null, "", nextUrl);
    }
  };

  // Restore state from URL on mount and browser Back/Forward (popstate)
  useEffect(() => {
    const applyFromUrl = () => {
      const sp = new URLSearchParams(window.location.search);
      const langParam = sp.get("lang");
      if (langParam === "en" || langParam === "zh") {
        setLocale(langParam);
      } else {
        try {
          const savedLang = localStorage.getItem(LOCALE_STORAGE_KEY);
          if (savedLang === "en" || savedLang === "zh") setLocale(savedLang);
        } catch {}
      }
      const tabParam = sp.get("tab");
      if (tabParam === "history" || tabParam === "graph" || tabParam === "companion") {
        setActiveTab(tabParam);
      } else {
        setActiveTab("history");
      }
      const evParam = sp.get("event");
      setActiveEventId(evParam || null);

      const modeParam = sp.get("mode");
      if (
        modeParam === "timeline" ||
        modeParam === "timemachine" ||
        modeParam === "paths" ||
        modeParam === "institutions" ||
        modeParam === "idioms"
      ) {
        setOverviewMode(modeParam);
      } else {
        setOverviewMode("timeline");
      }
      setActivePathId(sp.get("path") || null);

      const graphParam = sp.get("graph");
      if (graphParam) setActiveGraphId(graphParam);

      const factionParam = sp.get("faction");
      setActiveFaction(factionParam || "ALL");

      const viewParam = sp.get("view");
      setGraphSubView(viewParam === "roster" ? "roster" : "graph");

      const personParam = sp.get("person");
      setFocusedPersonId(personParam || null);

      const packParam = sp.get("pack");
      if (packParam) {
        const hit = COMPANION_PACKS.find((p) => p.id === packParam);
        if (hit) setActivePack(hit);
      }
    };

    applyFromUrl();
    window.addEventListener("popstate", applyFromUrl);
    const handleToggleLocale = () => {
    const next: Locale = locale === "zh" ? "en" : "zh";
    setLocale(next);
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {}
    syncUrl({
      tab: activeTab,
      event: activeEventId,
      mode: overviewMode,
      path: activePathId,
      graph: activeGraphId,
      person: focusedPersonId,
      faction: activeFaction,
      view: graphSubView,
      pack: activePack.id,
      lang: next,
    });
  };

  const t = UI_TEXT[locale];

  return () => window.removeEventListener("popstate", applyFromUrl);
  }, []);

  useEffect(() => {
    try {
      const savedRead = localStorage.getItem(READ_STORAGE_KEY);
      if (savedRead) {
        const parsed = JSON.parse(savedRead);
        if (Array.isArray(parsed)) setReadIds(parsed);
      }
      const savedBookmarks = localStorage.getItem(BOOKMARK_STORAGE_KEY);
      if (savedBookmarks) {
        const parsed = JSON.parse(savedBookmarks);
        if (Array.isArray(parsed)) setBookmarkIds(parsed);
      }
      const savedCustom = localStorage.getItem(CUSTOM_EVENTS_KEY);
      if (savedCustom) {
        const parsed = JSON.parse(savedCustom);
        if (Array.isArray(parsed)) setCustomEvents(parsed);
      }
    } catch {}

    // Hydrate shared server-side generated library so every user reuses saved cards & packs
    fetch("/api/library")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.persons) && data.persons.length > 0) {
          setCustomPersons(data.persons as ExtraPersonSearchItem[]);
        }
        if (data && Array.isArray(data.events) && data.events.length > 0) {
          registerDynamicEntities(data.events, data.persons || []);
          setCustomEvents((prev) => {
            const seen = new Set<string>();
            const merged: HistoricalEvent[] = [];
            for (const ev of [...data.events, ...prev]) {
              if (!seen.has(ev.title)) {
                seen.add(ev.title);
                merged.push(ev);
              }
            }
            return merged;
          });
        } else if (data && Array.isArray(data.persons) && data.persons.length > 0) {
          registerDynamicEntities([], data.persons);
        }
        if (data && Array.isArray(data.packs) && data.packs.length > 0) {
          setCustomPacks(data.packs);
          // Restore custom pack if URL points to it
          const sp = new URLSearchParams(window.location.search);
          const packParam = sp.get("pack");
          if (packParam) {
            const customHit = (data.packs as CompanionPack[]).find(
              (p) => p.id === packParam
            );
            if (customHit) setActivePack(customHit);
          }
        }
      })
      .catch(() => {});
  }, []);

  const allEvents = useMemo(
    () => [...EVENTS, ...customEvents],
    [customEvents]
  );

  const allPacks = useMemo(
    () => [...COMPANION_PACKS, ...customPacks],
    [customPacks]
  );

  const eventsById = useMemo(() => {
    const map = new Map<string, HistoricalEvent>();
    for (const ev of allEvents) {
      map.set(ev.id, ev);
    }
    return map;
  }, [allEvents]);

  const activeEvent = activeEventId ? eventsById.get(activeEventId) || null : null;

  const chronoIndex = activeEvent
    ? EVENTS.findIndex((e) => e.id === activeEvent.id)
    : -1;
  const prevChronoEvent =
    chronoIndex > 0 ? EVENTS[chronoIndex - 1] : undefined;
  const nextChronoEvent =
    chronoIndex >= 0 && chronoIndex < EVENTS.length - 1
      ? EVENTS[chronoIndex + 1]
      : undefined;

  const groupedByDynasty = useMemo(() => {
    return DYNASTIES.map((d) => ({
      dynasty: d,
      events: EVENTS.filter((ev) => ev.dynastyId === d.id),
    })).filter((g) => g.events.length > 0);
  }, []);

  const markRead = (id: string) => {
    setReadIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const toggleRead = (id: string) => {
    setReadIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      try {
        localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const toggleBookmark = (id: string) => {
    setBookmarkIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [id, ...prev];
      try {
        localStorage.setItem(BOOKMARK_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handleExportBackup = () => {
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      readIds,
      bookmarkIds,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `shixu-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice(`已导出阅读备份（已点亮 ${readIds.length} 节 · 收藏 ${bookmarkIds.length} 节）。`);
  };

  const handleImportBackup = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        const nextRead = Array.isArray(parsed.readIds)
          ? Array.from(new Set([...readIds, ...parsed.readIds.filter((x: unknown) => typeof x === "string")]))
          : readIds;
        const nextBookmarks = Array.isArray(parsed.bookmarkIds)
          ? Array.from(new Set([...bookmarkIds, ...parsed.bookmarkIds.filter((x: unknown) => typeof x === "string")]))
          : bookmarkIds;
        setReadIds(nextRead);
        setBookmarkIds(nextBookmarks);
        localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(nextRead));
        localStorage.setItem(BOOKMARK_STORAGE_KEY, JSON.stringify(nextBookmarks));
        setNotice(`已合并恢复阅读备份（当前已点亮 ${nextRead.length} 节 · 收藏 ${nextBookmarks.length} 节）。`);
      } catch {
        setNotice("备份文件格式无效，请选择史绪导出的 JSON 备份文件。");
      }
    };
    reader.readAsText(file);
  };

  const scrollToTop = () => {
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSelectEvent = (
    event: HistoricalEvent,
    pathId?: string | null
  ) => {
    const nextPath = pathId === undefined ? null : pathId;
    setActiveTab("history");
    setActiveEventId(event.id);
    setActivePathId(nextPath);
    setNotice(null);
    markRead(event.id);
    if (event.graphId && event.graphId !== activeGraphId) {
      setActiveGraphId(event.graphId);
      setFocusedPersonId(null);
      setActiveFaction("ALL");
    }
    syncUrl({ tab: "history", event: event.id, path: nextPath });
    scrollToTop();
  };

  const handleOpenGraph = (graphId: string, personId?: string) => {
    setActiveGraphId(graphId);
    setFocusedPersonId(personId || null);
    setActiveTab("graph");
    syncUrl({ tab: "graph", graph: graphId, person: personId || null });
    scrollToTop();
  };

  const handleNavigateEntity = (target: EntityLinkTarget) => {
    if (target.type === "event") {
      const ev = eventsById.get(target.id);
      if (ev) {
        handleSelectEvent(ev);
      } else {
        void handleGenerateContext(target.label);
      }
      return;
    }
    if (target.type === "person" && target.graphId) {
      handleOpenGraph(target.graphId, target.id);
    }
  };

  const findLocalCachedEvent = (query: string): HistoricalEvent | null => {
    const qKey = normalizeQueryKey(query);
    if (!qKey) return null;
    const aliasMap = readQueryCacheMap();
    const aliasId = aliasMap[qKey];
    if (aliasId) {
      const hitById = customEvents.find((ev) => ev.id === aliasId);
      if (hitById) return hitById;
    }
    return (
      customEvents.find((ev) => {
        const titleKey = normalizeQueryKey(ev.title);
        return (
          titleKey === qKey ||
          titleKey.includes(qKey) ||
          (qKey.length >= 2 && qKey.includes(titleKey))
        );
      }) || null
    );
  };

  const handleOpenPersonByName = (rawName: string) => {
    const clean = rawName.split(/[/（(&＆、]/)[0].trim();
    for (const g of CHARACTER_GRAPHS) {
      const hit = g.nodes.find(
        (n) =>
          n.name === clean ||
          n.name.includes(clean) ||
          clean.includes(n.name)
      );
      if (hit) {
        handleOpenGraph(g.id, hit.id);
        return;
      }
    }
    const customHit = customPersons.find(
      (cp) =>
        cp.person.name === clean ||
        cp.person.name.includes(clean) ||
        clean.includes(cp.person.name)
    );
    if (customHit) {
      handleOpenGraph(customHit.graphId, customHit.person.id);
      return;
    }
    // Check locally cached AI essays first so a second click is instant (0ms)!
    const cachedBio = findLocalCachedEvent(clean);
    if (cachedBio) {
      handleSelectEvent(cachedBio);
      return;
    }
    // If not in curated, shared graphs, or local cache, generate a DeepSeek essay
    void handleGenerateContext(clean);
  };

  const handleExploreTopic = (topic: string) => {
    const clean = topic.replace(/[《》「」]/g, "").trim();
    const existing = allEvents.find(
      (ev) => ev.title.includes(clean) || clean.includes(ev.title)
    );
    if (existing) {
      handleSelectEvent(existing);
    } else {
      void handleGenerateContext(clean);
    }
  };

  const handleDeepReadPerson = (personName: string) => {
    const clean = personName.split(/[/（(]/)[0].trim();
    // Strictly match by title so side characters in another essay's keyFigures never cross-talk!
    const existingBio = customEvents.find((ev) => ev.title.includes(clean));
    if (existingBio) {
      handleSelectEvent(existingBio);
      return;
    }
    void handleGenerateContext(clean);
  };

  const handleGeneratePack = async (workTitle: string) => {
    setIsGeneratingPack(true);
    setNotice(null);
    try {
      const res = await fetch("/api/companion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workTitle }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error || "生成伴读包失败，请稍后重试。");
        return;
      }
      if (data.pack) {
        const pack = data.pack as CompanionPack;
        setCustomPacks((prev) => [
          pack,
          ...prev.filter((p) => p.workTitle !== pack.workTitle),
        ]);
        setActivePack(pack);
        setActiveTab("companion");
        syncUrl({ tab: "companion", pack: pack.id });
        setNotice(
          data.cached
            ? `已从共享库秒开 ${pack.workTitle} 前置伴读包。`
            : `已为 ${pack.workTitle} 定制防剧透前置伴读包并存入共享库！`
        );
      }
    } catch {
      setNotice("生成伴读包网络异常，请稍后重试。");
    } finally {
      setIsGeneratingPack(false);
    }
  };

  const handleAgentExecuteAction = async (action: AgentAction) => {
    if (!action.target) return;
    if (action.type === "add_event") {
      await handleGenerateContext(action.target);
      return;
    }
    if (action.type === "add_companion") {
      await handleGeneratePack(action.target);
      return;
    }
    if (action.type === "add_person") {
      const res = await fetch("/api/person", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: action.target }),
      });
      const data = await res.json();
      if (res.ok && data.person) {
        setGraphRefreshKey((k) => k + 1);
        handleOpenGraph(data.graphId, data.person.id);
        setNotice(`已由 Agent 将「${data.person.name}」连线收录至对应朝代人物图谱！`);
      } else {
        setNotice(data.error || "人物收录失败，请稍后再试。");
      }
    }
  };

  const handleSelectPack = (pack: CompanionPack) => {
    setActivePack(pack);
    setActiveGraphId(pack.graphId);
    syncUrl({ tab: "companion", pack: pack.id });
  };

  const handleGenerateContext = async (query: string) => {
    const cleanQuery = query.trim();
    if (!cleanQuery || isGenerating) return;

    // 0ms client-side cache hit: never re-fetch or re-generate what this browser already has!
    const localHit = findLocalCachedEvent(cleanQuery);
    if (localHit) {
      handleSelectEvent(localHit);
      setNotice(`已从本地缓存秒开「${localHit.title}」（零模型消耗）。`);
      return;
    }

    setIsGenerating(true);
    setGeneratingQuery(cleanQuery);
    setNotice(null);
    try {
      const res = await fetch("/api/context", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: cleanQuery }),
      });
      const data = await res.json();

      if (!res.ok) {
        setNotice(data.error || "生成失败，请稍后重试。");
        return;
      }

      if (data.needsApiKey) {
        setNotice(data.message);
        return;
      }

      if (data.event) {
        const generated = data.event as HistoricalEvent;
        writeQueryCacheAlias(cleanQuery, generated.id);
        writeQueryCacheAlias(generated.title, generated.id);
        setCustomEvents((prev) => {
          const filtered = prev.filter((e) => e.title !== generated.title);
          const next = [generated, ...filtered].slice(0, 50);
          try {
            localStorage.setItem(CUSTOM_EVENTS_KEY, JSON.stringify(next));
          } catch {}
          return next;
        });
        handleSelectEvent(generated);
        setNotice(
          data.cached
            ? `已从共享历史库直接秒开「${generated.title}」（零模型消耗）。`
            : `已生成「${generated.title}」并永久存入共享库，再次点击将直接秒开。`
        );
      }
    } catch {
      setNotice("网络请求异常，请检查本地服务是否正常运行。");
    } finally {
      setIsGenerating(false);
      setGeneratingQuery("");
    }
  };

  const handleToggleLocale = () => {
    const next: Locale = locale === "zh" ? "en" : "zh";
    setLocale(next);
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {}
    syncUrl({
      tab: activeTab,
      event: activeEventId,
      mode: overviewMode,
      path: activePathId,
      graph: activeGraphId,
      person: focusedPersonId,
      faction: activeFaction,
      view: graphSubView,
      pack: activePack.id,
      lang: next,
    });
  };

  const t = UI_TEXT[locale];

  return (
    <div ref={topRef} className="flex min-h-screen flex-col bg-paper text-ink">
      <HeaderBar
        activeTab={activeTab}
        onChangeTab={(tab) => {
          setActiveTab(tab);
          if (tab === "history") {
            const nextEvent = activeTab === "history" ? null : activeEventId;
            setActiveEventId(nextEvent);
            syncUrl({ tab: "history", event: nextEvent });
          } else if (tab === "graph") {
            const targetGraph = CHARACTER_GRAPHS.find((g) => g.id === activeGraphId);
            const personBelongs =
              !!focusedPersonId &&
              (targetGraph?.nodes.some((n) => n.id === focusedPersonId) ||
                customPersons.some(
                  (cp) => cp.graphId === activeGraphId && cp.person.id === focusedPersonId
                ));
            const safePerson = personBelongs ? focusedPersonId : null;
            if (!personBelongs && focusedPersonId) {
              setFocusedPersonId(null);
            }
            syncUrl({ tab: "graph", graph: activeGraphId, person: safePerson });
          } else {
            syncUrl({ tab: "companion", pack: activePack.id });
          }
          scrollToTop();
        }}
        allEvents={allEvents}
        allPacks={allPacks}
        extraPersons={customPersons}
        readCount={readIds.length}
        totalCount={allEvents.length}
        onSelectEvent={handleSelectEvent}
        onSelectPack={handleSelectPack}
        onOpenGraph={handleOpenGraph}
        onGenerateContext={handleGenerateContext}
        onOpenQuiz={() => setQuizOpen(true)}
        locale={locale}
        onToggleLocale={handleToggleLocale}
        onRandomEvent={() => {
          const unread = EVENTS.filter(
            (e) => !readIds.includes(e.id) && e.id !== activeEventId
          );
          const pool = unread.length > 0 ? unread : EVENTS.filter((e) => e.id !== activeEventId);
          if (pool.length === 0) return;
          const pick = pool[Math.floor(Math.random() * pool.length)];
          handleSelectEvent(pick);
        }}
        isGenerating={isGenerating}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {isGenerating && (
          <div className="fixed left-1/2 top-16 z-50 flex w-[min(92vw,34rem)] -translate-x-1/2 items-center gap-3 rounded-xl border border-cinnabar/50 bg-card/95 px-4 py-3 text-xs text-ink shadow-xl backdrop-blur">
            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-cinnabar" />
            <span className="leading-relaxed">
              正在通过 DeepSeek 梳理「<strong>{generatingQuery}</strong>」的前因、经过、后果与正史/野史对照，请稍候（约 5–10 秒）…
            </span>
          </div>
        )}

        {notice && !isGenerating && (
          <div className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-amber-seal/40 bg-amber-soft px-4 py-3 text-xs leading-relaxed text-ink">
            <div className="flex items-start gap-2">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-seal" />
              <span>{notice}</span>
            </div>
            <button
              type="button"
              aria-label="关闭提示"
              onClick={() => setNotice(null)}
              className="shrink-0 rounded p-0.5 text-ink-muted hover:bg-subtle hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* TAB 1: 通史长卷（极简双栏精装书布局） */}
        {activeTab === "history" && (
          <div className="grid gap-10 lg:grid-cols-[230px_minmax(0,1fr)]">
            {/* Left Clean Book TOC */}
            <aside className="hidden lg:block lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:border-r lg:border-border-warm lg:pr-5">
              <button
                type="button"
                onClick={() => {
                  setActiveEventId(null);
                  setActivePathId(null);
                  syncUrl({ tab: "history", event: null, mode: overviewMode });
                  scrollToTop();
                }}
                className={`mb-5 flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold transition ${
                  activeEventId === null
                    ? "bg-cinnabar-soft text-cinnabar"
                    : "text-ink hover:bg-subtle/70"
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>{t.overviewBtn}</span>
              </button>

              {bookmarkIds.length > 0 && (
                <div className="mb-5 border-b border-border-warm pb-4">
                  <div className="mb-1.5 flex items-center gap-1 px-2 text-xs font-bold text-amber-seal">
                    <Bookmark className="h-3 w-3 fill-current" />
                    <span>
                      {t.bookmarksTitle} ({bookmarkIds.length})
                    </span>
                  </div>
                  <ul className="space-y-0.5">
                    {bookmarkIds
                      .map((id) => eventsById.get(id))
                      .filter((e): e is HistoricalEvent => Boolean(e))
                      .map((ev) => (
                        <li key={ev.id}>
                          <button
                            type="button"
                            onClick={() => handleSelectEvent(ev)}
                            className={`w-full truncate rounded-lg px-2 py-1.5 text-left text-xs transition ${
                              ev.id === activeEventId
                                ? "bg-amber-soft font-semibold text-amber-seal"
                                : "text-ink-secondary hover:bg-subtle/60 hover:text-ink"
                            }`}
                          >
                            {ev.title}
                          </button>
                        </li>
                      ))}
                  </ul>
                </div>
              )}

              <div className="space-y-5">
                {groupedByDynasty.map(({ dynasty, events }) => (
                  <div key={dynasty.id}>
                    <div className="mb-1.5 flex items-baseline justify-between px-2">
                      <span className="font-serif-cn text-xs font-bold text-ink">
                        {locale === "en"
                          ? DYNASTY_EN_NAMES[dynasty.id]?.shortName ||
                            dynasty.shortName
                          : dynasty.shortName}
                      </span>
                      <span className="text-[10px] tabular-nums text-ink-muted">
                        {dynasty.span}
                      </span>
                    </div>
                    <ul className="space-y-0.5 border-l border-border-warm/70 pl-1.5">
                      {events.map((ev) => {
                        const isActive = ev.id === activeEventId;
                        const isRead = readIds.includes(ev.id);
                        const yrMatch = ev.year.match(/(\d{1,4})/);
                        const shortYr = yrMatch
                          ? `${ev.year.includes("前") ? "前" : ""}${yrMatch[1]}`
                          : "";
                        return (
                          <li key={ev.id}>
                            <button
                              type="button"
                              onClick={() => handleSelectEvent(ev)}
                              className={`flex w-full items-center justify-between gap-1.5 rounded-lg px-1.5 py-1.5 text-left text-xs transition ${
                                isActive
                                  ? "bg-cinnabar-soft font-semibold text-cinnabar"
                                  : "text-ink-secondary hover:bg-subtle/60 hover:text-ink"
                              }`}
                            >
                              <span className="flex min-w-0 items-baseline gap-1.5">
                                {shortYr && (
                                  <span className="w-9 shrink-0 tabular-nums text-[10px] text-ink-muted">
                                    {shortYr}
                                  </span>
                                )}
                                <span className="truncate">{ev.title}</span>
                              </span>
                              {isRead && (
                                <CheckCircle2 className="h-3 w-3 shrink-0 text-jade" />
                              )}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}

                {customEvents.length > 0 && (
                  <div className="border-t border-border-warm pt-4">
                    <div className="mb-1.5 flex items-center gap-1 px-2 text-xs font-bold text-amber-seal">
                      <Sparkles className="h-3 w-3" />
                      <span>即时伴读记录</span>
                    </div>
                    <ul className="space-y-0.5">
                      {customEvents.map((ev) => (
                        <li key={ev.id}>
                          <button
                            type="button"
                            onClick={() => handleSelectEvent(ev)}
                            className={`w-full truncate rounded-lg px-2 py-1.5 text-left text-xs transition ${
                              ev.id === activeEventId
                                ? "bg-amber-soft font-semibold text-amber-seal"
                                : "text-ink-secondary hover:bg-subtle/60 hover:text-ink"
                            }`}
                          >
                            {ev.title}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </aside>

            {/* Right Serene Editorial Reading Column */}
            <div className="min-w-0 max-w-3xl">
              {/* Mobile Quick Chapter Bar (< lg) */}
              <div className="mb-5 flex items-center gap-1.5 overflow-x-auto pb-1 lg:hidden">
                <button
                  type="button"
                  onClick={() => {
                    setActiveEventId(null);
                    setActivePathId(null);
                    syncUrl({ tab: "history", event: null, mode: overviewMode });
                  }}
                  className={`shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                    activeEventId === null
                      ? "bg-cinnabar text-paper"
                      : "border border-border-warm bg-card text-ink-secondary"
                  }`}
                >
                  通史总纲
                </button>
                {groupedByDynasty.map(({ dynasty, events }) => (
                  <button
                    key={dynasty.id}
                    type="button"
                    onClick={() => handleSelectEvent(events[0])}
                    className={`shrink-0 rounded-lg px-2.5 py-1.5 text-xs ${
                      activeEvent?.dynastyId === dynasty.id
                        ? "bg-cinnabar-soft font-semibold text-cinnabar"
                        : "border border-border-warm bg-card text-ink-secondary"
                    }`}
                  >
                    {dynasty.shortName}
                  </button>
                ))}
              </div>

              {activeEvent ? (
                <CausalReader
                  event={activeEvent}
                  locale={locale}
                  prevChronoEvent={prevChronoEvent}
                  nextChronoEvent={nextChronoEvent}
                  eventsById={eventsById}
                  isRead={readIds.includes(activeEvent.id)}
                  isBookmarked={bookmarkIds.includes(activeEvent.id)}
                  activePathId={activePathId}
                  onToggleRead={toggleRead}
                  onToggleBookmark={toggleBookmark}
                  onSelectEvent={handleSelectEvent}
                  onClearPath={() => {
                    setActivePathId(null);
                    syncUrl({ tab: "history", event: activeEvent.id, path: null });
                  }}
                  onBackToOverview={() => {
                    setActiveEventId(null);
                    setActivePathId(null);
                    syncUrl({ tab: "history", event: null, mode: overviewMode });
                    scrollToTop();
                  }}
                  onOpenMobileToc={() => setMobileTocOpen(true)}
                  onOpenGraph={handleOpenGraph}
                  onExploreTopic={handleExploreTopic}
                  onNavigateEntity={handleNavigateEntity}
                  onOpenPersonByName={handleOpenPersonByName}
                  isGenerating={isGenerating}
                />
              ) : (
                <GeneralHistoryOverview
                  events={allEvents}
                  readIds={readIds}
                  locale={locale}
                  mode={overviewMode}
                  onChangeMode={(m) => {
                    setOverviewMode(m);
                    syncUrl({ tab: "history", event: null, mode: m });
                  }}
                  onSelectEvent={handleSelectEvent}
                  onOpenGraph={handleOpenGraph}
                  onExploreTopic={handleExploreTopic}
                />
              )}
            </div>
          </div>
        )}

        {/* TAB 2: 人物图谱（独立沉浸画布） */}
        {activeTab === "graph" && (
          <CharacterGraph
            key={graphRefreshKey}
            activeGraphId={activeGraphId}
            focusedPersonId={focusedPersonId}
            initialFaction={activeFaction}
            initialSubView={graphSubView}
            eventsById={eventsById}
            onSelectGraph={(gid) => {
              setActiveGraphId(gid);
              setFocusedPersonId(null);
              setActiveFaction("ALL");
              syncUrl({ tab: "graph", graph: gid, person: null, faction: "ALL", view: graphSubView });
            }}
            onSelectPerson={(pid) => {
              setFocusedPersonId(pid);
              syncUrl({ tab: "graph", graph: activeGraphId, person: pid, faction: activeFaction, view: graphSubView });
            }}
            onChangeFaction={(fac) => {
              setActiveFaction(fac);
              syncUrl({ tab: "graph", graph: activeGraphId, person: null, faction: fac, view: graphSubView });
            }}
            onChangeSubView={(v) => {
              setGraphSubView(v);
              syncUrl({ tab: "graph", graph: activeGraphId, person: focusedPersonId, faction: activeFaction, view: v });
            }}
            onSelectEvent={handleSelectEvent}
            onNavigateEntity={handleNavigateEntity}
            onExploreTopic={handleDeepReadPerson}
            isGenerating={isGenerating}
            generatingQuery={generatingQuery}
            cachedBioTitles={customEvents.map((e) => e.title)}
          />
        )}

        {/* TAB 3: 剧书伴读（防剧透前置补课专页） */}
        {activeTab === "companion" && (
          <CompanionBriefing
            packs={allPacks}
            activePack={activePack}
            eventsById={eventsById}
            activeEventId={activeEventId || activePack.storyEventId}
            readIds={readIds}
            onSelectPack={handleSelectPack}
            onSelectEvent={handleSelectEvent}
            onOpenGraph={handleOpenGraph}
            onOpenPersonByName={handleOpenPersonByName}
            onGeneratePack={handleGeneratePack}
            isGeneratingPack={isGeneratingPack}
          />
        )}
      </main>

      <HistoryQuizModal
        open={quizOpen}
        onClose={() => setQuizOpen(false)}
        onJumpToEventId={(id) => {
          const ev = eventsById.get(id);
          if (ev) handleSelectEvent(ev);
        }}
      />

      {/* Mobile Slide-Over TOC Drawer (< lg) */}
      {mobileTocOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="全站通史目录"
        >
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            onClick={() => setMobileTocOpen(false)}
          />
          <div className="relative z-10 flex h-full w-[82vw] max-w-xs flex-col border-r border-border-warm bg-paper shadow-2xl">
            <div className="flex items-center justify-between border-b border-border-warm px-4 py-3">
              <div className="flex items-center gap-2 font-serif-cn text-sm font-bold text-ink">
                <BookOpen className="h-4 w-4 text-cinnabar" />
                <span>八卷通史目录（{allEvents.length} 篇）</span>
              </div>
              <button
                type="button"
                aria-label="关闭目录"
                onClick={() => setMobileTocOpen(false)}
                className="rounded-lg p-1 text-ink-muted hover:bg-subtle hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
              {groupedByDynasty.map(({ dynasty, events }) => (
                <div key={`mob-toc-${dynasty.id}`}>
                  <div className="mb-1.5 flex items-baseline justify-between px-2">
                    <span className="font-serif-cn text-xs font-bold text-ink">
                      {dynasty.shortName}
                    </span>
                    <span className="text-[10px] tabular-nums text-ink-muted">
                      {dynasty.span}
                    </span>
                  </div>
                  <ul className="space-y-0.5 border-l border-border-warm/70 pl-1.5">
                    {events.map((ev) => {
                      const isActive = ev.id === activeEventId;
                      const isRead = readIds.includes(ev.id);
                      const yrMatch = ev.year.match(/(\d{1,4})/);
                      const shortYr = yrMatch
                        ? `${ev.year.includes("前") ? "前" : ""}${yrMatch[1]}`
                        : "";
                      return (
                        <li key={`mob-ev-${ev.id}`}>
                          <button
                            type="button"
                            onClick={() => {
                              handleSelectEvent(ev);
                              setMobileTocOpen(false);
                            }}
                            className={`flex w-full items-center justify-between gap-1.5 rounded-lg px-2 py-2 text-left text-xs transition ${
                              isActive
                                ? "bg-cinnabar-soft font-semibold text-cinnabar"
                                : "text-ink-secondary hover:bg-subtle/60 hover:text-ink"
                            }`}
                          >
                            <span className="flex min-w-0 items-baseline gap-1.5">
                              {shortYr && (
                                <span className="w-9 shrink-0 tabular-nums text-[10px] text-ink-muted">
                                  {shortYr}
                                </span>
                              )}
                              <span className="truncate">{ev.title}</span>
                            </span>
                            {isRead && (
                              <CheckCircle2 className="h-3 w-3 shrink-0 text-jade" />
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <HistoryAgentWidget
        currentContext={
          activeTab === "history"
            ? activeEvent
              ? `正在精读事件：${activeEvent.title}（${activeEvent.eraLabel}）`
              : "正在浏览中国通史三千五百年总纲"
            : activeTab === "graph"
              ? `正在查看人物关系图谱：${activeGraphId}`
              : `正在查看剧书伴读包：${activePack.workTitle}`
        }
        onExecuteAction={handleAgentExecuteAction}
        onNavigateEntity={handleNavigateEntity}
      />

      <footer className="mt-12 border-t border-border-warm px-4 py-6 text-center text-xs text-ink-muted">
        <div>{t.footerCredit}</div>
        <div className="mt-2.5 flex items-center justify-center gap-4 text-[11px]">
          <button
            type="button"
            onClick={handleExportBackup}
            className="transition hover:text-cinnabar hover:underline"
          >
            导出阅读备份 (JSON)
          </button>
          <span className="opacity-40">·</span>
          <label className="cursor-pointer transition hover:text-cinnabar hover:underline">
            <span>导入备份恢复</span>
            <input
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleImportBackup(f);
                e.currentTarget.value = "";
              }}
            />
          </label>
        </div>
      </footer>
    </div>
  );
}
