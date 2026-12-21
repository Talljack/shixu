"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import {
  ArrowRight,
  BookOpen,
  Network,
  Users,
  Sparkles,
  Quote,
  Search,
  Loader2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  GitBranch,
  X,
  Share2,
} from "lucide-react";
import { CHARACTER_GRAPHS } from "@/data/graphs";
import { findRelationPath, getInterestingPairs } from "@/lib/relation-path";
import { exportRelationChainCard } from "@/lib/share-card";
import type {
  CharacterGraphData,
  GraphEdge,
  GraphPerson,
  HistoricalEvent,
  RelationTone,
} from "@/data/types";
import {
  LinkedHistoryText,
  EntityLinkTarget,
  registerDynamicEntities,
} from "./LinkedHistoryText";

const CUSTOM_PERSONS_KEY = "shixu-custom-persons-v1";

interface CustomPersonEntry {
  graphId: string;
  person: GraphPerson;
  edge?: GraphEdge;
  edges?: GraphEdge[];
}

interface CharacterGraphProps {
  activeGraphId: string;
  focusedPersonId?: string | null;
  initialFaction?: string;
  initialSubView?: "graph" | "roster";
  eventsById: Map<string, HistoricalEvent>;
  onSelectGraph: (graphId: string) => void;
  onSelectPerson?: (personId: string | null) => void;
  onChangeFaction?: (faction: string) => void;
  onChangeSubView?: (view: "graph" | "roster") => void;
  onSelectEvent: (event: HistoricalEvent) => void;
  onNavigateEntity: (target: EntityLinkTarget) => void;
  onExploreTopic: (topic: string) => void;
  isGenerating?: boolean;
  generatingQuery?: string;
  cachedBioTitles?: string[];
}

const TONE_STYLE: Record<
  RelationTone,
  { stroke: string; label: string; dash?: string }
> = {
  family: { stroke: "#c48a3a", label: "血缘 / 传承" },
  ally: { stroke: "#3c947b", label: "同盟 / 君臣" },
  rival: { stroke: "#c94a3d", label: "死敌 / 争霸" },
  betray: { stroke: "#d9632c", label: "背刺 / 夺位", dash: "5 4" },
  mentor: { stroke: "#8a8073", label: "制度 / 回响", dash: "2 3" },
};

const FACTION_COLOR: Record<GraphPerson["factionColor"], string> = {
  cinnabar: "#c94a3d",
  jade: "#3c947b",
  amber: "#c48a3a",
  slate: "#7a7267",
  indigo: "#6366f1",
};

const GRAPH_SHORT_LABELS: Record<string, string> = {
  "graph-shang-zhou": "01 商周战国",
  "graph-qin-han": "02 秦汉",
  "graph-three-kingdoms": "03 三国",
  "graph-jin-nanbei": "04 魏晋南北朝",
  "graph-sui-tang": "05 隋唐",
  "graph-song-yuan": "06 宋元",
  "graph-ming": "07a 明初·两京",
  "graph-ming-jiajing": "07b 明·嘉靖万历",
  "graph-ming-late": "07c 明末风云",
  "graph-qing": "08a 清初·康乾",
  "graph-qing-late": "08b 晚清变局",
};

const CANVAS_W = 1040;
const CANVAS_H = 580;

