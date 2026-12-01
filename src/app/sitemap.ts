import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = (
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3200"
  ).replace(/\/+$/, "");

  const routes = [
    "",
    "/menu",
    "/rezervasyon",
    "/degerlendir",
    "/galeri",
    "/hakkimizda",
    "/iletisim",
    "/kvkk",
  ];

  return routes.map((route) => ({
    url: `${base}${route}`,
    changeFrequency: route === "/menu" ? "weekly" : "monthly",
    priority: route === "" ? 1 : route === "/menu" || route === "/rezervasyon" ? 0.9 : 0.7,
  }));
}
