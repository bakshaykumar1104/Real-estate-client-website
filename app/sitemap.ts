import type { MetadataRoute } from "next";
import { listLocations, listPublicProperties, listPublishedBlogPosts } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const [props, locs, posts] = await Promise.all([
    listPublicProperties({ pageSize: 100 }),
    listLocations(),
    listPublishedBlogPosts(),
  ]);

  const staticRoutes = [
    "",
    "/properties",
    "/projects",
    "/locations",
    "/compare",
    "/favorites",
    "/sell-property",
    "/home-loans",
    "/about",
    "/contact",
    "/blog",
    "/privacy",
    "/terms",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));

  const locationRoutes = locs.map((l) => ({
    url: `${baseUrl}/properties/${l.slug}`,
    lastModified: new Date(l.updated_at),
  }));

  const propertyRoutes = props.items.map((p) => ({
    url: `${baseUrl}/property/${p.slug}`,
    lastModified: new Date(p.updated_at),
  }));

  const blogRoutes = posts.map((b) => ({
    url: `${baseUrl}/blog/${b.slug}`,
    lastModified: new Date(b.updated_at),
  }));

  return [...staticRoutes, ...locationRoutes, ...propertyRoutes, ...blogRoutes];
}
