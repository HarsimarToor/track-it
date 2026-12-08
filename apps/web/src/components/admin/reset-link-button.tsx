"use client";

import { useActionState } from "react";
import { resetLinkAction, type LinkState } from "@/app/admin/actions";
import { CopyLink } from "./copy-link";
import { SubmitButton } from "./submit-button";

/** Makes a "choose a new password" link for a member who forgot theirs. */
export function ResetLinkButton({ userId }: { userId: string }) {
  const [state, action] = useActionState<LinkState, FormData>(resetLinkAction, {});
  return (
    <>
      <form action={action}>
        <input type="hidden" name="userId" value={userId} />
        <SubmitButton variant="plain">Make password reset link</SubmitButton>
      </form>
      {state.link && <CopyLink link={state.link} note={state.note} />}
    </>
  );
}
