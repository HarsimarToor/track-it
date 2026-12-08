import type { MetadataRoute } from "next";
import { APP } from "@track-it/shared";

/**
 * The PWA manifest: lets members "Add to Home Screen" and open TRACK IT
 * full screen, like an app, before the real store app exists.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: APP.name,
    short_name: APP.name,
    description: APP.tagline,
    start_url: "/",
    display: "standalone",
    background_color: "#0b0c0f",
    theme_color: "#0b0c0f",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
