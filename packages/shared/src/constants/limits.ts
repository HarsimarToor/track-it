/** Limits that protect the Gemini bill and keep inputs sane. */
export const LIMITS = {
  scansPerDay: 20,
  scansPerMinute: 5,
  /** Photos are shrunk to this many pixels on the longest side before upload. */
  scanImageMaxSide: 1280,
  logBackDays: 7,
} as const;
