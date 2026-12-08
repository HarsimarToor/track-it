import { index, integer, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { user } from "./auth";

export const membershipPlan = pgEnum("membership_plan", ["paid", "free"]);

/**
 * One-time sign-up links. Only a HASH of the token is stored: someone who
 * reads this table still can't use a link.
 */
export const invites = pgTable(
  "invites",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** Lowercase. The new account must use exactly this email. */
    email: text("email").notNull(),
    plan: membershipPlan("plan").notNull(),
    /** Free plans only: when the free access ends (null = never). */
    freeUntil: timestamp("free_until", { withTimezone: true }),
    /** Paid plans: what they paid you, recorded as a payment when they join. */
    paidAmountPhp: integer("paid_amount_php"),
    paidMethod: text("paid_method"),
    tokenHash: text("token_hash").notNull().unique(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    /** Set for a moment while the account is being created (the sign-up hook checks it). */
    acceptingUntil: timestamp("accepting_until", { withTimezone: true }),
    acceptedAt: timestamp("accepted_at", { withTimezone: true }),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("invites_email_idx").on(table.email)],
);

/** One membership per member. Status (active / grace / expired) is worked out from the dates. */
export const memberships = pgTable("memberships", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .unique()
    .references(() => user.id, { onDelete: "cascade" }),
  plan: membershipPlan("plan").notNull(),
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull().defaultNow(),
  /** null = free forever */
  endsAt: timestamp("ends_at", { withTimezone: true }),
  /** Set when you revoke access. */
  cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Money received. Manual (GCash to you) for now; PayMongo rows later. */
export const payments = pgTable(
  "payments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    amountPhp: integer("amount_php").notNull(),
    /** "gcash", "maya", "cash", "other" (later "paymongo") */
    method: text("method").notNull(),
    /** GCash reference number, if you have it. */
    reference: text("reference"),
    paidAt: timestamp("paid_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("payments_user_idx").on(table.userId), index("payments_paid_at_idx").on(table.paidAt)],
);

/** One-time "choose a new password" links, made in the admin. Hash only, like invites. */
export const passwordResets = pgTable("password_resets", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  usedAt: timestamp("used_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
