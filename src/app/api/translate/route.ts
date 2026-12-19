import { NextResponse } from "next/server";
import type { HistoricalEvent } from "@/data/types";
import { getEventById } from "@/data/events";
import { callLlmJson } from "@/lib/llm";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  findStoredTranslation,
  saveStoredTranslation,
  type TranslatedEventContent,
} from "@/lib/store";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      eventId?: string;
      event?: HistoricalEvent;
    };
    const eventId = (body.eventId || body.event?.id || "").trim().slice(0, 80);
    if (!eventId) {
      return NextResponse.json({ error: "Missing eventId" }, { status: 400 });
    }

    // 1. Instant shared-cache hit (zero LLM cost, no rate-limit charge)
    const cached = await findStoredTranslation(eventId);
    if (cached) {
      return NextResponse.json({ translation: cached, cached: true });
    }

    const sourceEvent = getEventById(eventId) || body.event;
    if (!sourceEvent) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    // 2. Rate limit only on cache miss
    const rl = checkRateLimit(request);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many translation requests. Please retry shortly." },
        { status: 429 }
      );
    }

    const payload = {
      title: sourceEvent.title,
      eraLabel: sourceEvent.eraLabel,
      oneLiner: sourceEvent.oneLiner,
      location: sourceEvent.location,
      prevReason: sourceEvent.prevReason,
      nextImpact: sourceEvent.nextImpact,
      plainSummary: sourceEvent.plainSummary,
      layers: sourceEvent.layers,
      idioms: sourceEvent.idioms,
    };

    const llmRes = await callLlmJson<Omit<TranslatedEventContent, "translatedAt">>(
      "You are an expert bilingual historian translating Chinese history entries into crisp, vivid, idiomatic English for curious global readers. Preserve standard pinyin romanization for names/places (e.g., Cao Cao, Chang'an, Grand Canal) and keep Chinese idioms in quotes with clear English meaning. Return strictly valid JSON matching the exact input keys.",
      `Translate this Chinese history chapter JSON into natural English, preserving the exact JSON structure:\n${JSON.stringify(payload)}`
    );

    if (!llmRes?.data) {
      return NextResponse.json(
        { error: "Translation unavailable right now." },
        { status: 503 }
      );
    }

    const parsed = llmRes.data;
    const translation: TranslatedEventContent = {
      title: parsed.title || sourceEvent.title,
      eraLabel: parsed.eraLabel || sourceEvent.eraLabel,
      oneLiner: parsed.oneLiner || sourceEvent.oneLiner,
      location: parsed.location || sourceEvent.location,
      prevReason: parsed.prevReason || sourceEvent.prevReason,
      nextImpact: parsed.nextImpact || sourceEvent.nextImpact,
      plainSummary: Array.isArray(parsed.plainSummary)
        ? parsed.plainSummary
        : sourceEvent.plainSummary,
      layers: parsed.layers || sourceEvent.layers,
      idioms: Array.isArray(parsed.idioms) ? parsed.idioms : sourceEvent.idioms,
      translatedAt: new Date().toISOString(),
    };

    await saveStoredTranslation(eventId, translation);
    return NextResponse.json({ translation, cached: false });
  } catch {
    return NextResponse.json(
      { error: "Translation failed. Please retry." },
      { status: 500 }
    );
  }
}
