import type { Metadata } from "next";
import Link from "next/link";
import { APP } from "@track-it/shared";

export const metadata: Metadata = {
  title: `Privacy and terms · ${APP.name}`,
  description: `What ${APP.name} collects, who sees it, and the rules of membership.`,
};

/** Last time the wording changed. Update it whenever you edit this page. */
const UPDATED = "December 11, 2026";

const h2 = "mt-8 font-display text-xl font-extrabold";
const p = "mt-2 text-soft leading-relaxed";
const ul = "mt-2 list-disc space-y-1 pl-5 text-soft leading-relaxed";

/**
 * Privacy policy and terms in plain words, one public page.
 * Written for the Philippines (Data Privacy Act of 2012). Not legal advice:
 * Simar should read it through, especially the refund part.
 */
export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-2xl px-5 py-10">
      <Link href="/" className="text-sm font-semibold text-flame underline">
        ← {APP.name}
      </Link>
      <h1 className="mt-4 font-display text-4xl font-extrabold">Privacy and terms</h1>
      <p className="mt-2 text-sm text-soft">Last updated {UPDATED}</p>
      <p className={p}>
        {APP.name} is a tracker for members coached by Simar (Harsimar Singh Toor, &quot;Fit with Simar&quot;). This page
        says, in plain words, what the app keeps about you, who can see it, and the rules of membership.
      </p>

      <h2 className={h2}>What we keep</h2>
      <ul className={ul}>
        <li>Your account: name, email and a scrambled (hashed) password. We never see your actual password.</li>
        <li>What you enter about yourself: sex, birth year, height, goal weight, training days and how often you weigh in.</li>
        <li>What you log: foods and amounts, water, weigh-ins, workouts, sets and notes.</li>
        <li>Membership: your invite, start and end dates, and payments recorded for you.</li>
        <li>Basic sign-in records (session, browser and IP address) to keep your account secure.</li>
      </ul>
      <p className={p}>No ads, no tracking scripts, and we never sell your data.</p>

      <h2 className={h2}>Who can see it</h2>
      <ul className={ul}>
        <li>
          <strong className="text-chalk">You.</strong>
        </li>
        <li>
          <strong className="text-chalk">Simar, your coach</strong>, sees everything you log so he can coach you. He can
          also write private notes about your progress and set your daily targets.
        </li>
        <li>Nobody else. Other members can&apos;t see anything of yours.</li>
      </ul>

      <h2 className={h2}>Services that handle it for us</h2>
      <ul className={ul}>
        <li>
          <strong className="text-chalk">Supabase</strong> stores the database (servers in the United States).
        </li>
        <li>
          <strong className="text-chalk">Netlify</strong> runs the website (servers in the United States).
        </li>
        <li>
          <strong className="text-chalk">Google Gemini</strong> reads a food label photo when you use Scan. The photo is
          sent, read and not stored by {APP.name}; only the numbers you save are kept. Don&apos;t photograph anything
          other than the label.
        </li>
      </ul>
      <p className={p}>
        Your data is stored outside the Philippines with these providers, who keep it secure on our behalf.
      </p>

      <h2 className={h2}>Your rights</h2>
      <p className={p}>
        Under the Philippine Data Privacy Act of 2012 you can ask what we hold about you, have it corrected, and have it
        deleted. You can change your stats any time in Settings, and you can delete your account yourself:{" "}
        <strong className="text-chalk">Settings → Delete my account</strong>. That permanently removes your account and
        everything you logged straight away. For anything else, message Simar.
      </p>

      <h2 className={h2}>How long we keep it</h2>
      <p className={p}>
        For as long as your account exists, including after a membership ends, so your history is there if you come
        back. Delete your account to remove it.
      </p>

      <h2 className={h2}>Health</h2>
      <p className={p}>
        {APP.name} gives estimates (calories, protein, water, progress) to support coaching. It is not medical advice.
        Check with a doctor before starting a diet or training plan, especially if you are pregnant, have a medical
        condition or have a history of disordered eating. Food label scans can be wrong, so check the numbers before you
        save.
      </p>

      <h2 className={h2}>Membership</h2>
      <ul className={ul}>
        <li>{APP.name} is invite only. Your account is personal: don&apos;t share it.</li>
        <li>Access lasts for the period you paid for. When it ends you can still sign in to renew or delete your account.</li>
        <li>
          Payments are not refunded once a membership period has started, unless Simar agrees otherwise. Deleting your
          account doesn&apos;t refund time left.
        </li>
        <li>Simar can end a membership that is misused, and may change these terms. Changes show the new date above.</li>
      </ul>

      <h2 className={h2}>Contact</h2>
      <p className={p}>
        Questions or requests: message Simar through{" "}
        <a href={APP.coachUrl} className="font-semibold text-flame underline">
          Fit with Simar
        </a>
        .
      </p>
    </main>
  );
}
