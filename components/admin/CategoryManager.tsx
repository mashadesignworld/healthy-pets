"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteBlogCategoryAction, deleteProductCategoryAction, saveBlogCategoryAction, saveProductCategoryAction } from "@/lib/admin/actions/blog";
import { inputClass } from "./fields";
import { useServerForm } from "./useServerForm";

export type CategoryRowData = { id: string; name: string; slug: string; description: string | null; sort_order: number; parent_id?: string | null; is_active?: boolean; count: number };
type Kind = "product" | "blog";

function Row({ kind, category, parents }: { kind: Kind; category?: CategoryRowData; parents: { id: string; name: string }[] }) {
  const router = useRouter();
  const formId = category ? `cat-${category.id}` : "cat-new";
  const save = kind === "product" ? saveProductCategoryAction : saveBlogCategoryAction;
  const { state, pending, onSubmit } = useServerForm(async (fd) => {
    const r = await save(fd);
    if (r.ok) { if (!category) (document.getElementById(formId) as HTMLFormElement | null)?.reset(); router.refresh(); }
    return r;
  });
  const [del, startDel] = useTransition();
  const [delError, setDelError] = useState<string>();
  const remove = () => {
    if (!category || !window.confirm(`Delete “${category.name}”? ${kind === "product" ? "Products in it will become uncategorised." : "Articles in it will become uncategorised."}`)) return;
    startDel(async () => { const r = await (kind === "product" ? deleteProductCategoryAction : deleteBlogCategoryAction)(category.id); if (r.error) setDelError(r.error); router.refresh(); });
  };
  const cell = `${inputClass} py-2`;
  return (
    <form id={formId} onSubmit={onSubmit} noValidate className="grid gap-2 rounded-xl border border-line p-3 sm:grid-cols-[1.3fr_1.1fr_1.2fr_4.5rem_auto] sm:items-center">
      {category && <input type="hidden" name="id" value={category.id} />}
      <input name="name" aria-label="Name" placeholder="Name" defaultValue={category?.name} className={cell} />
      <input name="slug" aria-label="Web address" placeholder="Web address (auto)" defaultValue={category?.slug ?? ""} className={cell} />
      {kind === "product" ? (
        <select name="parent_id" aria-label="Parent category" defaultValue={category?.parent_id ?? ""} className={cell}>
          <option value="">Top level</option>
          {parents.filter((p) => p.id !== category?.id).map((p) => <option key={p.id} value={p.id}>Inside: {p.name}</option>)}
        </select>
      ) : (
        <input name="description" aria-label="Description" placeholder="Description (optional)" defaultValue={category?.description ?? ""} className={cell} />
      )}
      <input name="sort_order" aria-label="Order" type="number" min="0" defaultValue={category?.sort_order ?? 0} className={cell} />
      <div className="flex flex-wrap items-center gap-2">
        {kind === "product" && <label className="flex items-center gap-1.5 text-xs font-semibold text-muted"><input type="checkbox" name="is_active" defaultChecked={category?.is_active ?? true} className="accent-[var(--color-brand)]" />Shown</label>}
        <button type="submit" disabled={pending} className="rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-700 disabled:opacity-60">{pending ? "…" : category ? "Save" : "Add"}</button>
        {category && <button type="button" disabled={del} onClick={remove} className="rounded-full px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50">Delete</button>}
        {category && <span className="text-xs text-muted">{category.count} {kind === "product" ? "products" : "articles"}</span>}
      </div>
      {(state.error || delError) && <p role="alert" className="text-sm text-red-700 sm:col-span-5">{state.error ?? delError}</p>}
      {state.ok && <p role="status" className="text-sm text-emerald-800 sm:col-span-5">{state.message}</p>}
    </form>
  );
}

export function CategoryManager({ kind, categories }: { kind: Kind; categories: CategoryRowData[] }) {
  const parents = categories.filter((c) => !c.parent_id).map((c) => ({ id: c.id, name: c.name }));
  return (
    <div className="space-y-3">
      {categories.map((c) => <Row key={c.id} kind={kind} category={c} parents={parents} />)}
      <div className="pt-4"><p className="mb-2 text-sm font-semibold text-brand">Add a category</p><Row kind={kind} parents={parents} /></div>
    </div>
  );
}
