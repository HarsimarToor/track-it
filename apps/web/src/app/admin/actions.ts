"use server";

/**
 * Admin Server Actions: functions that run on the server, called straight
 * from forms in the admin pages. The admin is web-only, so these don't need
 * to be /api/v1 routes (members' data goes through /api/v1 for the phone app).
 *
 * Every action starts with requireAdmin(): a form can be submitted by anyone
 * who finds the page, so the check must happen here, on the server.
 */

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { endOfManilaDay } from "@/lib/dates";
import { requireAdmin } from "@/lib/session";
import { deleteAccount } from "@/server/services/account.service";
import { addNote, deleteNote, resetToFormulaTargets, setTargets } from "@/server/services/coach.service";
import { cancelInvite, createInvite } from "@/server/services/invite.service";
import { makeFree, recordPayment, setRevoked } from "@/server/services/membership.service";
import { createResetLink } from "@/server/services/password-reset.service";
import { coachNoteSchema } from "@track-it/shared";
import { freeSchema, inviteSchema, paymentSchema, targetsSchema } from "@/server/validation/admin";

export type LinkState = { link?: string; note?: string; error?: string; existingUserId?: string };

// ── Invites ─────────────────────────────────────────────────────────────

export async function createInviteAction(_prev: LinkState, formData: FormData): Promise<LinkState> {
  await requireAdmin();
  const parsed = inviteSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the form." };
  const v = parsed.data;

  const result = await createInvite({
    email: v.email,
    plan: v.plan,
    freeUntil: v.plan === "free" && v.freeUntil ? endOfManilaDay(v.freeUntil) : null,
    paidAmountPhp: v.plan === "paid" ? v.amountPhp : null,
    paidMethod: v.plan === "paid" ? v.method : null,
  });
  if (!result.ok) {
    return { error: "This email already has an account.", existingUserId: result.userId };
  }

  revalidatePath("/admin");
  return {
    link: result.link,
    note: `For ${result.email}. Works once, for ${result.expiresInDays} days. Send it on Messenger.`,
  };
}

export async function cancelInviteAction(formData: FormData) {
  await requireAdmin();
  await cancelInvite(String(formData.get("id")));
  revalidatePath("/admin");
  redirect("/admin?notice=invite_cancelled");
}

// ── Members ─────────────────────────────────────────────────────────────

function back(userId: string, notice: string): never {
  revalidatePath("/admin", "layout");
  redirect(`/admin/members/${userId}?notice=${notice}`);
}

export async function recordPaymentAction(formData: FormData) {
  await requireAdmin();
  const userId = String(formData.get("userId"));
  const parsed = paymentSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) back(userId, "bad_payment");
  await recordPayment(userId, {
    amountPhp: parsed.data.amountPhp,
    method: parsed.data.method,
    reference: parsed.data.reference || null,
  });
  back(userId, "paid");
}

export async function makeFreeAction(formData: FormData) {
  await requireAdmin();
  const userId = String(formData.get("userId"));
  const parsed = freeSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) back(userId, "bad_date");
  await makeFree(userId, parsed.data.freeUntil ? endOfManilaDay(parsed.data.freeUntil) : null);
  back(userId, "free");
}

export async function setRevokedAction(formData: FormData) {
  await requireAdmin();
  const userId = String(formData.get("userId"));
  const revoke = formData.get("revoke") === "1";
  await setRevoked(userId, revoke);
  back(userId, revoke ? "revoked" : "restored");
}

export async function resetLinkAction(_prev: LinkState, formData: FormData): Promise<LinkState> {
  await requireAdmin();
  const { link, expiresInHours } = await createResetLink(String(formData.get("userId")));
  return { link, note: `Works once, for ${expiresInHours} hours. Older reset links stop working.` };
}

// ── Coach notes ─────────────────────────────────────────────────────────

export async function addNoteAction(formData: FormData) {
  await requireAdmin();
  const userId = String(formData.get("userId"));
  const parsed = coachNoteSchema.safeParse({ body: formData.get("body") });
  if (!parsed.success) back(userId, "bad_note");
  await addNote(userId, parsed.data.body);
  back(userId, "note_saved");
}

export async function deleteNoteAction(formData: FormData) {
  await requireAdmin();
  const userId = String(formData.get("userId"));
  await deleteNote(userId, String(formData.get("noteId")));
  back(userId, "note_deleted");
}

// ── Targets and account ─────────────────────────────────────────────────

export async function setTargetsAction(formData: FormData) {
  await requireAdmin();
  const userId = String(formData.get("userId"));
  const parsed = targetsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) back(userId, "bad_targets");
  await setTargets(userId, parsed.data);
  back(userId, "targets_saved");
}

export async function resetTargetsAction(formData: FormData) {
  await requireAdmin();
  const userId = String(formData.get("userId"));
  await resetToFormulaTargets(userId);
  back(userId, "targets_reset");
}

export async function deleteMemberAction(formData: FormData) {
  await requireAdmin();
  const userId = String(formData.get("userId"));
  if (formData.get("confirm") !== "DELETE") back(userId, "bad_delete");
  if (!(await deleteAccount(userId))) back(userId, "bad_delete");
  revalidatePath("/admin", "layout");
  redirect("/admin?notice=member_deleted");
}
