"use client";

import { signInAction } from "@/lib/admin/actions/auth";
import { Field, FormBanner, SubmitButton, TextInput } from "./fields";
import { useServerForm } from "./useServerForm";

export function LoginForm({ next }: { next: string }) {
  const { state, pending, onSubmit } = useServerForm(signInAction);
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <Field label="Email" name="email"><TextInput name="email" type="email" autoComplete="username" required /></Field>
      <Field label="Password" name="password"><TextInput name="password" type="password" autoComplete="current-password" required /></Field>
      <FormBanner state={{ error: state.error }} />
      <SubmitButton pending={pending}>Sign in</SubmitButton>
    </form>
  );
}
