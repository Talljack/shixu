import type { MetadataRoute } from "next";
import { EVENTS } from "@/data/events";
import { CHARACTER_GRAPHS } from "@/data/graphs";
import { COMPANION_PACKS } from "@/data/companions";

export default function sitemap(): MetadataRoute.Sitemap {
  const base =
    process.env.NEXT_PUBLIC_SITE_URL || "https://shixu-drab.vercel.app";
  const now = new Date();

  const entries: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    {
      url: `${base}/?tab=history&mode=timemachine`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${base}/?tab=history&mode=paths`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${base}/?tab=history&mode=institutions`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${base}/?tab=history&mode=idioms`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
  ];

  for (const ev of EVENTS) {
    entries.push({
      url: `${base}/?tab=history&event=${encodeURIComponent(ev.id)}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  for (const g of CHARACTER_GRAPHS) {
    entries.push({
      url: `${base}/?tab=graph&graph=${encodeURIComponent(g.id)}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  for (const pk of COMPANION_PACKS) {
    entries.push({
      url: `${base}/?tab=companion&pack=${encodeURIComponent(pk.id)}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }

  return entries;
}
