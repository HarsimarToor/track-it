import type { Metadata } from "next";
import { OnboardingFlow } from "@/components/onboarding/onboarding-flow";
import { requireMember } from "@/lib/session";
import { getProfile } from "@/server/services/tracking.service";

export const metadata: Metadata = { title: "Your targets" };

/** First visit: 3 short steps. Later (from Settings): the same steps, filled in, to update targets. */
export default async function OnboardingPage() {
  const { user } = await requireMember();
  const profile = await getProfile(user.id);

  return (
    <OnboardingFlow
      editing={Boolean(profile)}
      coachTargets={
        profile?.targetsByCoach
          ? { kcal: profile.kcalTarget, proteinG: profile.proteinTargetG, waterMl: profile.waterGoalMl }
          : undefined
      }
      initial={
        profile
          ? {
              sex: profile.sex,
              birthYear: String(profile.birthYear),
              heightCm: String(Number(profile.heightCm)),
              weightKg: "",
              goalWeightKg: String(Number(profile.goalWeightKg)),
              trainingDays: String(profile.trainingDays),
              weighInFrequency: profile.weighInFrequency,
            }
          : undefined
      }
    />
  );
}
