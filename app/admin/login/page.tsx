import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getStaff } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { signOutAction } from "@/lib/admin/actions/auth";
import { Logo } from "@/components/shared/Logo";
import { LoginForm } from "@/components/admin/LoginForm";
import { first, type SearchParams } from "@/lib/utils/params";

export const metadata: Metadata = { title: "Admin login", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  if (await getStaff()) redirect("/admin");
  const next = first(sp.next) ?? "/admin";
  const noAccess = first(sp.reason) === "noaccess";

  return (
    <div className="grid min-h-[70vh] place-items-center bg-soft px-4 py-12">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lift">
        <Logo />
        <h1 className="mt-6 text-2xl font-extrabold text-brand">Admin sign in</h1>
        <p className="mt-1 text-sm text-muted">For staff only.</p>

        {!isSupabaseConfigured() && (
          <p role="alert" className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">The website is not connected to Supabase yet. Add your keys to <code>.env.local</code> and restart the site.</p>
        )}
        {noAccess && (
          <div role="alert" className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
            You are signed in, but this account does not have admin access.
            <form action={signOutAction} className="mt-2"><button type="submit" className="font-semibold underline">Sign out and use another account</button></form>
          </div>
        )}

        <div className="mt-6"><LoginForm next={next} /></div>
        <p className="mt-6 text-center text-sm"><Link href="/" className="font-semibold text-accent-700 underline">Back to the website</Link></p>
      </div>
    </div>
  );
}
