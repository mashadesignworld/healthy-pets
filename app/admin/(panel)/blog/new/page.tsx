import type { Metadata } from "next";
import { requireStaff } from "@/lib/auth/session";
import { listBlogCategoriesAdmin } from "@/lib/admin/queries-content";
import { PageTitle } from "@/components/admin/AdminUi";
import { BlogPostForm } from "@/components/admin/BlogPostForm";

export const metadata: Metadata = { title: "Write an article" };
export default async function NewPostPage() {
  const staff = await requireStaff();
  const cats = await listBlogCategoriesAdmin(staff.supabase);
  return (<><PageTitle title="Write an article" subtitle="Save it as a draft first. You can add a cover photo after saving." /><BlogPostForm categories={cats.map((c) => ({ id: c.id, name: c.name }))} /></>);
}
