"use client";

import { useState } from "react";
import { savePostAction } from "@/lib/admin/actions/blog";
import { Markdown } from "@/components/blog/Markdown";
import type { BlogPost } from "@/types/database";
import { Check, Field, FormBanner, Section, SelectInput, SubmitButton, TextArea, TextInput } from "./fields";
import { useServerForm } from "./useServerForm";

/** East Africa Time date (YYYY-MM-DD) of a stored timestamp. */
const eatDate = (iso?: string | null) => (iso ? new Date(new Date(iso).getTime() + 3 * 3600_000).toISOString().slice(0, 10) : "");

export function BlogPostForm({ post, categories }: { post?: BlogPost; categories: { id: string; name: string }[] }) {
  const { state, pending, onSubmit, errors } = useServerForm(savePostAction);
  const [content, setContent] = useState(post?.content ?? "");
  const [tab, setTab] = useState<"write" | "preview">("write");
  const p = post;
  const tabBtn = (on: boolean) => `rounded-full px-4 py-1.5 text-sm font-semibold ${on ? "bg-brand text-white" : "bg-soft text-brand hover:bg-line"}`;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      {p && <input type="hidden" name="id" value={p.id} />}
      <Section title="Article">
        <Field label="Title" name="title" error={errors.title} className="sm:col-span-2"><TextInput name="title" defaultValue={p?.title} error={errors.title} required maxLength={200} /></Field>
        <Field label="Category" name="category_id" optional>
          <SelectInput name="category_id" defaultValue={p?.category_id ?? ""}><option value="">No category</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</SelectInput>
        </Field>
        <Field label="Author" name="author_name" error={errors.author_name} optional><TextInput name="author_name" defaultValue={p?.author_name ?? ""} error={errors.author_name} /></Field>
        <Field label="Summary" name="excerpt" error={errors.excerpt} optional className="sm:col-span-2" hint="One or two sentences shown on cards and in search results (max 400 characters)."><TextArea name="excerpt" rows={2} defaultValue={p?.excerpt ?? ""} error={errors.excerpt} maxLength={400} /></Field>
      </Section>

      <fieldset className="rounded-2xl border border-line bg-white p-5 sm:p-6">
        <legend className="px-2 font-heading text-lg font-bold text-brand">Content</legend>
        <div className="mb-3 flex items-center gap-2" role="tablist" aria-label="Editor mode">
          <button type="button" role="tab" aria-selected={tab === "write"} onClick={() => setTab("write")} className={tabBtn(tab === "write")}>Write</button>
          <button type="button" role="tab" aria-selected={tab === "preview"} onClick={() => setTab("preview")} className={tabBtn(tab === "preview")}>Preview</button>
        </div>
        <div className={tab === "write" ? "" : "hidden"}>
          <label htmlFor="content" className="sr-only">Article content</label>
          <TextArea name="content" rows={18} value={content} onChange={(e) => setContent(e.target.value)} error={errors.content} className="font-mono text-[13px]" />
          <p className="mt-2 text-xs text-muted"># Heading, ## Smaller heading, **bold**, *italic*, - list item, 1. numbered item, &gt; quote, [link text](https://…), ![photo description](https://…)</p>
        </div>
        {tab === "preview" && (
          <div className="min-h-40 rounded-xl border border-line p-5">{content.trim() ? <Markdown source={content} /> : <p className="text-muted">Nothing to preview yet.</p>}</div>
        )}
        {errors.content && <p role="alert" className="mt-2 text-sm text-red-700">{errors.content}</p>}
      </fieldset>

      <Section title="Publishing">
        <Field label="Status" name="status">
          <SelectInput name="status" defaultValue={p?.status ?? "draft"}><option value="draft">Draft (hidden)</option><option value="published">Published</option></SelectInput>
        </Field>
        <Field label="Publish date" name="publish_date" error={errors.publish_date} optional hint="Leave empty to publish now. A future date (East Africa Time) schedules it.">
          <TextInput name="publish_date" type="date" defaultValue={eatDate(p?.published_at)} error={errors.publish_date} />
        </Field>
        <Check name="is_featured" label="Featured article" hint="Shown at the top of the Blog page." defaultChecked={p?.is_featured} />
      </Section>

      <Section title="Search engines" description="Optional. If empty, the title and summary are used.">
        <Field label="Search title" name="seo_title" error={errors.seo_title} optional hint="Up to 70 characters."><TextInput name="seo_title" defaultValue={p?.seo_title ?? ""} error={errors.seo_title} maxLength={70} /></Field>
        <Field label="Cover photo description" name="cover_image_alt" error={errors.cover_image_alt} optional hint="Describe the cover photo for accessibility."><TextInput name="cover_image_alt" defaultValue={p?.cover_image_alt ?? ""} error={errors.cover_image_alt} maxLength={200} /></Field>
        <Field label="Search description" name="seo_description" error={errors.seo_description} optional className="sm:col-span-2" hint="Up to 200 characters."><TextArea name="seo_description" rows={2} defaultValue={p?.seo_description ?? ""} error={errors.seo_description} maxLength={200} /></Field>
        <Field label="Web address" name="slug" error={errors.slug} optional hint="Leave blank to create it from the title."><TextInput name="slug" defaultValue={p?.slug ?? ""} error={errors.slug} /></Field>
      </Section>

      <FormBanner state={state} />
      <SubmitButton pending={pending}>{p ? "Save changes" : "Create article"}</SubmitButton>
    </form>
  );
}
