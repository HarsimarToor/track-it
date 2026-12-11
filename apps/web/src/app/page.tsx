import Link from "next/link";
import { APP, formatWater } from "@track-it/shared";
import { Ring } from "@/components/ring";

const features = [
  { title: "Food in two taps", text: "Your usual foods remember the amount. New packet? Snap the nutrition label and it fills itself in." },
  { title: "Water goal", text: "A daily target from your bodyweight, with one-tap 250 ml and 500 ml buttons." },
  { title: "Morning weigh-in", text: "Daily weight, a 7-day average and your weekly rate, so one salty day never scares you." },
  { title: "Workouts", text: "Sets, reps and kg, with what you lifted last time right there, and your personal records." },
  { title: "Daily streak", text: "Log anything and the day counts. Hit 7, 30 or 100 days and share the card to your story." },
  { title: "Your coach sees it", text: "Simar checks your logs between calls, so advice is based on what you really did." },
];

/** "/" — the public landing page. Members sign in from the top right. */
export default function LandingPage() {
  return (
    <main className="mx-auto max-w-5xl px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-16 sm:px-8">
      <header className="flex items-center justify-between">
        <p className="font-display text-xl font-extrabold">
          TRACK <span className="text-flame">IT</span>
        </p>
        <Link
          href="/sign-in"
          className="inline-flex min-h-10 items-center rounded-full border border-edge px-4 text-sm font-semibold"
        >
          Sign in
        </Link>
      </header>

      <section className="mt-12 grid items-center gap-10 md:grid-cols-[1.2fr_1fr]">
        <div>
          <h1 className="font-display text-[2.6rem] leading-[1.02] font-extrabold text-balance sm:text-6xl">
            Log it. Hit it. <span className="text-flame">Keep the streak.</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg text-soft">
            The tracker for people building muscle: food, water, weight and workouts in one place, made for your
            phone.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href={APP.coachUrl}
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-flame px-6 font-semibold text-flame-ink"
            >
              Ask Simar about joining
            </a>
            <p className="text-sm text-soft">
              ₱{APP.membershipPricePhp} / {APP.membershipDays} days
            </p>
          </div>
        </div>

        {/* A preview of the Today screen, drawn with the same Ring the app will use. */}
        <div className="rounded-[2rem] border border-edge bg-panel p-5 shadow-2xl shadow-black/40">
          <div className="flex items-center justify-between">
            <p className="font-bold">Today</p>
            <p className="rounded-full bg-flame/15 px-3 py-1 text-sm font-bold text-flame">🔥 12 days</p>
          </div>
          <div className="mt-6 flex justify-between">
            <Ring progress={0.72} colorClass="text-kcal" label="Calories" value="2,180" />
            <Ring progress={0.81} colorClass="text-protein" label="Protein" value="122 g" />
            <Ring progress={0.6} colorClass="text-water" label="Water" value={formatWater(1600)} />
          </div>
          <p className="mt-6 rounded-2xl bg-night p-4 text-sm text-soft">
            <span className="font-semibold text-chalk">820 kcal left</span> · on pace for +0.3 kg this week
          </p>
        </div>
      </section>

      <section className="mt-20">
        <h2 className="font-display text-3xl font-extrabold">Everything you need. Nothing you don&apos;t.</h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <li key={feature.title} className="rounded-3xl border border-edge bg-panel p-6">
              <h3 className="text-lg font-bold">{feature.title}</h3>
              <p className="mt-2 text-soft">{feature.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <footer className="mt-20 border-t border-edge pt-6 text-sm text-soft">
        © {new Date().getFullYear()} {APP.name} · by{" "}
        <a href={APP.coachUrl} className="underline">
          Fit with Simar
        </a>{" "}
        ·{" "}
        <Link href="/privacy" className="underline">
          Privacy and terms
        </Link>
      </footer>
    </main>
  );
}
