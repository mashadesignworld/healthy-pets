import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth/session";
import { getSettingsForEdit } from "@/lib/admin/ops-content";
import { BUCKETS, publicImageUrl } from "@/lib/supabase/storage";
import { PageTitle } from "@/components/admin/AdminUi";
import { GalleryManager } from "@/components/admin/GalleryManager";
import { SettingsForm } from "@/components/admin/SettingsForm";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const staff = await requireAdmin();
  const s = await getSettingsForEdit(staff.supabase);
  const url = (p: string) => publicImageUrl(BUCKETS.site, p);
  return (
    <>
      <PageTitle title="Settings" subtitle="Business details shown across the website. Only administrators can change these." />
      <div className="space-y-10">
        <SettingsForm values={s} />
        <GalleryManager
          grooming={s.groomingGallery.map((g) => ({ ...g, beforeUrl: url(g.before), afterUrl: url(g.after) }))}
          training={s.trainingGallery.map((t) => ({ ...t, url: url(t.path) }))}
        />
      </div>
    </>
  );
}
