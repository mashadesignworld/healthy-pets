import { NextResponse } from "next/server";
import { newsletterSchema } from "@/lib/validations/newsletter";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = newsletterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid email address" }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Newsletter sign-up is not available yet. Please try again later." }, { status: 503 });
  }

  const supabase = await createClient();
  // Stored in contact_enquiries (type = 'newsletter'); created by the Phase 2 migrations.
  const { error } = await supabase
    .from("contact_enquiries")
    .insert({ type: "newsletter", email: parsed.data.email, message: "Newsletter subscription" });

  // 23505 = already subscribed. Treat as success so we never reveal who is on the list.
  if (error && error.code !== "23505") {
    return NextResponse.json({ error: "We couldn’t save your sign-up. Please try again." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
