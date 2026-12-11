"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

type Props = {
  children: ReactNode;
  /** Asked before submitting; leave out for harmless actions. */
  question?: string;
  variant?: "primary" | "danger" | "plain";
  /** Runs a different server action than the form's own (a second button in the same form). */
  formAction?: (formData: FormData) => void | Promise<void>;
};

const styles = {
  primary: "bg-flame text-flame-ink",
  danger: "border-2 border-red-400/40 text-red-400",
  plain: "border-2 border-edge text-chalk",
};

/** Submit button for admin forms: "are you sure?" for risky actions, "Working…" while it runs. */
export function SubmitButton({ children, question, variant = "primary", formAction }: Props) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      formAction={formAction}
      disabled={pending}
      onClick={(event) => {
        if (question && !window.confirm(question)) event.preventDefault();
      }}
      className={`inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-semibold transition disabled:opacity-60 ${styles[variant]}`}
    >
      {pending ? "Working…" : children}
    </button>
  );
}
