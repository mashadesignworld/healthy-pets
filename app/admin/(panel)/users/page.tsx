import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/session";
import { listStaff } from "@/lib/admin/ops-content";
import { PageTitle } from "@/components/admin/AdminUi";
import { UsersManager } from "@/components/admin/UsersManager";

export const metadata: Metadata = { title: "Users" };

export default async function UsersPage() {
  const staff = await requireAdmin();
  const users = await listStaff(staff.supabase);
  return (
    <>
      <PageTitle title="Users" subtitle="Who can sign in to this admin area." />
      <div className="mb-6 max-w-3xl rounded-2xl bg-white p-5 text-sm text-ink/90 shadow-card">
        <h2 className="font-heading text-base font-bold text-brand">Adding someone new</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          <li>In Supabase, go to <strong>Authentication → Users → Add user → Create new user</strong>. Enter their email and a password, and tick “Auto Confirm User”.</li>
          <li>Refresh this page. They appear below as “No access”.</li>
          <li>Choose <strong>Editor</strong> (dogs, products, content) or <strong>Admin</strong> (everything, including settings and users), then Save.</li>
        </ol>
        <p className="mt-3 text-muted">To remove someone’s access, set them back to “No access”. You can’t change your own role.</p>
      </div>
      <div className="max-w-5xl"><UsersManager users={users} selfId={staff.userId} /></div>
    </>
  );
}
