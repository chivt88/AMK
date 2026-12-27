import type { MetadataRoute } from "next";
import universitiesData from "../../supabase/seed/universities.json";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://amkorea.vn";
  const staticRoutes = [
    "",
    "/tim-truong",
    "/danh-gia-ho-so",
    "/chi-phi",
    "/ho-so-visa",
    "/song-o-han",
    "/phu-huynh",
    "/doi-tac",
  ];

  const schoolRoutes = universitiesData.universities.map((u) => `/truong/${u.slug}`);

  return [...staticRoutes, ...schoolRoutes].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: route === "" ? 1 : route.startsWith("/truong/") ? 0.7 : 0.8,
  }));
}
