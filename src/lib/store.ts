import { promises as fs } from "node:fs";
import path from "node:path";
import type {
  CompanionPack,
  GraphEdge,
  GraphPerson,
  HistoricalEvent,
} from "@/data/types";

export interface StoredPersonEntry {
  graphId: string;
  person: GraphPerson;
  edge?: GraphEdge;
  edges?: GraphEdge[];
  createdAt: string;
}

export interface TranslatedEventContent {
  title: string;
  eraLabel: string;
  oneLiner: string;
  location: string;
  prevReason: string;
  nextImpact: string;
  plainSummary: string[];
  layers: {
    official: { title: string; content: string; source: string };
    romance: { title: string; content: string; source: string };
    anecdote: { title: string; content: string; source: string };
  };
  idioms: { phrase: string; explanation: string }[];
  translatedAt: string;
}

export interface StoredLibrary {
  events: HistoricalEvent[];
  persons: StoredPersonEntry[];
  packs: CompanionPack[];
  translations?: Record<string, TranslatedEventContent>;
}

const DATA_DIR = path.join(process.cwd(), "data");
const REPO_STORE_FILE = path.join(DATA_DIR, "generated-library.json");
const TMP_STORE_FILE = "/tmp/shixu-generated-library.json";
const IS_SERVERLESS = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const UPSTASH_URL = process.env.UPSTASH_REDIS_REST_URL?.replace(/\/$/, "");
const UPSTASH_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;
const UPSTASH_KEY = "shixu:generated-library:v1";

let memoryCache: StoredLibrary | null = null;

