import type { MetadataRoute } from "next";

const base = process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/about", "/values", "/donate", "/get-involved", "/news", "/brand", "/privacy"].map((p) => ({
    url: `${base}${p}`,
    changeFrequency: p === "/news" ? "weekly" : "monthly",
    priority: p === "" ? 1 : 0.7,
  }));
}
