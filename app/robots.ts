import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/store", "/resole-form", "/auth/login", "/auth/register"],
        disallow: [
          "/admin/",
          "/account/",
          "/orders/",
          "/billing",
          "/settings",
          "/resole-form/confirmation",
          "/auth/callback",
          "/auth/recovery",
          "/auth/new-user",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