export function CharacterGraph({
  activeGraphId,
  focusedPersonId,
  initialFaction = "ALL",
  initialSubView = "graph",
  eventsById,
  onSelectGraph,
  onSelectPerson,
  onChangeFaction,
  onChangeSubView,
  onSelectEvent,
  onNavigateEntity,
  onExploreTopic,
  isGenerating = false,
  generatingQuery = "",
  cachedBioTitles = [],
}: CharacterGraphProps) {
  const [customEntries, setCustomEntries] = useState<CustomPersonEntry[]>([]);
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(
    focusedPersonId || null
  );
  const [hoveredPersonId, setHoveredPersonId] = useState<string | null>(null);
  const [activeFaction, setActiveFaction] = useState<string>(initialFaction);
  const [subView, setSubView] = useState<"graph" | "roster">(initialSubView);
  const [personQuery, setPersonQuery] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupTarget, setLookupTarget] = useState("");
  const [lookupMsg, setLookupMsg] = useState<string | null>(null);

  // Relation chain (A -> B shortest path) state
  const [pathOpen, setPathOpen] = useState(false);
  const [pathFromId, setPathFromId] = useState<string>("");
  const [pathToId, setPathToId] = useState<string>("");

  // Interactive zoom, pan & node drag overrides
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragPositions, setDragPositions] = useState<
    Record<string, { x: number; y: number }>
  >({});
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const panStartRef = useRef<{
    clientX: number;
    clientY: number;
    panX: number;
    panY: number;
  } | null>(null);
  const [isPanning, setIsPanning] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (focusedPersonId) {
      setSelectedPersonId(focusedPersonId);
      setSubView("graph");
      setActiveFaction("ALL");
    }
  }, [focusedPersonId]);

  useEffect(() => {
    setActiveFaction(initialFaction);
  }, [initialFaction]);

  useEffect(() => {
    setSubView(initialSubView);
  }, [initialSubView]);

  useEffect(() => {
    if (customEntries.length > 0) {
      registerDynamicEntities([], customEntries);
    }
  }, [customEntries]);

  useEffect(() => {
    setDragPositions({});
    setZoom(1);
  }, [activeGraphId]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CUSTOM_PERSONS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setCustomEntries(parsed);
      }
    } catch {}

    fetch("/api/library")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.persons) && data.persons.length > 0) {
          setCustomEntries((prev) => {
            const seen = new Set<string>();
            const merged: CustomPersonEntry[] = [];
            for (const item of [...data.persons, ...prev]) {
              if (item?.person?.name && !seen.has(item.person.name)) {
                seen.add(item.person.name);
                merged.push(item);
              }
            }
            return merged;
          });
        }
      })
      .catch(() => {});
  }, []);

  const mergedGraphs: CharacterGraphData[] = useMemo(() => {
    return CHARACTER_GRAPHS.map((g) => {
      const extras = customEntries.filter((e) => e.graphId === g.id);
      if (extras.length === 0) return g;

      const placedNodes: GraphPerson[] = [...g.nodes];
      const extraEdges: GraphEdge[] = [];
      const seenEdgeKeys = new Set<string>(
        g.edges.map((e) => `${e.from}::${e.to}`)
      );

      const existingNames = new Set(g.nodes.map((n) => n.name));
      for (const entry of extras) {
        // Skip duplicate if curated graph already includes this figure
        if (existingNames.has(entry.person.name)) continue;
        existingNames.add(entry.person.name);

        let px = entry.person.x;
        let py = entry.person.y;
        const collides = (cx: number, cy: number) =>
          placedNodes.some(
            (n) => Math.abs(cx - n.x) < 12 && Math.abs(cy - n.y) < 11
          );

        if (collides(px, py) || px < 8 || px > 92 || py < 12 || py > 88) {
          let best = { x: 18, y: 86, minD: -1 };
          for (let gx = 10; gx <= 90; gx += 6) {
            for (let gy = 14; gy <= 86; gy += 6) {
              let minD = Infinity;
              for (const n of placedNodes) {
                const d = Math.hypot((gx - n.x) / 13, (gy - n.y) / 12);
                if (d < minD) minD = d;
              }
              if (minD > best.minD) best = { x: gx, y: gy, minD };
            }
          }
          px = best.x;
          py = best.y;
        }

        placedNodes.push({ ...entry.person, x: px, y: py });
        const rawEdges =
          Array.isArray(entry.edges) && entry.edges.length > 0
            ? entry.edges
            : entry.edge
              ? [entry.edge]
              : [];
        for (const ed of rawEdges) {
          const key = `${ed.from}::${ed.to}`;
          if (!seenEdgeKeys.has(key)) {
            seenEdgeKeys.add(key);
            extraEdges.push(ed);
          }
        }
      }

      return {
        ...g,
        nodes: placedNodes,
        edges: [...g.edges, ...extraEdges],
      };
    });
  }, [customEntries]);

  const graph: CharacterGraphData = useMemo(
    () =>
      mergedGraphs.find((g) => g.id === activeGraphId) || mergedGraphs[0],
    [mergedGraphs, activeGraphId]
  );

  const factionCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const n of graph.nodes) {
      map.set(n.faction, (map.get(n.faction) || 0) + 1);
    }
    return map;
  }, [graph]);

  // Visible nodes & edges: when a specific faction is selected, cleanly auto-layout THAT faction across the full canvas!
  const { visibleNodes, visibleEdges } = useMemo(() => {
    if (activeFaction === "ALL") {
      return { visibleNodes: graph.nodes, visibleEdges: graph.edges };
    }
    const members = graph.nodes.filter((n) => n.faction === activeFaction);
    const memberIds = new Set(members.map((m) => m.id));
    const internalEdges = graph.edges.filter(
      (e) => memberIds.has(e.from) && memberIds.has(e.to)
    );

    // Find hub leader (highest internal degree) to place near center
    const degree = new Map<string, number>();
    for (const e of internalEdges) {
      degree.set(e.from, (degree.get(e.from) || 0) + 1);
      degree.set(e.to, (degree.get(e.to) || 0) + 1);
    }
    const sorted = [...members].sort(
      (a, b) => (degree.get(b.id) || 0) - (degree.get(a.id) || 0)
    );

    const laidOut: GraphPerson[] = sorted.map((node, idx) => {
      if (sorted.length === 1) {
        return { ...node, x: 50, y: 48 };
      }
      if (idx === 0 && sorted.length >= 4) {
        return { ...node, x: 50, y: 48 };
      }
      const ringCount = sorted.length >= 4 ? sorted.length - 1 : sorted.length;
      const ringIdx = sorted.length >= 4 ? idx - 1 : idx;
      // Rotate 4-node ring by 45° so opposite nodes never align collinearly through center!
      const startAngle = ringCount === 4 ? -Math.PI / 4 : -Math.PI / 2;
      const angle = (ringIdx / ringCount) * Math.PI * 2 + startAngle;
      const rx = ringCount > 8 ? 38 : 34;
      const ry = ringCount > 8 ? 37 : 34;
      return {
        ...node,
        x: Math.round((50 + Math.cos(angle) * rx) * 10) / 10,
        y: Math.round((48 + Math.sin(angle) * ry) * 10) / 10,
      };
    });

    return { visibleNodes: laidOut, visibleEdges: internalEdges };
  }, [graph, activeFaction]);

  const activePerson = useMemo(() => {
    if (selectedPersonId) {
      const hit = visibleNodes.find((n) => n.id === selectedPersonId);
      if (hit) return hit;
    }
    return visibleNodes[0] || graph.nodes[0];
  }, [visibleNodes, graph, selectedPersonId]);

  const focusId = hoveredPersonId || activePerson.id;

  const nodesById = useMemo(() => {
    const map = new Map<string, GraphPerson>();
    for (const n of visibleNodes) {
      const override = dragPositions[n.id];
      map.set(n.id, override ? { ...n, x: override.x, y: override.y } : n);
    }
    return map;
  }, [visibleNodes, dragPositions]);

  const allNodesById = useMemo(() => {
    const map = new Map<string, GraphPerson>();
    for (const n of graph.nodes) map.set(n.id, n);
    return map;
  }, [graph]);

  const connectedEdges = useMemo(
    () =>
      graph.edges.filter(
        (e) => e.from === activePerson.id || e.to === activePerson.id
      ),
    [graph, activePerson]
  );

  const focusConnectedIds = useMemo(() => {
    const set = new Set<string>([focusId]);
    for (const e of visibleEdges) {
      if (e.from === focusId || e.to === focusId) {
        set.add(e.from);
        set.add(e.to);
      }
    }
    return set;
  }, [visibleEdges, focusId]);

  // Relation chain (AB path) calculation across full graph
  const interestingPairs = useMemo(
    () => getInterestingPairs(graph.nodes, graph.edges, 3),
    [graph]
  );

  const relationPath = useMemo(() => {
    if (!pathFromId || !pathToId || pathFromId === pathToId) return null;
    return findRelationPath(graph.nodes, graph.edges, pathFromId, pathToId);
  }, [graph, pathFromId, pathToId]);

  const pathNodeIdSet = useMemo(
    () => new Set(relationPath ? relationPath.nodeIds : []),
    [relationPath]
  );

  const pathEdgeKeySet = useMemo(() => {
    const set = new Set<string>();
    if (!relationPath) return set;
    for (const st of relationPath.steps) {
      set.add(`${st.edge.from}->${st.edge.to}`);
      set.add(`${st.edge.to}->${st.edge.from}`);
    }
    return set;
  }, [relationPath]);

  const relatedEvents = activePerson.eventIds
    .map((id) => eventsById.get(id))
    .filter((e): e is HistoricalEvent => Boolean(e));

  const filteredRoster = useMemo(() => {
    if (activeFaction === "ALL") return graph.nodes;
    return graph.nodes.filter((n) => n.faction === activeFaction);
  }, [graph, activeFaction]);

  const totalFiguresAllEras = useMemo(
    () => mergedGraphs.reduce((sum, g) => sum + g.nodes.length, 0),
    [mergedGraphs]
  );

  // Pointer drag handler for SVG nodes & canvas panning
  const handleSvgPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (draggingId) return;
    if (zoom <= 1 && e.pointerType !== "touch") return;
    panStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
    setIsPanning(true);
  };

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const vbW = CANVAS_W / zoom;
    const vbH = CANVAS_H / zoom;

    if (panStartRef.current) {
      const dxSvg = ((e.clientX - panStartRef.current.clientX) / rect.width) * vbW;
      const dySvg = ((e.clientY - panStartRef.current.clientY) / rect.height) * vbH;
      const maxPanX = Math.max(0, (CANVAS_W - vbW) / 2 + 60);
      const maxPanY = Math.max(0, (CANVAS_H - vbH) / 2 + 40);
      setPan({
        x: Math.max(-maxPanX, Math.min(maxPanX, panStartRef.current.panX - dxSvg)),
        y: Math.max(-maxPanY, Math.min(maxPanY, panStartRef.current.panY - dySvg)),
      });
      return;
    }

    if (!draggingId) return;
    const vbX = (CANVAS_W - vbW) / 2 + pan.x;
    const vbY = (CANVAS_H - vbH) / 2 + pan.y;
    const svgX = vbX + ((e.clientX - rect.left) / rect.width) * vbW;
    const svgY = vbY + ((e.clientY - rect.top) / rect.height) * vbH;
    const pctX = Math.max(6, Math.min(94, (svgX / CANVAS_W) * 100));
    const pctY = Math.max(10, Math.min(88, (svgY / CANVAS_H) * 100));
    setDragPositions((prev) => ({
      ...prev,
      [draggingId]: { x: pctX, y: pctY },
    }));
  };

  const handleSvgPointerUp = () => {
    setDraggingId(null);
    panStartRef.current = null;
    setIsPanning(false);
  };

  const handlePersonLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = personQuery.trim();
    if (!q || lookupLoading) return;
    setLookupMsg(null);

    for (const g of mergedGraphs) {
      const hit = g.nodes.find(
        (n) => n.name.includes(q) || q.includes(n.name)
      );
      if (hit) {
        onSelectGraph(g.id);
        setSelectedPersonId(hit.id);
        setActiveFaction("ALL");
        setPersonQuery("");
        setLookupMsg(
          `已定位到「${hit.name}」（${GRAPH_SHORT_LABELS[g.id] || g.title}）。`
        );
        return;
      }
    }

    setLookupLoading(true);
    setLookupTarget(q);
    try {
      const res = await fetch("/api/person", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: q }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLookupMsg(data.error || "未找到该人物词条。");
        return;
      }
      const entry: CustomPersonEntry = {
        graphId: data.graphId,
        person: data.person,
        edge: data.edge,
        edges: data.edges,
      };
      setCustomEntries((prev) => {
        const filtered = prev.filter(
          (item) => item.person.name !== entry.person.name
        );
        const next = [entry, ...filtered].slice(0, 80);
        try {
          localStorage.setItem(CUSTOM_PERSONS_KEY, JSON.stringify(next));
        } catch {}
        return next;
      });
      onSelectGraph(entry.graphId);
      setSelectedPersonId(entry.person.id);
      setActiveFaction("ALL");
      setPersonQuery("");
      setLookupMsg(
        data.cached
          ? `已从共享人物库秒开「${entry.person.name}」（${GRAPH_SHORT_LABELS[entry.graphId] || "对应朝代"}）。`
          : `已由 DeepSeek 生成「${entry.person.name}」列传并精准连线收录至 ${GRAPH_SHORT_LABELS[entry.graphId] || "对应朝代"} 图谱。`
      );
    } catch {
      setLookupMsg("检索失败，请检查网络连接或本地服务状态。");
    } finally {
      setLookupLoading(false);
      setLookupTarget("");
    }
  };

  const vbW = CANVAS_W / zoom;
  const vbH = CANVAS_H / zoom;
  const vbX = (CANVAS_W - vbW) / 2 + pan.x;
  const vbY = (CANVAS_H - vbH) / 2 + pan.y;

  return (
    <div className="space-y-6">
      {/* Header & 11-Era Chronological Strip */}
      <header className="space-y-4 border-b border-border-warm pb-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs font-medium tracking-[0.18em] text-cinnabar">
              中国历史人物图谱与列传 · 共收录 {totalFiguresAllEras} 位核心名人
            </div>
            <h1 className="mt-1 font-serif-cn text-2xl font-bold text-ink sm:text-3xl">
              {graph.title}
            </h1>
            <p className="mt-1.5 text-sm text-ink-secondary">
              {graph.subtitle} · 典籍依据：{graph.sourceBook}
            </p>
          </div>

          <div className="inline-flex rounded-xl border border-border-warm bg-card p-1">
            <button
              type="button"
              onClick={() => {
                setSubView("graph");
                onChangeSubView?.("graph");
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                subView === "graph"
                  ? "bg-ink text-paper"
                  : "text-ink-secondary hover:text-ink"
              }`}
            >
              <Network className="h-3.5 w-3.5" />
              <span>关系连接图</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSubView("roster");
                onChangeSubView?.("roster");
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                subView === "roster"
                  ? "bg-ink text-paper"
                  : "text-ink-secondary hover:text-ink"
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              <span>本朝人物志 ({graph.nodes.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPathOpen((v) => !v);
                setSubView("graph");
                onChangeSubView?.("graph");
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                pathOpen || relationPath
                  ? "bg-cinnabar text-paper"
                  : "text-ink-secondary hover:text-ink"
              }`}
            >
              <GitBranch className="h-3.5 w-3.5" />
              <span>关系链</span>
            </button>
          </div>
        </div>

        {/* Era Tabs (Single-row swipeable on small screens, wrapped on desktop) */}
        <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
          {mergedGraphs.map((item) => {
            const selected = item.id === graph.id;
            const shortName =
              GRAPH_SHORT_LABELS[item.id] || item.title.split("·")[0].trim();
            return (
              <button
                key={item.id}
                type="button"
                  onClick={() => {
                    onSelectGraph(item.id);
                    setSelectedPersonId(null);
                    setActiveFaction("ALL");
                    setPathFromId("");
                    setPathToId("");
                    setZoom(1);
                    setPan({ x: 0, y: 0 });
                  }}
                className={`shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                  selected
                    ? "bg-cinnabar text-paper"
                    : "border border-border-warm bg-card text-ink-secondary hover:border-cinnabar/60 hover:text-ink"
                }`}
              >
                {shortName}
                <span className="ml-1 opacity-70">({item.nodes.length})</span>
              </button>
            );
          })}
        </div>

        {/* Faction Filter + Arbitrary Person Search */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="mr-1 text-ink-muted">阵营聚焦：</span>
            <button
              type="button"
              onClick={() => {
                setActiveFaction("ALL");
                onChangeFaction?.("ALL");
                setDragPositions({});
              }}
              className={`rounded-md px-2.5 py-1 transition ${
                activeFaction === "ALL"
                  ? "bg-subtle font-semibold text-ink"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              全部 ({graph.nodes.length})
            </button>
            {Array.from(factionCounts.entries()).map(([fac, count]) => (
              <button
                key={fac}
                type="button"
                onClick={() => {
                  setActiveFaction(fac);
                  onChangeFaction?.(fac);
                  setDragPositions({});
                  setSelectedPersonId(null);
                }}
                className={`rounded-md px-2.5 py-1 transition ${
                  activeFaction === fac
                    ? "bg-cinnabar text-paper font-semibold"
                    : "border border-border-warm bg-card text-ink-secondary hover:border-cinnabar/60 hover:text-ink"
                }`}
              >
                {fac} ({count})
              </button>
            ))}
          </div>

          <form
            onSubmit={handlePersonLookup}
            className="flex w-full items-center gap-1.5 sm:w-auto"
          >
            <div className="relative min-w-0 flex-1 sm:flex-none">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
              <input
                type="text"
                value={personQuery}
                onChange={(e) => setPersonQuery(e.target.value)}
                placeholder="搜任意历史名人连线入图（如：杨修、貂蝉）"
                className="w-full rounded-lg border border-border-warm bg-card py-1.5 pl-8 pr-3 text-xs text-ink placeholder:text-ink-muted focus:border-cinnabar focus:outline-none sm:w-80"
              />
            </div>
            <button
              type="submit"
              disabled={!personQuery.trim() || lookupLoading}
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-ink px-3 text-xs font-medium text-paper transition hover:opacity-90 disabled:opacity-40"
            >
              {lookupLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <span>查找入图</span>
              )}
            </button>
          </form>
        </div>

        {lookupLoading && (
          <div className="flex items-center gap-2 rounded-lg border border-cinnabar/35 bg-cinnabar-soft px-3 py-2 text-xs text-ink">
            <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-cinnabar" />
            <span>
              正在通过 DeepSeek 为「<strong>{lookupTarget}</strong>」撰写生平列传并匹配本朝真实历史关系…
            </span>
          </div>
        )}

        {!lookupLoading && lookupMsg && (
          <div className="text-xs text-jade">{lookupMsg}</div>
        )}
      </header>

      {/* Relation Chain (A -> B Path Finder) Bar */}
      {subView === "graph" && pathOpen && (
        <section className="space-y-3 rounded-2xl border border-cinnabar/35 bg-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-cinnabar">
              <GitBranch className="h-3.5 w-3.5" />
              <span>人物关系链追踪（选任意两人，秒算最短真实历史关系）</span>
            </div>
            {(pathFromId || pathToId) && (
              <button
                type="button"
                onClick={() => {
                  setPathFromId("");
                  setPathToId("");
                }}
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-ink-muted hover:bg-subtle hover:text-ink"
              >
                <X className="h-3 w-3" />
                <span>清除路径</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="选择起点人物"
              value={pathFromId}
              onChange={(e) => {
                setPathFromId(e.target.value);
                setActiveFaction("ALL");
              }}
              className="rounded-lg border border-border-warm bg-paper px-2.5 py-1.5 text-xs text-ink focus:border-cinnabar focus:outline-none"
            >
              <option value="">选择人物 A…</option>
              {graph.nodes.map((n) => (
                <option key={`from-${n.id}`} value={n.id}>
                  {n.name}（{n.faction}）
                </option>
              ))}
            </select>

            <span className="text-xs font-semibold text-ink-muted">↔</span>

            <select
              aria-label="选择终点人物"
              value={pathToId}
              onChange={(e) => {
                setPathToId(e.target.value);
                setActiveFaction("ALL");
              }}
              className="rounded-lg border border-border-warm bg-paper px-2.5 py-1.5 text-xs text-ink focus:border-cinnabar focus:outline-none"
            >
              <option value="">选择人物 B…</option>
              {graph.nodes.map((n) => (
                <option key={`to-${n.id}`} value={n.id}>
                  {n.name}（{n.faction}）
                </option>
              ))}
            </select>

            {interestingPairs.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="text-ink-muted">试试：</span>
                {interestingPairs.map((pair) => (
                  <button
                    key={`${pair.from.id}-${pair.to.id}`}
                    type="button"
                    onClick={() => {
                      setActiveFaction("ALL");
                      setPathFromId(pair.from.id);
                      setPathToId(pair.to.id);
                      setSelectedPersonId(pair.from.id);
                    }}
                    className="rounded-full border border-border-warm bg-paper px-2.5 py-1 text-ink-secondary transition hover:border-cinnabar hover:text-cinnabar"
                  >
                    {pair.from.name} ↔ {pair.to.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {pathFromId && pathToId && (
            <div className="rounded-xl border border-border-warm bg-paper/80 px-3.5 py-2.5">
              {relationPath ? (
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-[11px] font-medium text-jade">
                      已打通 {relationPath.steps.length} 步真实关系链（图谱已同步高亮，点击任意人名读列传）：
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        exportRelationChainCard(graph.title, relationPath.steps)
                      }
                      aria-label="导出关系链海报 PNG"
                      title="导出 1080×1440 宣纸关系链海报"
                      className="inline-flex items-center gap-1 rounded-md border border-cinnabar/40 bg-cinnabar-soft px-2 py-0.5 text-[11px] font-medium text-cinnabar transition hover:bg-cinnabar hover:text-paper"
                    >
                      <Share2 className="h-3 w-3" />
                      <span>导出海报</span>
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    {relationPath.steps.map((step, i) => (
                      <div key={`${step.from.id}-${step.to.id}`} className="inline-flex items-center gap-1.5">
                        {i === 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPersonId(step.from.id);
                              onSelectPerson?.(step.from.id);
                            }}
                            className="rounded-md bg-cinnabar px-2 py-0.5 font-semibold text-paper"
                          >
                            {step.from.name}
                          </button>
                        )}
                        <span className="rounded-full border border-border-warm bg-card px-2 py-0.5 text-[10px] text-ink-secondary">
                          {step.edge.label}
                        </span>
                        <ArrowRight className="h-3 w-3 text-ink-muted" />
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedPersonId(step.to.id);
                            onSelectPerson?.(step.to.id);
                          }}
                          className={`rounded-md px-2 py-0.5 font-semibold transition ${
                            i === relationPath.steps.length - 1
                              ? "bg-cinnabar text-paper"
                              : "border border-border-warm bg-card text-ink hover:border-cinnabar hover:text-cinnabar"
                          }`}
                        >
                          {step.to.name}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : pathFromId === pathToId ? (
                <div className="text-xs text-ink-muted">请选择两位不同的历史人物。</div>
              ) : (
                <div className="text-xs text-ink-muted">
                  这两位人物在本朝图谱中暂无直接或间接连线。
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* SUBVIEW 1: Interactive Seal-Medallion Graph + Balanced Editorial Biography */}
      {subView === "graph" ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(340px,0.95fr)]">
          <div className="min-w-0 space-y-3">
            <div className="relative overflow-hidden rounded-2xl border border-border-warm bg-card">
              {/* Floating Zoom / Reset Controls */}
              <div className="absolute right-3 top-3 z-10 flex items-center gap-1 rounded-xl border border-border-warm bg-paper/90 p-1 backdrop-blur-xs">
                <button
                  type="button"
                  aria-label="放大图谱"
                  title="放大"
                  onClick={() => {
                    setZoom((z) => {
                      const next = Math.min(2.2, +(z + 0.25).toFixed(2));
                      return next;
                    });
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-ink-secondary transition hover:bg-subtle hover:text-ink"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="缩小图谱"
                  title="缩小"
                  onClick={() => {
                    setZoom((z) => {
                      const next = Math.max(1, +(z - 0.25).toFixed(2));
                      if (next <= 1) setPan({ x: 0, y: 0 });
                      return next;
                    });
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-ink-secondary transition hover:bg-subtle hover:text-ink"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="复位画布与节点位置"
                  title="复位全景"
                  onClick={() => {
                    setZoom(1);
                    setPan({ x: 0, y: 0 });
                    setDragPositions({});
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-ink-secondary transition hover:bg-subtle hover:text-ink"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="overflow-hidden p-1.5 sm:p-2">
                <svg
                  ref={svgRef}
                  viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
                  preserveAspectRatio="xMidYMid meet"
                  onPointerDown={handleSvgPointerDown}
                  onPointerMove={handleSvgPointerMove}
                  onPointerUp={handleSvgPointerUp}
                  onPointerCancel={handleSvgPointerUp}
                  onPointerLeave={handleSvgPointerUp}
                  className={`h-auto w-full select-none ${
                    zoom > 1 ? (isPanning ? "cursor-grabbing touch-none" : "cursor-grab touch-none") : "touch-pan-y"
                  }`}
                  role="img"
                  aria-label={graph.title}
                >
                  {/* Subtle dot grid pattern */}
                  <defs>
                    <pattern
                      id="shixu-grid"
                      width="32"
                      height="32"
                      patternUnits="userSpaceOnUse"
                    >
                      <circle
                        cx="1.5"
                        cy="1.5"
                        r="1"
                        fill="var(--border-warm)"
                        opacity="0.45"
                      />
                    </pattern>
                  </defs>
                  <rect
                    x={0}
                    y={0}
                    width={CANVAS_W}
                    height={CANVAS_H}
                    fill="url(#shixu-grid)"
                  />

                  {/* Layer 1: Background Edges */}
                  {visibleEdges.map((edge, idx) => {
                    const from = nodesById.get(edge.from);
                    const to = nodesById.get(edge.to);
                    if (!from || !to) return null;
                    const isHighlighted = relationPath
                      ? pathEdgeKeySet.has(`${edge.from}->${edge.to}`)
                      : edge.from === focusId || edge.to === focusId;
                    if (isHighlighted) return null;

                    const x1 = (from.x / 100) * CANVAS_W;
                    const y1 = (from.y / 100) * CANVAS_H;
                    const x2 = (to.x / 100) * CANVAS_W;
                    const y2 = (to.y / 100) * CANVAS_H;
                    const mx = (x1 + x2) / 2;
                    const my = (y1 + y2) / 2;
                    const dx = x2 - x1;
                    const dy = y2 - y1;
                    const dist = Math.hypot(dx, dy) || 1;
                    const bend = idx % 2 === 0 ? 22 : -22;
                    const cx = mx - (dy / dist) * bend;
                    const cy = my + (dx / dist) * bend;

                    return (
                      <path
                        key={`bg-${edge.from}-${edge.to}-${idx}`}
                        d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`}
                        fill="none"
                        stroke="var(--ink-muted)"
                        strokeWidth={1.2}
                        opacity={relationPath ? 0.16 : 0.32}
                      />
                    );
                  })}

                  {/* Layer 2: Highlighted Edge Curves */}
                  {visibleEdges.map((edge, idx) => {
                    const from = nodesById.get(edge.from);
                    const to = nodesById.get(edge.to);
                    if (!from || !to) return null;
                    const isHighlighted = relationPath
                      ? pathEdgeKeySet.has(`${edge.from}->${edge.to}`)
                      : edge.from === focusId || edge.to === focusId;
                    if (!isHighlighted) return null;

                    const x1 = (from.x / 100) * CANVAS_W;
                    const y1 = (from.y / 100) * CANVAS_H;
                    const x2 = (to.x / 100) * CANVAS_W;
                    const y2 = (to.y / 100) * CANVAS_H;
                    const mx = (x1 + x2) / 2;
                    const my = (y1 + y2) / 2;
                    const dx = x2 - x1;
                    const dy = y2 - y1;
                    const dist = Math.hypot(dx, dy) || 1;
                    const bend = idx % 2 === 0 ? 26 : -26;
                    const cx = mx - (dy / dist) * bend;
                    const cy = my + (dx / dist) * bend;
                    const style = TONE_STYLE[edge.tone];

                    return (
                      <path
                        key={`fg-line-${edge.from}-${edge.to}-${idx}`}
                        d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`}
                        fill="none"
                        stroke={relationPath ? "#c94a3d" : style.stroke}
                        strokeWidth={relationPath ? 3.2 : 2.5}
                        strokeDasharray={style.dash}
                      />
                    );
                  })}

                  {/* Layer 3: Seal-Medallion Person Nodes (Draggable!) */}
                  {visibleNodes.map((rawNode) => {
                    const node = nodesById.get(rawNode.id) || rawNode;
                    const cx = (node.x / 100) * CANVAS_W;
                    const cy = (node.y / 100) * CANVAS_H;
                    const isOnPath = pathNodeIdSet.has(node.id);
                    const isSelected = node.id === activePerson.id;
                    const isConnected = relationPath
                      ? isOnPath
                      : focusConnectedIds.has(node.id);
                    const accent = FACTION_COLOR[node.factionColor];
                    const opacity = relationPath
                      ? isOnPath
                        ? 1
                        : 0.3
                      : isConnected
                        ? 1
                        : 0.78;
                    const emblem = node.name.slice(0, 1);

                    return (
                      <g
                        key={node.id}
                        transform={`translate(${cx}, ${cy})`}
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          setSelectedPersonId(node.id);
                          onSelectPerson?.(node.id);
                          if (e.pointerType !== "touch") {
                            setDraggingId(node.id);
                          }
                        }}
                        onMouseEnter={() => setHoveredPersonId(node.id)}
                        onMouseLeave={() => setHoveredPersonId(null)}
                        className="cursor-grab active:cursor-grabbing transition-opacity duration-150"
                        opacity={opacity}
                      >
                        {(isSelected || isOnPath) && (
                          <circle
                            r={29}
                            fill="none"
                            stroke={isOnPath ? "#c94a3d" : accent}
                            strokeWidth={isOnPath ? 2 : 1.6}
                            strokeDasharray="3 3"
                            opacity={0.85}
                          />
                        )}
                        <circle
                          r={23}
                          fill={isSelected ? accent : "var(--bg-paper)"}
                          stroke={accent}
                          strokeWidth={isSelected ? 2.4 : 1.6}
                        />
                        <text
                          x={0}
                          y={6}
                          textAnchor="middle"
                          fontSize="16"
                          fontWeight="700"
                          className="font-serif-cn"
                          fill={isSelected ? "#fffdf9" : accent}
                        >
                          {emblem}
                        </text>

                        {/* Crisp Name Pill Underneath */}
                        <rect
                          x={-(node.name.length * 6.5 + 10)}
                          y={26}
                          width={node.name.length * 13 + 20}
                          height={21}
                          rx={6}
                          fill="var(--bg-paper)"
                          stroke={isSelected ? accent : "var(--border-warm)"}
                          strokeWidth={isSelected ? 1.2 : 0.8}
                        />
                        <text
                          x={0}
                          y={40}
                          textAnchor="middle"
                          fontSize="11.5"
                          fontWeight="700"
                          fill="var(--ink-primary)"
                        >
                          {node.name}
                        </text>
                      </g>
                    );
                  })}

                  {/* Layer 4: Highlighted Edge Label Pills (Always Topmost, Collision-Free!) */}
                  {(() => {
                    const placedRects: { x: number; y: number; w: number; h: number }[] = [];
                    return visibleEdges.map((edge, idx) => {
                      const from = nodesById.get(edge.from);
                      const to = nodesById.get(edge.to);
                      if (!from || !to) return null;
                      const isHighlighted = relationPath
                        ? pathEdgeKeySet.has(`${edge.from}->${edge.to}`)
                        : edge.from === focusId || edge.to === focusId;
                      if (!isHighlighted) return null;

                      const x1 = (from.x / 100) * CANVAS_W;
                      const y1 = (from.y / 100) * CANVAS_H;
                      const x2 = (to.x / 100) * CANVAS_W;
                      const y2 = (to.y / 100) * CANVAS_H;
                      const mx = (x1 + x2) / 2;
                      const my = (y1 + y2) / 2;
                      const dx = x2 - x1;
                      const dy = y2 - y1;
                      const dist = Math.hypot(dx, dy) || 1;
                      const bend = idx % 2 === 0 ? 26 : -26;
                      const cx = mx - (dy / dist) * bend;
                      const cy = my + (dx / dist) * bend;

                      // Bias label slightly toward the non-focused end so hub labels spread apart naturally
                      const t = edge.from === focusId ? 0.58 : 0.42;
                      const mt = 1 - t;
                      const lx = mt * mt * x1 + 2 * mt * t * cx + t * t * x2;
                      const ly = mt * mt * y1 + 2 * mt * t * cy + t * t * y2;
                      const style = TONE_STYLE[edge.tone];
                      const pillW = edge.label.length * 10.6 + 16;
                      const pillH = 22;

                      // 2D bounding-box collision guard: never stack two label pills on top of each other
                      const overlaps = placedRects.some(
                        (r) =>
                          Math.abs(lx - r.x) < (pillW + r.w) / 2 + 4 &&
                          Math.abs(ly - r.y) < (pillH + r.h) / 2 + 3
                      );
                      if (overlaps) return null;
                      placedRects.push({ x: lx, y: ly, w: pillW, h: pillH });

                      return (
                        <g
                          key={`fg-lbl-${edge.from}-${edge.to}-${idx}`}
                          className="pointer-events-none"
                        >
                          <rect
                            x={lx - pillW / 2}
                            y={ly - pillH / 2}
                            width={pillW}
                            height={pillH}
                            rx={11}
                            fill="var(--bg-paper)"
                            stroke={style.stroke}
                            strokeWidth={1.15}
                          />
                          <text
                            x={lx}
                            y={ly + 3.5}
                            textAnchor="middle"
                            fontSize="10.5"
                            fontWeight="600"
                            fill={style.stroke}
                          >
                            {edge.label}
                          </text>
                        </g>
                      );
                    });
                  })()}
                </svg>
              </div>
            </div>

            {/* Mobile Quick Person Selector Strip (effortless tapping on small screens) */}
            <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 lg:hidden">
              {visibleNodes.map((n) => {
                const selected = n.id === activePerson.id;
                return (
                  <button
                    key={`quick-${n.id}`}
                    type="button"
                    onClick={() => {
                      setSelectedPersonId(n.id);
                      onSelectPerson?.(n.id);
                    }}
                    className={`shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium transition ${
                      selected
                        ? "bg-cinnabar text-paper shadow-xs"
                        : "border border-border-warm bg-card text-ink-secondary hover:border-cinnabar/60 hover:text-ink"
                    }`}
                  >
                    {n.name}
                  </button>
                );
              })}
            </div>

            {/* Quiet Legend */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-ink-muted">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <span className="hidden sm:inline">悬停预览 · 点击锁定 · 放大后可拖动画布平移</span>
                <span className="sm:hidden">点图谱或下方人名切换 · 点「+」放大后可拖动平移</span>
                {(Object.keys(TONE_STYLE) as RelationTone[]).map((tone) => {
                  const style = TONE_STYLE[tone];
                  return (
                    <span
                      key={tone}
                      className="inline-flex items-center gap-1.5"
                    >
                      <svg width="16" height="6" aria-hidden="true">
                        <line
                          x1="0"
                          y1="3"
                          x2="16"
                          y2="3"
                          stroke={style.stroke}
                          strokeWidth="2"
                          strokeDasharray={style.dash}
                        />
                      </svg>
                      <span>{style.label}</span>
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Spacious Editorial Biography Panel */}
          <aside className="space-y-4 rounded-2xl border border-border-warm bg-card p-6 lg:self-start">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-cinnabar">
                  {activePerson.faction} · {activePerson.title}
                </span>
                <span className="tabular-nums text-ink-muted">
                  {activePerson.lifespan}
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <h2 className="font-serif-cn text-2xl font-bold text-ink">
                  {activePerson.name}
                </h2>
                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={() => onExploreTopic(activePerson.name)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-cinnabar/40 bg-cinnabar-soft px-2.5 py-1 text-xs font-medium text-cinnabar transition hover:bg-cinnabar hover:text-paper disabled:cursor-wait disabled:opacity-70"
                >
                  {isGenerating &&
                  generatingQuery ===
                    activePerson.name.split(/[/（(]/)[0].trim() ? (
                    <>
                      <Loader2 className="h-3 w-3 animate-spin" />
                      <span>生成中…</span>
                    </>
                  ) : cachedBioTitles.some((t) =>
                      t.includes(activePerson.name.split(/[/（(]/)[0].trim())
                    ) ? (
                    <>
                      <Sparkles className="h-3 w-3" />
                      <span>深度长文 · 秒开</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3 w-3" />
                      <span>读深度长文</span>
                    </>
                  )}
                </button>
              </div>
              <p className="mt-3 text-sm leading-[1.85] text-ink/90">
                <LinkedHistoryText
                  text={activePerson.bio}
                  excludeId={activePerson.id}
                  excludeName={activePerson.name}
                  onNavigateEntity={onNavigateEntity}
                />
              </p>
            </div>

            {activePerson.highlights.length > 0 && (
              <div className="space-y-1.5 border-t border-border-warm pt-4">
                <div className="text-[11px] font-semibold tracking-wider text-ink-muted">
                  一生高光 / 代表功业
                </div>
                <ul className="space-y-1.5 text-xs leading-relaxed text-ink-secondary">
                  {activePerson.highlights.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cinnabar/70" />
                      <span>
                        <LinkedHistoryText
                          text={item}
                          excludeId={activePerson.id}
                          excludeName={activePerson.name}
                          onNavigateEntity={onNavigateEntity}
                        />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {activePerson.quote && (
              <div className="rounded-r-xl border-l-2 border-cinnabar bg-paper px-3.5 py-2.5">
                <div className="flex items-start gap-1.5 font-serif-cn text-xs leading-relaxed text-ink">
                  <Quote className="mt-0.5 h-3 w-3 shrink-0 text-cinnabar" />
                  <span>{activePerson.quote}</span>
                </div>
              </div>
            )}

            {activePerson.impression && (
              <div className="rounded-xl border border-border-warm bg-paper px-3.5 py-2.5">
                <div className="flex items-center gap-1 text-[11px] font-semibold text-amber-seal">
                  <Sparkles className="h-3 w-3" />
                  <span>正史 vs 民间立体印象</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                  <LinkedHistoryText
                    text={activePerson.impression}
                    excludeId={activePerson.id}
                    excludeName={activePerson.name}
                    onNavigateEntity={onNavigateEntity}
                  />
                </p>
              </div>
            )}

            <div className="space-y-2 border-t border-border-warm pt-4">
              <div className="text-[11px] font-semibold tracking-wider text-ink-muted">
                直接人物关系（{connectedEdges.length}）
              </div>
              <div className="space-y-2">
                {connectedEdges.map((edge, i) => {
                  const otherId =
                    edge.from === activePerson.id ? edge.to : edge.from;
                  const other = allNodesById.get(otherId);
                  if (!other) return null;
                  return (
                    <button
                      key={`${otherId}-${i}`}
                      type="button"
                      onClick={() => {
                        if (
                          activeFaction !== "ALL" &&
                          other.faction !== activeFaction
                        ) {
                          setActiveFaction("ALL");
                        }
                        setSelectedPersonId(other.id);
                      }}
                      className="w-full rounded-xl border border-border-warm bg-paper px-3 py-2 text-left transition hover:border-cinnabar/60"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-ink">
                          ↔ {other.name}
                        </span>
                        <span className="text-[11px] font-medium text-cinnabar">
                          {edge.label}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] leading-relaxed text-ink-secondary">
                        {edge.detail}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {relatedEvents.length > 0 && (
              <div className="space-y-1.5 border-t border-border-warm pt-4">
                <div className="flex items-center gap-1 text-[11px] font-semibold tracking-wider text-ink-muted">
                  <BookOpen className="h-3 w-3" />
                  <span>读他参与的历史事件</span>
                </div>
                <div className="space-y-1.5">
                  {relatedEvents.map((ev) => (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => onSelectEvent(ev)}
                      className="flex w-full items-center justify-between rounded-lg border border-border-warm bg-paper px-3 py-2 text-left text-xs font-medium text-ink transition hover:border-cinnabar hover:text-cinnabar"
                    >
                      <span className="truncate">{ev.title}</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      ) : (
        /* SUBVIEW 2: Dynasty Biography Roster Wall */
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredRoster.map((person) => {
            const pEvents = person.eventIds
              .map((id) => eventsById.get(id))
              .filter((e): e is HistoricalEvent => Boolean(e));
            return (
              <article
                key={person.id}
                className="flex flex-col justify-between rounded-2xl border border-border-warm bg-card p-5"
              >
                <div className="space-y-2.5">
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-semibold text-cinnabar">
                      {person.faction}
                    </span>
                    <span className="tabular-nums text-ink-muted">
                      {person.lifespan}
                    </span>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPersonId(person.id);
                        setSubView("graph");
                      }}
                      className="text-left font-serif-cn text-xl font-bold text-ink transition hover:text-cinnabar"
                    >
                      {person.name}
                    </button>
                    <div className="text-xs text-ink-muted">{person.title}</div>
                  </div>
                  <p className="text-xs leading-[1.8] text-ink-secondary">
                    <LinkedHistoryText
                      text={person.bio}
                      excludeId={person.id}
                      excludeName={person.name}
                      onNavigateEntity={onNavigateEntity}
                    />
                  </p>
                  {person.quote && (
                    <p className="border-l-2 border-cinnabar/70 pl-2.5 font-serif-cn text-xs text-ink">
                      {person.quote}
                    </p>
                  )}
                  {person.impression && (
                    <p className="rounded-lg bg-paper px-2.5 py-2 text-[11px] leading-relaxed text-ink-muted">
                      <strong className="text-amber-seal">立体印象：</strong>
                      <LinkedHistoryText
                        text={person.impression}
                        excludeId={person.id}
                        excludeName={person.name}
                        onNavigateEntity={onNavigateEntity}
                      />
                    </p>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border-warm pt-3">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPersonId(person.id);
                        setSubView("graph");
                      }}
                      className="inline-flex items-center gap-1 text-xs font-medium text-cinnabar hover:underline"
                    >
                      <Network className="h-3.5 w-3.5" />
                      <span>关系图</span>
                    </button>
                    <button
                      type="button"
                      disabled={isGenerating}
                      onClick={() => onExploreTopic(person.name)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-jade hover:underline disabled:cursor-wait disabled:opacity-60"
                    >
                      {isGenerating &&
                      generatingQuery === person.name.split(/[/（(]/)[0].trim() ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>生成中…</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>深度长文</span>
                        </>
                      )}
                    </button>
                  </div>
                  {pEvents[0] && (
                    <button
                      type="button"
                      onClick={() => onSelectEvent(pEvents[0])}
                      className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-ink"
                    >
                      <span>{pEvents[0].title}</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
