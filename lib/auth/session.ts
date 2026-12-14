import { cache } from "react";
import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export type StaffRole = "editor" | "admin";
export type StaffContext = { supabase: SupabaseClient; userId: string; email: string; role: StaffRole; fullName: string | null };

/** The signed-in staff member (editor or admin), or null. Verified with Supabase on every request. */
export const getStaff = cache(async (): Promise<StaffContext | null> => {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from("profiles").select("role, full_name").eq("id", user.id).maybeSingle();
  if (!profile || (profile.role !== "editor" && profile.role !== "admin")) return null;
  return { supabase, userId: user.id, email: user.email ?? "", role: profile.role as StaffRole, fullName: profile.full_name };
});

/** For pages: redirect to the login page unless the user is staff. */
export async function requireStaff(): Promise<StaffContext> {
  const staff = await getStaff();
  if (!staff) redirect("/admin/login?reason=noaccess");
  return staff;
}

/** For admin-only pages. */
export async function requireAdmin(): Promise<StaffContext> {
  const staff = await requireStaff();
  if (staff.role !== "admin") redirect("/admin?denied=1");
  return staff;
}
