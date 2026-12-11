import type { MetadataRoute } from "next";

/** Only the landing page is public. Members' screens, admin and API stay out of search. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: ["/", "/privacy"], disallow: ["/today", "/onboarding", "/workouts", "/progress", "/settings", "/renew", "/join/", "/reset/", "/admin", "/api/"] } };
}
