import { ImageResponse } from "next/og";
import { APP, STREAK_MILESTONES } from "@track-it/shared";
import { requireMemberApi } from "@/lib/api";
import { getFirstWeight, getStreak } from "@/server/services/progress.service";
import {
  getDay,
  getProfile,
  todayFor,
} from "@/server/services/tracking.service";

/**
 * GET /api/v1/share-card[?numbers=1] → a 1080×1920 PNG for Instagram,
 * Facebook or WhatsApp stories, drawn on the server from code (no design tool).
 *
 * Private by default: streak, days logged and % of the way to the goal.
 * Weights appear only with ?numbers=1 (the member ticks "show my weights").
 */
// Satori (the engine behind next/og) needs every element with more than one
// child to be display: flex, so each text below is a single template string.
export async function GET(request: Request) {
  const member = await requireMemberApi();
  if (!member.ok) return member.response;
  const profile = await getProfile(member.user.id);
  if (!profile)
    return new Response("Finish onboarding first.", { status: 404 });

  const showNumbers = new URL(request.url).searchParams.get("numbers") === "1";
  const today = todayFor(profile);
  const [streak, first, day] = await Promise.all([
    getStreak(member.user.id, today),
    getFirstWeight(member.user.id),
    getDay(member.user.id, profile, today),
  ]);

  const goal = Number(profile.goalWeightKg);
  const current =
    day.weight.average ?? day.weight.last?.weightKg ?? first?.weightKg ?? goal;
  const start = first?.weightKg ?? current;
  const span = goal - start;
  const progress =
    span === 0 ? 1 : Math.min(Math.max((current - start) / span, 0), 1);
  const percent = Math.round(progress * 100);
  const milestone = [...STREAK_MILESTONES]
    .reverse()
    .find((m) => streak.current >= m);
  const firstName = member.user.name.split(" ")[0];

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "140px 96px",
        background:
          "linear-gradient(160deg, #0b0c0f 0%, #15171c 55%, #2a1408 100%)",
        color: "#f4f5f7",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          fontSize: 56,
          fontWeight: 700,
          letterSpacing: -1,
        }}
      >
        TRACK<span style={{ color: "#ff6a2b", marginLeft: 16 }}>IT</span>
      </div>

      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{ display: "flex", fontSize: 44, color: "#9aa1ad" }}
        >{`${firstName}'s streak`}</div>
        <div style={{ display: "flex", alignItems: "baseline", marginTop: 8 }}>
          <span
            style={{
              fontSize: 300,
              fontWeight: 700,
              color: "#ff6a2b",
              lineHeight: 1,
            }}
          >
            {String(streak.current)}
          </span>
          <span style={{ fontSize: 72, fontWeight: 700, marginLeft: 24 }}>
            {streak.current === 1 ? "day" : "days"}
          </span>
        </div>
        {milestone && (
          <div
            style={{
              display: "flex",
              marginTop: 24,
              fontSize: 40,
              color: "#ffc23d",
            }}
          >
            {`${milestone}-day milestone unlocked`}
          </div>
        )}

        <div
          style={{ display: "flex", flexDirection: "column", marginTop: 120 }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 40,
            }}
          >
            <span>Goal progress</span>
            <span style={{ fontWeight: 700 }}>{`${percent}%`}</span>
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 24,
              height: 36,
              borderRadius: 18,
              background: "#262a31",
            }}
          >
            <div
              style={{
                width: `${Math.max(percent, 3)}%`,
                borderRadius: 18,
                background: "linear-gradient(90deg, #ff6a2b, #ffc23d)",
              }}
            />
          </div>
          {showNumbers && (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: 20,
                fontSize: 36,
                color: "#9aa1ad",
              }}
            >
              <span>{`${start.toFixed(1)} kg`}</span>
              <span
                style={{ color: "#f4f5f7" }}
              >{`now ${current.toFixed(1)} kg`}</span>
              <span>{`goal ${goal} kg`}</span>
            </div>
          )}
        </div>

        <div
          style={{
            display: "flex",
            marginTop: 80,
            fontSize: 40,
            color: "#9aa1ad",
          }}
        >
          {`${streak.totalDays} ${streak.totalDays === 1 ? "day" : "days"} logged · best streak ${streak.longest}`}
        </div>
      </div>

      <div style={{ display: "flex", fontSize: 36, color: "#9aa1ad" }}>
        {`Coached by Simar · ${APP.coachUrl.replace("https://", "")}`}
      </div>
    </div>,
    {
      width: 1080,
      height: 1920,
      headers: { "Cache-Control": "private, no-store" },
    },
  );
}
