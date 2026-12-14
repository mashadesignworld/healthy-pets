"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { text, type ActionState } from "@/lib/admin/form";

const credentials = z.object({ email: z.string().email(), password: z.string().min(1) });

/** Only allow redirects back into /admin (never to another site). */
const safeNext = (v: string) => (v.startsWith("/admin") && !v.startsWith("//") && !v.includes("\\") ? v : "/admin");

export async function signInAction(formData: FormData): Promise<ActionState> {
  if (!isSupabaseConfigured()) return { error: "The website is not connected to Supabase yet. Check .env.local and restart." };
  const parsed = credentials.safeParse({ email: text(formData, "email"), password: String(formData.get("password") ?? "") });
  if (!parsed.success) return { error: "Enter your email and password." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: "Incorrect email or password." };    // same message for every failure: reveals nothing

  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = user ? await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle() : { data: null };
  if (!profile || (profile.role !== "editor" && profile.role !== "admin")) {
    await supabase.auth.signOut();
    return { error: "This account does not have admin access." };
  }
  redirect(safeNext(text(formData, "next")));
}

export async function signOutAction(): Promise<void> {
  if (isSupabaseConfigured()) await (await createClient()).auth.signOut();
  redirect("/admin/login");
}