async function readFromUpstash(): Promise<StoredLibrary | null> {
  if (!UPSTASH_URL || !UPSTASH_TOKEN) return null;
  try {
    const res = await fetch(`${UPSTASH_URL}/get/${encodeURIComponent(UPSTASH_KEY)}`, {
      headers: { Authorization: `Bearer ${UPSTASH_TOKEN}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { result?: string | null };
    if (!data.result) return null;
    const parsed = JSON.parse(data.result) as Partial<StoredLibrary>;
    return {
      events: Array.isArray(parsed.events) ? parsed.events : [],
      persons: Array.isArray(parsed.persons) ? parsed.persons : [],
      packs: Array.isArray(parsed.packs) ? parsed.packs : [],
      translations:
        parsed.translations && typeof parsed.translations === "object"
          ? parsed.translations
          : {},
    };
  } catch {
    return null;
  }
}

async function writeToUpstash(lib: StoredLibrary): Promise<boolean> {
  if (!UPSTASH_URL || !UPSTASH_TOKEN) return false;
  try {
    const res = await fetch(`${UPSTASH_URL}/set/${encodeURIComponent(UPSTASH_KEY)}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${UPSTASH_TOKEN}`,
        "Content-Type": "text/plain",
      },
      body: JSON.stringify(lib),
    });
    return res.ok;
  } catch {
    return false;
  }
}

const EMPTY_LIBRARY: StoredLibrary = {
  events: [],
  persons: [],
  packs: [],
};

// In-process serialized write queue to prevent concurrent read-modify-write races
let writeQueue: Promise<unknown> = Promise.resolve();

function withWriteLock<T>(fn: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(fn, fn);
  writeQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

function normalizeKey(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[《》「」『』""''·\s]/g, "");
}

export async function readLibrary(): Promise<StoredLibrary> {
  if (UPSTASH_URL && UPSTASH_TOKEN) {
    const remote = await readFromUpstash();
    if (remote) {
      memoryCache = remote;
      return remote;
    }
  }
  if (memoryCache) return memoryCache;

  const candidates = IS_SERVERLESS
    ? [TMP_STORE_FILE, REPO_STORE_FILE]
    : [REPO_STORE_FILE, TMP_STORE_FILE];

  for (const filePath of candidates) {
    try {
      const raw = await fs.readFile(filePath, "utf8");
      const parsed = JSON.parse(raw) as Partial<StoredLibrary>;
      const lib: StoredLibrary = {
        events: Array.isArray(parsed.events) ? parsed.events : [],
        persons: Array.isArray(parsed.persons) ? parsed.persons : [],
        packs: Array.isArray(parsed.packs) ? parsed.packs : [],
        translations:
          parsed.translations && typeof parsed.translations === "object"
            ? parsed.translations
            : {},
      };
      memoryCache = lib;
      return lib;
    } catch {
      // Try next candidate
    }
  }
  const empty: StoredLibrary = { events: [], persons: [], packs: [] };
  memoryCache = empty;
  return empty;
}

async function writeLibrary(lib: StoredLibrary): Promise<void> {
  memoryCache = lib;
  if (UPSTASH_URL && UPSTASH_TOKEN) {
    await writeToUpstash(lib);
  }
  const targetFile = IS_SERVERLESS ? TMP_STORE_FILE : REPO_STORE_FILE;
  const targetDir = path.dirname(targetFile);
  try {
    await fs.mkdir(targetDir, { recursive: true });
    const tmpFile = `${targetFile}.${Date.now()}.${Math.random().toString(36).slice(2, 6)}.tmp`;
    await fs.writeFile(tmpFile, JSON.stringify(lib, null, 2), "utf8");
    await fs.rename(tmpFile, targetFile);
  } catch {
    // Fallback to /tmp if repo dir is read-only; keep memoryCache intact
    try {
      const fallbackTmp = `${TMP_STORE_FILE}.${Date.now()}.tmp`;
      await fs.writeFile(fallbackTmp, JSON.stringify(lib, null, 2), "utf8");
      await fs.rename(fallbackTmp, TMP_STORE_FILE);
    } catch {
      // In-memory cache still serves subsequent requests within the warm instance
    }
  }
}

export async function findStoredEvent(
  query: string
): Promise<HistoricalEvent | null> {
  const lib = await readLibrary();
  const target = normalizeKey(query);
  if (!target) return null;

  return (
    lib.events.find((ev) => {
      const titleKey = normalizeKey(ev.title);
      return (
        titleKey === target ||
        titleKey.includes(target) ||
        target.includes(titleKey)
      );
    }) || null
  );
}

export function saveStoredEvent(event: HistoricalEvent): Promise<void> {
  return withWriteLock(async () => {
    const lib = await readLibrary();
    const target = normalizeKey(event.title);
    const filtered = lib.events.filter(
      (ev) => normalizeKey(ev.title) !== target
    );
    lib.events = [event, ...filtered].slice(0, 200);
    await writeLibrary(lib);
  });
}

export async function findStoredPerson(
  name: string
): Promise<StoredPersonEntry | null> {
  const lib = await readLibrary();
  const target = normalizeKey(name);
  if (!target) return null;

  return (
    lib.persons.find((entry) => {
      const pKey = normalizeKey(entry.person.name);
      return pKey === target || pKey.includes(target) || target.includes(pKey);
    }) || null
  );
}

export function saveStoredPerson(
  entry: Omit<StoredPersonEntry, "createdAt">
): Promise<StoredPersonEntry> {
  return withWriteLock(async () => {
    const lib = await readLibrary();
    const target = normalizeKey(entry.person.name);
    const fullEntry: StoredPersonEntry = {
      ...entry,
      createdAt: new Date().toISOString(),
    };
    const filtered = lib.persons.filter(
      (item) => normalizeKey(item.person.name) !== target
    );
    lib.persons = [fullEntry, ...filtered].slice(0, 300);
    await writeLibrary(lib);
    return fullEntry;
  });
}

export async function findStoredPack(
  workTitle: string
): Promise<CompanionPack | null> {
  const lib = await readLibrary();
  const target = normalizeKey(workTitle);
  if (!target) return null;
  return (
    lib.packs.find((p) => {
      const k = normalizeKey(p.workTitle);
      return k === target || k.includes(target) || target.includes(k);
    }) || null
  );
}

export function saveStoredPack(pack: CompanionPack): Promise<void> {
  return withWriteLock(async () => {
    const lib = await readLibrary();
    const target = normalizeKey(pack.workTitle);
    const filtered = lib.packs.filter(
      (p) => normalizeKey(p.workTitle) !== target
    );
    lib.packs = [pack, ...filtered].slice(0, 100);
    await writeLibrary(lib);
  });
}

export async function findStoredTranslation(
  eventId: string
): Promise<TranslatedEventContent | null> {
  const lib = await readLibrary();
  return lib.translations?.[eventId] || null;
}

export function saveStoredTranslation(
  eventId: string,
  content: TranslatedEventContent
): Promise<void> {
  return withWriteLock(async () => {
    const lib = await readLibrary();
    lib.translations = {
      ...(lib.translations || {}),
      [eventId]: content,
    };
    await writeLibrary(lib);
  });
}
