import type { MetadataRoute } from "next";

/** Only the landing page is public. Admin and API stay out of search (member screens are added in Phase 1). */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] } };
}
