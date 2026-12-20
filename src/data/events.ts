import { HistoricalEvent } from "./types";
import { EARLY_EVENTS } from "./events-early";
import { THREE_KINGDOMS_EVENTS } from "./events-three-kingdoms";
import { MIDDLE_EVENTS } from "./events-middle";
import { LATE_EVENTS } from "./events-late";
import { SUPPLEMENT_ENTRIES } from "./events-supplement";
import { ALLUSION_ENTRIES } from "./events-allusions";
import { ALLUSION_ENTRIES_2 } from "./events-allusions-2";
import { MILESTONE_EVENTS_EARLY } from "./events-milestones-early";
import { MILESTONE_EVENTS_LATE } from "./events-milestones-late";

const DYNASTY_ORDER: Record<string, number> = {
  "shang-zhou": 1,
  "qin-han": 2,
  "three-kingdoms": 3,
  "jin-nanbei": 4,
  "sui-tang": 5,
  "song-yuan": 6,
  ming: 7,
  qing: 8,
};

// Tie-breaker order for events sharing the same start year
const SAME_YEAR_PRIORITY: Record<string, number> = {
  "spring-autumn-hegemons": 1,
  "shangyang-reform": 2,
  "chensheng-wuguang": 1,
  "chu-han": 2,
  "wangmang-xin": 1,
  "guangwu-donghan": 2,
  "guanyu-guagu": 1,
  "jingzhou-fall": 2,
  "caopi-jiupin": 1,
  "qibushi-caozhi": 2,
  "hongxi-sudden": 1,
  "fifteen-days": 2,
  "qing-ruguan-sanfan": 1,
  "kangqian-shengshi": 2,
  "wuxu-gengzi": 1,
  "xinhai-1911": 2,
};

function parseStartYear(yearStr: string): number {
  const isBC = yearStr.includes("前");
  const m = yearStr.match(/(\d{1,4})/);
  if (!m) return 0;
  const num = Number(m[1]);
  return isBC ? -num : num;
}

function buildSortedEvents(): HistoricalEvent[] {
  const all: HistoricalEvent[] = [
    ...EARLY_EVENTS,
    ...THREE_KINGDOMS_EVENTS,
    ...MIDDLE_EVENTS,
    ...LATE_EVENTS,
    ...SUPPLEMENT_ENTRIES.map((e) => e.event),
    ...ALLUSION_ENTRIES.map((e) => e.event),
    ...ALLUSION_ENTRIES_2.map((e) => e.event),
    ...MILESTONE_EVENTS_EARLY,
    ...MILESTONE_EVENTS_LATE,
  ];

  return all.sort((a, b) => {
    const da = DYNASTY_ORDER[a.dynastyId] ?? 99;
    const db = DYNASTY_ORDER[b.dynastyId] ?? 99;
    if (da !== db) return da - db;
    const ya = parseStartYear(a.year);
    const yb = parseStartYear(b.year);
    if (ya !== yb) return ya - yb;
    const pa = SAME_YEAR_PRIORITY[a.id] ?? 5;
    const pb = SAME_YEAR_PRIORITY[b.id] ?? 5;
    return pa - pb;
  });
}

export const EVENTS: HistoricalEvent[] = buildSortedEvents();

export function getEventById(id: string): HistoricalEvent | undefined {
  return EVENTS.find((e) => e.id === id);
}
