"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * The phone tab bar, at the bottom where your thumb is.
 * The Expo app (later) gets exactly the same tabs.
 */
const tabs = [
  { href: "/today", label: "Today" },
  { href: "/workouts", label: "Workouts" },
  { href: "/progress", label: "Progress" },
  { href: "/settings", label: "Settings" },
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-edge bg-night/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <ul className="mx-auto flex max-w-md">
        {tabs.map((tab) => {
          const active = pathname.startsWith(tab.href);
          return (
            <li key={tab.href} className="flex-1">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center text-xs font-semibold ${active ? "text-chalk" : "text-soft"}`}
              >
                <span className={`mb-1 h-1 w-6 rounded-full ${active ? "bg-flame" : "bg-transparent"}`} />
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
