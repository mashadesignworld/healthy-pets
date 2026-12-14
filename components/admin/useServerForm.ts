"use client";

import { useState, useTransition, type FormEvent } from "react";
import type { ActionState } from "@/lib/admin/form";

/**
 * Submits a form to a server action without React 19's automatic form reset,
 * so a validation error never wipes what the person typed.
 */
export function useServerForm(action: (formData: FormData) => Promise<ActionState>) {
  const [state, setState] = useState<ActionState>({});
  const [pending, start] = useTransition();
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    start(async () => setState(await action(fd)));
  };
  return { state, pending, onSubmit, errors: state.fieldErrors ?? {} };
}
