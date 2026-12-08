import { and, desc, eq, gt, isNull } from "drizzle-orm";
import { extendedEndsAt, type AcceptInviteInput, type MembershipPlan } from "@track-it/shared";
import { getDb } from "@/db";
import { invites, memberships, payments, user } from "@/db/schema";
import { getAuth } from "@/lib/auth";
import { appUrl, hashToken, newToken } from "@/lib/tokens";

/**
 * Invite links: the only way to get a TRACK IT account.
 *
 *   you: Admin → Invite → link ──(Messenger)──▶ member opens /join/<token>
 *   member: name + password ──▶ POST /api/v1/invites/accept ──▶ account + membership
 */

const INVITE_DAYS = 7;

export type InviteInput = {
  email: string;
  plan: MembershipPlan;
  /** Free only: end of free access (null = forever). */
  freeUntil: Date | null;
  /** Paid only: what they paid you, saved as a payment when they join. */
  paidAmountPhp: number | null;
  paidMethod: string | null;
};

export async function createInvite(input: InviteInput, now = new Date()) {
  const db = getDb();
  const email = input.email.trim().toLowerCase();

  const [existing] = await db.select({ id: user.id }).from(user).where(eq(user.email, email));
  if (existing) return { ok: false as const, userId: existing.id };

  // A new link replaces any older unused one for the same email.
  await db
    .update(invites)
    .set({ revokedAt: now })
    .where(and(eq(invites.email, email), isNull(invites.acceptedAt), isNull(invites.revokedAt)));

  const { token, hash } = newToken();
  await db.insert(invites).values({
    email,
    plan: input.plan,
    freeUntil: input.plan === "free" ? input.freeUntil : null,
    paidAmountPhp: input.plan === "paid" ? input.paidAmountPhp : null,
    paidMethod: input.plan === "paid" ? input.paidMethod : null,
    tokenHash: hash,
    expiresAt: new Date(now.getTime() + INVITE_DAYS * 24 * 60 * 60 * 1000),
  });

  return { ok: true as const, email, link: appUrl(`/join/${token}`), expiresInDays: INVITE_DAYS };
}

/** The invite behind a link, if it can still be used. */
export async function findValidInvite(token: string, now = new Date()) {
  const [invite] = await getDb()
    .select()
    .from(invites)
    .where(
      and(
        eq(invites.tokenHash, hashToken(token)),
        isNull(invites.acceptedAt),
        isNull(invites.revokedAt),
        gt(invites.expiresAt, now),
      ),
    );
  return invite ?? null;
}

export async function listPendingInvites(now = new Date()) {
  return getDb()
    .select({ id: invites.id, email: invites.email, plan: invites.plan, expiresAt: invites.expiresAt })
    .from(invites)
    .where(and(isNull(invites.acceptedAt), isNull(invites.revokedAt), gt(invites.expiresAt, now)))
    .orderBy(desc(invites.createdAt));
}

export async function cancelInvite(id: string, now = new Date()) {
  await getDb().update(invites).set({ revokedAt: now }).where(eq(invites.id, id));
}

type AcceptResult = { ok: true; email: string } | { ok: false; status: number; error: string };

/**
 * Turns a valid invite into an account and a membership.
 *
 * Better Auth creates the account. Its sign-up hook (lib/auth.ts) refuses
 * anyone without an invite that is "being accepted right now", so we mark
 * the invite for two minutes, create the account, then mark it used.
 */
export async function acceptInvite(input: AcceptInviteInput, now = new Date()): Promise<AcceptResult> {
  const db = getDb();
  const invite = await findValidInvite(input.token, now);
  if (!invite) {
    return { ok: false, status: 410, error: "This link has expired or was already used. Ask Simar for a new one." };
  }

  const [existing] = await db.select({ id: user.id }).from(user).where(eq(user.email, invite.email));
  if (existing) {
    return { ok: false, status: 409, error: "You already have an account. Sign in instead." };
  }

  await db
    .update(invites)
    .set({ acceptingUntil: new Date(now.getTime() + 2 * 60 * 1000) })
    .where(eq(invites.id, invite.id));

  try {
    await getAuth().api.signUpEmail({
      body: { email: invite.email, password: input.password, name: input.name },
    });
  } catch (error) {
    await db.update(invites).set({ acceptingUntil: null }).where(eq(invites.id, invite.id));
    console.error("Invite sign-up failed", error);
    return { ok: false, status: 400, error: "Couldn't create your account. Try again, or ask Simar." };
  }

  const [created] = await db.select({ id: user.id }).from(user).where(eq(user.email, invite.email));
  if (!created) return { ok: false, status: 500, error: "Something went wrong. Try again." };

  await db.transaction(async (tx) => {
    await tx.update(invites).set({ acceptedAt: now, acceptingUntil: null }).where(eq(invites.id, invite.id));
    await tx.insert(memberships).values({
      userId: created.id,
      plan: invite.plan,
      startsAt: now,
      endsAt: invite.plan === "paid" ? extendedEndsAt(null, now) : invite.freeUntil,
    });
    if (invite.plan === "paid" && invite.paidAmountPhp) {
      await tx.insert(payments).values({
        userId: created.id,
        amountPhp: invite.paidAmountPhp,
        method: invite.paidMethod ?? "gcash",
        paidAt: now,
      });
    }
  });

  return { ok: true, email: invite.email };
}
