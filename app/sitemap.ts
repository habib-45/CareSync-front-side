import type { MetadataRoute } from "next";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://caresync-health.vercel.app").replace(/\/$/, "");

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [
    { url: `${SITE_URL}/`, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/doctors`, lastModified, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/clinics`, lastModified, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/ai-assistant`, lastModified, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/how-it-works`, lastModified, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/about`, lastModified, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/contact`, lastModified, changeFrequency: "monthly", priority: 0.5 },
  ];
}
