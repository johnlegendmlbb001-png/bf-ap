import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/_next/", "/admin", "/dashboard", "/dashboard/", "/admin-panal", "/owner-panal"],
    },
    sitemap: [
      "https://api.bluebuff.in/sitemap.xml",
      "https://api.bluebuff.in/sitemap.txt",
    ],

  };
}
