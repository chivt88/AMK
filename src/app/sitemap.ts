import type { MetadataRoute } from "next";
import { getUniversities } from "@/features/universities/queries";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://amkorea.vn";
  const staticRoutes = [
    "",
    "/tim-truong",
    "/danh-gia-ho-so",
    "/chi-phi",
    "/ho-so-visa",
    "/gui-ho-so",
    "/song-o-han",
    "/phu-huynh",
    "/doi-tac",
  ];

  const schoolRoutes = (await getUniversities()).map((u) => `/truong/${u.slug}`);

  return [...staticRoutes, ...schoolRoutes].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: route === "" ? 1 : route.startsWith("/truong/") ? 0.7 : 0.8,
  }));
}
