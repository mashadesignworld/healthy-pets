import { NextResponse } from "next/server";
import { contactSchema } from "@/lib/validations/contact";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createPublicClient } from "@/lib/supabase/public";

// Best-effort limiter (per server instance): 5 messages per IP per 10 minutes.
const hits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60_000;
const MAX_HITS = 5;

function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (v.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
  return recent.length > MAX_HITS;
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Please check the form and try again." }, { status: 400 });
  }
  const { website, name, email, phone, subject, message } = parsed.data;

  // Honeypot filled in: pretend it worked so bots learn nothing.
  if (website) return NextResponse.json({ ok: true });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (limited(ip)) return NextResponse.json({ error: "Too many messages. Please wait a few minutes or message us on WhatsApp." }, { status: 429 });

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "The contact form is not available right now. Please message us on WhatsApp." }, { status: 503 });
  }

  const { error } = await createPublicClient()
    .from("contact_enquiries")
    .insert({ type: "contact", name, email, phone: phone || null, subject: subject || null, message });

  if (error) {
    console.error("[contact]", error.message);
    return NextResponse.json({ error: "We couldn’t send your message. Please try again or message us on WhatsApp." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
