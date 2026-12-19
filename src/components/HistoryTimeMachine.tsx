"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  Clock,
  Globe2,
  Sparkles,
  Users,
} from "lucide-react";
import { DYNASTIES } from "@/data/dynasties";
import { CHARACTER_GRAPHS } from "@/data/graphs";
import { getWorldSync } from "@/data/world-sync";
import type { HistoricalEvent } from "@/data/types";

interface HistoryTimeMachineProps {
  events: HistoricalEvent[];
  onSelectEvent: (event: HistoricalEvent) => void;
  onOpenGraph: (graphId: string, personId?: string) => void;
  onExploreTopic: (topic: string) => void;
}

interface DynastySpanSpec {
  id: string;
  shortName: string;
  start: number;
  end: number;
  color: string;
}

const DYNASTY_SPANS: DynastySpanSpec[] = [
  { id: "shang-zhou", shortName: "夏商周", start: -2070, end: -221, color: "#9c7c4c" },
  { id: "qin-han", shortName: "秦汉", start: -221, end: 184, color: "#c94a3d" },
  { id: "three-kingdoms", shortName: "三国", start: 184, end: 280, color: "#d9632c" },
  { id: "jin-nanbei", shortName: "晋南北朝", start: 280, end: 581, color: "#6366f1" },
  { id: "sui-tang", shortName: "隋唐", start: 581, end: 907, color: "#c48a3a" },
  { id: "song-yuan", shortName: "宋元", start: 907, end: 1368, color: "#3c947b" },
  { id: "ming", shortName: "大明", start: 1368, end: 1644, color: "#b84035" },
  { id: "qing", shortName: "清与近代", start: 1644, end: 1919, color: "#5e6a75" },
];

const QUICK_YEARS = [
  { year: -221, label: "前221 秦一统" },
  { year: -138, label: "前138 张骞西行" },
  { year: 208, label: "208 赤壁之战" },
  { year: 626, label: "626 玄武门" },
  { year: 755, label: "755 安史之乱" },
  { year: 1069, label: "1069 王安石变法" },
  { year: 1425, label: "1425 两京十五日" },
  { year: 1566, label: "1566 大明嘉靖" },
  { year: 1644, label: "1644 甲申易代" },
  { year: 1793, label: "1793 马戛尔尼" },
  { year: 1911, label: "1911 辛亥革命" },
];

function parseEventYear(yearStr: string): number {
  const isBC = yearStr.includes("前");
  const m = yearStr.match(/(\d{1,4})/);
  if (!m) return 0;
  const num = Number(m[1]);
  return isBC ? -num : num;
}

function parseLifespan(raw: string): { birth: number; death: number } | null {
  const clean = raw.replace(/\s+/g, "");
  // Match patterns like "前259—前210年", "155—220年", "前551—前479年", "前33—公元102年"
  const parts = clean.split(/[—\-~～至]/);
  if (parts.length < 2) return null;
  const p1 = parts[0];
  const p2 = parts[1];
  const m1 = p1.match(/(\d{1,4})/);
  const m2 = p2.match(/(\d{1,4})/);
  if (!m1 || !m2) return null;
  let b = Number(m1[1]);
  let d = Number(m2[1]);
  if (p1.includes("前")) b = -b;
  if (p2.includes("前") || (b < 0 && !p2.includes("公元") && d < Math.abs(b))) {
    d = -d;
  }
  if (d < b) return null;
  return { birth: b, death: d };
}

function formatYear(y: number): string {
  if (y < 0) return `公元前 ${Math.abs(y)} 年`;
  if (y === 0) return "公元 1 年";
  return `公元 ${y} 年`;
}

