import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { APP } from "@track-it/shared";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: { default: `${APP.name} · ${APP.tagline}`, template: `%s · ${APP.name}` },
  description:
    "A members-only tracker for building muscle: log food (or scan the label), water, morning weight and workouts, and keep your daily streak.",
  applicationName: APP.name,
  appleWebApp: { capable: true, title: APP.name, statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#0b0c0f",
  // Lets the app draw under the phone's notch when added to the home screen.
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={archivo.variable}>
      <body className="min-h-dvh bg-night font-sans text-chalk antialiased">{children}</body>
    </html>
  );
}
