import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { ShixuWorkspace } from "@/components/ShixuWorkspace";
import { getEventById } from "@/data/events";
import { COMPANION_PACKS } from "@/data/companions";
import { CHARACTER_GRAPHS } from "@/data/graphs";

interface HomePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function firstParam(val: string | string[] | undefined): string | undefined {
  return Array.isArray(val) ? val[0] : val;
}

export async function generateMetadata({
  searchParams,
}: HomePageProps): Promise<Metadata> {
  const params = await searchParams;
  const eventId = firstParam(params.event);
  const packId = firstParam(params.pack);
  const graphId = firstParam(params.graph);
  const tab = firstParam(params.tab);

  if (eventId) {
    const ev = getEventById(eventId);
    if (ev) {
      const title = `${ev.title}（${ev.year}）· 史绪`;
      const ogImg = `/api/og?event=${encodeURIComponent(ev.id)}`;
      return {
        title,
        description: ev.oneLiner,
        openGraph: {
          title,
          description: ev.oneLiner,
          images: [{ url: ogImg, width: 1200, height: 630 }],
        },
        twitter: {
          card: "summary_large_image",
          title,
          description: ev.oneLiner,
          images: [ogImg],
        },
      };
    }
  }

  if (tab === "companion" && packId) {
    const pk = COMPANION_PACKS.find((p) => p.id === packId);
    if (pk) {
      const title = `${pk.workTitle} 防剧透历史伴读 · 史绪`;
      const ogImg = `/api/og?pack=${encodeURIComponent(pk.id)}`;
      return {
        title,
        description: pk.hookQuestion,
        openGraph: {
          title,
          description: pk.hookQuestion,
          images: [{ url: ogImg, width: 1200, height: 630 }],
        },
        twitter: {
          card: "summary_large_image",
          title,
          description: pk.hookQuestion,
          images: [ogImg],
        },
      };
    }
  }

  if (tab === "graph" && graphId) {
    const g = CHARACTER_GRAPHS.find((x) => x.id === graphId);
    if (g) {
      const title = `${g.title} · 史绪`;
      const ogImg = `/api/og?graph=${encodeURIComponent(g.id)}`;
      return {
        title,
        description: g.subtitle,
        openGraph: {
          title,
          description: g.subtitle,
          images: [{ url: ogImg, width: 1200, height: 630 }],
        },
        twitter: {
          card: "summary_large_image",
          title,
          description: g.subtitle,
          images: [ogImg],
        },
      };
    }
  }

  return {};
}

async function DynamicMetadataMarker() {
  await connection();
  return null;
}

export default function HomePage() {
  return (
    <>
      <Suspense fallback={null}>
        <DynamicMetadataMarker />
      </Suspense>
      <ShixuWorkspace />
    </>
  );
}