export function HistoryTimeMachine({
  events,
  onSelectEvent,
  onOpenGraph,
  onExploreTopic,
}: HistoryTimeMachineProps) {
  const [year, setYear] = useState<number>(208);
  const [inputVal, setInputVal] = useState<string>("208");

  const indexedEvents = useMemo(() => {
    return events
      .filter((e) => !e.isGenerated)
      .map((ev) => ({ ev, y: parseEventYear(ev.year) }))
      .sort((a, b) => a.y - b.y);
  }, [events]);

  const indexedPersons = useMemo(() => {
    const out: {
      id: string;
      name: string;
      title: string;
      faction: string;
      graphId: string;
      birth: number;
      death: number;
    }[] = [];
    const seen = new Set<string>();
    for (const g of CHARACTER_GRAPHS) {
      for (const n of g.nodes) {
        if (seen.has(n.name)) continue;
        const span = parseLifespan(n.lifespan);
        if (!span) continue;
        seen.add(n.name);
        out.push({
          id: n.id,
          name: n.name,
          title: n.title,
          faction: n.faction,
          graphId: g.id,
          birth: span.birth,
          death: span.death,
        });
      }
    }
    return out;
  }, []);

  const currentDynastySpan = useMemo(() => {
    return (
      DYNASTY_SPANS.find((d) => year >= d.start && year <= d.end) ||
      DYNASTY_SPANS[DYNASTY_SPANS.length - 1]
    );
  }, [year]);

  const currentDynastyMeta = useMemo(() => {
    return DYNASTIES.find((d) => d.id === currentDynastySpan.id) || DYNASTIES[0];
  }, [currentDynastySpan]);

  const { prevEv, nearestEv, nextEv } = useMemo(() => {
    if (indexedEvents.length === 0) {
      return { prevEv: null, nearestEv: null, nextEv: null };
    }
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < indexedEvents.length; i++) {
      const dist = Math.abs(indexedEvents[i].y - year);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    return {
      prevEv: bestIdx > 0 ? indexedEvents[bestIdx - 1] : null,
      nearestEv: indexedEvents[bestIdx],
      nextEv:
        bestIdx < indexedEvents.length - 1 ? indexedEvents[bestIdx + 1] : null,
    };
  }, [indexedEvents, year]);

  const alivePersons = useMemo(() => {
    return indexedPersons
      .filter((p) => year >= p.birth && year <= p.death)
      .map((p) => ({ ...p, age: year - p.birth }))
      .sort((a, b) => b.age - a.age)
      .slice(0, 12);
  }, [indexedPersons, year]);

  const worldSync = useMemo(() => {
    if (nearestEv && Math.abs(nearestEv.y - year) <= 25) {
      return getWorldSync(nearestEv.ev.id, currentDynastySpan.id);
    }
    return getWorldSync("", currentDynastySpan.id);
  }, [nearestEv, year, currentDynastySpan]);

  const jumpToYear = (y: number) => {
    const clamped = Math.max(-2070, Math.min(1919, Math.round(y)));
    setYear(clamped);
    setInputVal(String(clamped));
  };

  const totalSpan = 1919 - -2070;

  return (
    <section aria-label="四千年年份时光机" className="space-y-6">
      <div className="rounded-2xl border border-border-warm bg-card/80 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-cinnabar">
              <Clock className="h-3.5 w-3.5" />
              <span>四千年时光机 · 任意年份切片与人物同框</span>
            </div>
            <h2 className="mt-1 font-serif-cn text-2xl font-bold text-ink sm:text-3xl">
              {formatYear(year)}
              <span className="ml-2.5 text-base font-medium text-cinnabar">
                {currentDynastyMeta.name}
              </span>
            </h2>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const parsed = Number(inputVal.trim());
              if (!Number.isNaN(parsed)) jumpToYear(parsed);
            }}
            className="flex items-center gap-1.5"
          >
            <input
              type="text"
              inputMode="numeric"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              aria-label="输入任意年份（公元前请加负号，如 -221）"
              placeholder="如 -221 或 755"
              className="w-28 rounded-lg border border-border-warm bg-paper px-2.5 py-1.5 text-xs tabular-nums text-ink focus:border-cinnabar focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-ink px-3 py-1.5 text-xs font-medium text-paper transition hover:opacity-90"
            >
              跳转年份
            </button>
          </form>
        </div>

        {/* Proportional 4000-year Dynasty Ribbon */}
        <div className="mt-5 space-y-2">
          <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-subtle">
            {DYNASTY_SPANS.map((d) => {
              const widthPct = ((d.end - d.start) / totalSpan) * 100;
              const isCurrent = d.id === currentDynastySpan.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  title={`${d.shortName}（${formatYear(d.start)}—${formatYear(d.end)}，点击跳转）`}
                  onClick={() => jumpToYear(Math.round((d.start + d.end) / 2))}
                  style={{ width: `${widthPct}%`, backgroundColor: d.color }}
                  className={`h-full transition-opacity ${
                    isCurrent ? "opacity-100 ring-2 ring-inset ring-paper/80" : "opacity-55 hover:opacity-90"
                  }`}
                />
              );
            })}
          </div>

          <input
            type="range"
            min={-2070}
            max={1919}
            step={1}
            value={year}
            onChange={(e) => jumpToYear(Number(e.target.value))}
            aria-label="拖动年份滑块"
            className="w-full accent-[#c94a3d]"
          />

          <div className="flex items-center justify-between text-[10px] tabular-nums text-ink-muted">
            <span>公元前 2070（夏）</span>
            <span>公元 1 年（西汉末）</span>
            <span>公元 1000（北宋）</span>
            <span>公元 1919（五四）</span>
          </div>
        </div>

        {/* Quick Milestone Jumps */}
        <div className="mt-4 flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          {QUICK_YEARS.map((q) => (
            <button
              key={q.year}
              type="button"
              onClick={() => jumpToYear(q.year)}
              className={`shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] transition ${
                year === q.year
                  ? "bg-cinnabar font-semibold text-paper"
                  : "border border-border-warm bg-paper text-ink-secondary hover:border-cinnabar hover:text-cinnabar"
              }`}
            >
              {q.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3-Card Causal Chain Around This Year */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="font-serif-cn text-sm font-bold text-ink">
            这一时间点的前后因果串联
          </h3>
          <button
            type="button"
            onClick={() =>
              onExploreTopic(`${formatYear(year)}（${currentDynastyMeta.shortName}）中国与世界发生了什么`)
            }
            className="inline-flex items-center gap-1 text-xs font-medium text-cinnabar hover:underline"
          >
            <Sparkles className="h-3 w-3" />
            <span>让 DeepSeek 专讲这一年</span>
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { label: "← 此前铺垫", item: prevEv, highlight: false },
            { label: "● 当期 / 最近拐点", item: nearestEv, highlight: true },
            { label: "后续演变 →", item: nextEv, highlight: false },
          ].map(({ label, item, highlight }) =>
            item ? (
              <button
                key={label}
                type="button"
                onClick={() => onSelectEvent(item.ev)}
                className={`group flex flex-col justify-between rounded-xl border p-4 text-left transition ${
                  highlight
                    ? "border-cinnabar/70 bg-cinnabar-soft/40 hover:bg-cinnabar-soft/60"
                    : "border-border-warm bg-card/80 hover:border-cinnabar/60"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span
                      className={
                        highlight
                          ? "font-semibold text-cinnabar"
                          : "text-ink-muted"
                      }
                    >
                      {label}
                    </span>
                    <span className="tabular-nums text-ink-muted">
                      {item.ev.year.replace("公元", "")}
                    </span>
                  </div>
                  <div className="mt-1.5 font-serif-cn text-sm font-bold text-ink group-hover:text-cinnabar">
                    {item.ev.title}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-secondary">
                    {item.ev.oneLiner}
                  </p>
                </div>
                <div className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-cinnabar">
                  <span>进入精读</span>
                  <ArrowRight className="h-3 w-3 transition group-hover:translate-x-0.5" />
                </div>
              </button>
            ) : (
              <div
                key={label}
                className="flex items-center justify-center rounded-xl border border-dashed border-border-warm bg-card/30 p-4 text-xs text-ink-muted"
              >
                {label}（已是时间轴起点/终点）
              </div>
            )
          )}
        </div>
      </div>

      {/* Parallel World History for this Year */}
      {worldSync && (
        <div className="rounded-xl border border-jade/30 bg-jade-soft/50 px-4 py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-jade">
              <Globe2 className="h-3.5 w-3.5" />
              <span>同期世界坐标 · {worldSync.region}</span>
            </span>
            <span className="tabular-nums text-ink-muted">
              {worldSync.worldYear}
            </span>
          </div>
          <div className="mt-1 font-serif-cn text-sm font-bold text-ink">
            {worldSync.headline}
          </div>
          <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
            {worldSync.compare}
          </p>
        </div>
      )}

      {/* Alive Figures & Exact Ages in This Year */}
      <div className="space-y-3 rounded-2xl border border-border-warm bg-card/70 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Users className="h-4 w-4 text-cinnabar" />
            <h3 className="font-serif-cn text-sm font-bold text-ink">
              {formatYear(year)}，这些历史名人正值在世（{alivePersons.length} 位）
            </h3>
          </div>
          <span className="text-[11px] text-ink-muted">
            点击任意人物直达关系图谱与列传
          </span>
        </div>

        {alivePersons.length === 0 ? (
          <p className="text-xs text-ink-muted">
            该年份跨度较早或处于过渡空白期，暂无精确生卒年记录的在世名人。可拖动滑块至前后朝代高峰期查看同框名人。
          </p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {alivePersons.map((p) => (
              <button
                key={`${p.graphId}-${p.id}`}
                type="button"
                onClick={() => onOpenGraph(p.graphId, p.id)}
                className="group flex items-center justify-between gap-2 rounded-xl border border-border-warm bg-paper px-3 py-2.5 text-left transition hover:border-cinnabar/70"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-serif-cn text-sm font-bold text-ink group-hover:text-cinnabar">
                      {p.name}
                    </span>
                    <span className="rounded bg-cinnabar-soft px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-cinnabar">
                      {p.age === 0 ? "当年出生" : `${p.age} 岁`}
                    </span>
                  </div>
                  <div className="mt-0.5 truncate text-[11px] text-ink-muted">
                    {p.faction} · {p.title}
                  </div>
                </div>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-muted group-hover:text-cinnabar" />
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
