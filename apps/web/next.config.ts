import type { NextConfig } from "next";

/** Browser security rules sent with every page (more are added as features need them). */
const securityHeaders = [
  // Stops other sites from showing TRACK IT inside a frame (clickjacking).
  { key: "X-Frame-Options", value: "DENY" },
  // Browsers must trust the file type we send, never guess it.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Other sites see only "trackit.app", never the page a member was on.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Camera for label scanning (Phase 3); no microphone or location.
  { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  // packages/shared is plain TypeScript; Next.js compiles it with the app.
  transpilePackages: ["@track-it/shared"],
  devIndicators: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
