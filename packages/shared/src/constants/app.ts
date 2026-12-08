/** Facts about the product, written once for the website and the phone app. */
export const APP = {
  name: "TRACK IT",
  tagline: "Food, water, weight and workouts. One streak.",
  membershipPricePhp: 500,
  membershipDays: 30,
  /** Days of full access after a membership ends, with a renew banner. */
  graceDays: 3,
  coachUrl: "https://fit-with-simar.vercel.app",
} as const;
