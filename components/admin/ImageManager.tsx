"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Star, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { buildImagePath } from "@/lib/supabase/storage";
import { compressImage } from "@/lib/utils/image-compress";
import { deleteImageAction, moveImageAction, registerImageAction, setPrimaryImageAction, updateImageAltAction } from "@/lib/admin/actions/images";
import type { AdminImage } from "@/lib/admin/queries";

const MAX_IMAGES = 12;
type Entity = "dog" | "product";

/** Upload, order, caption, choose the main photo and delete photos. Photos go straight from the browser to Supabase Storage. */
export function ImageManager({ entity, entityId, bucket, images }: { entity: Entity; entityId: string; bucket: string; images: AdminImage[] }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [messages, setMessages] = useState<{ kind: "ok" | "error"; text: string }[]>([]);
  const [pending, start] = useTransition();

  const note = (kind: "ok" | "error", text: string) => setMessages((m) => [...m.slice(-4), { kind, text }]);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    const room = MAX_IMAGES - images.length;
    if (room <= 0) return note("error", `You can add up to ${MAX_IMAGES} photos.`);
    const supabase = createClient();
    const list = [...files].slice(0, room);
    if (files.length > room) note("error", `Only ${room} more photo${room === 1 ? "" : "s"} can be added. The rest were skipped.`);

    for (const file of list) {
      setBusy(file.name);
      try {
        const { blob, ext } = await compressImage(file);
        const path = buildImagePath(entityId, `photo.${ext}`);
        const { error } = await supabase.storage.from(bucket).upload(path, blob, { contentType: blob.type, cacheControl: "31536000", upsert: false });
        if (error) throw new Error(/row-level security|not authorized|policy/i.test(error.message) ? "You are not allowed to upload photos." : error.message);
        const res = await registerImageAction(entity, entityId, path, file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").slice(0, 80));
        if (res.error) { await supabase.storage.from(bucket).remove([path]); throw new Error(res.error); }
        note("ok", `Added ${file.name}`);
      } catch (e) {
        note("error", `${file.name}: ${e instanceof Error ? e.message : "upload failed"}`);
      }
    }
    setBusy(null);
    if (fileRef.current) fileRef.current.value = "";
    router.refresh();
  }

  const act = (fn: () => Promise<{ error?: string }>) =>
    start(async () => { const r = await fn(); if (r.error) note("error", r.error); router.refresh(); });

  const iconBtn = "grid size-8 place-items-center rounded-full bg-white text-brand shadow hover:bg-soft disabled:opacity-40";

  return (
    <section aria-labelledby="photos-h" className="rounded-2xl border border-line bg-white p-5 sm:p-6">
      <h2 id="photos-h" className="font-heading text-lg font-bold text-brand">Photos</h2>
      <p className="mt-1 text-sm text-muted">The main photo is shown first on the website. Photos are resized automatically (JPG, PNG, WebP or AVIF, up to {MAX_IMAGES}).</p>

      <div className="mt-4">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 has-[:disabled]:opacity-60">
          <ImagePlus className="size-4" aria-hidden="true" />
          {busy ? `Uploading ${busy}…` : "Add photos"}
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple disabled={Boolean(busy)} className="sr-only" onChange={(e) => upload(e.target.files)} />
        </label>
      </div>

      <div aria-live="polite" className="mt-3 space-y-1">
        {messages.map((m, i) => <p key={i} className={m.kind === "ok" ? "text-sm text-emerald-800" : "text-sm text-red-700"}>{m.text}</p>)}
      </div>

      {images.length === 0 ? (
        <p className="mt-4 rounded-xl bg-soft p-6 text-center text-sm text-muted">No photos yet. Add at least one so the listing looks complete.</p>
      ) : (
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((img, i) => (
            <li key={img.id} className="overflow-hidden rounded-xl border border-line">
              <div className="relative aspect-[4/3] bg-soft">
                {img.url && <Image src={img.url} alt={img.alt || "Uploaded photo"} fill sizes="(min-width: 1024px) 20vw, (min-width: 640px) 40vw, 100vw" className="object-cover" />}
                {img.isPrimary && <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-accent px-2.5 py-0.5 text-xs font-bold text-brand-950"><Star className="size-3" aria-hidden="true" />Main</span>}
                <div className="absolute right-2 top-2 flex gap-1.5">
                  <button type="button" className={iconBtn} disabled={pending || i === 0} onClick={() => act(() => moveImageAction(entity, img.id, "left"))} aria-label="Move earlier"><ArrowLeft className="size-4" /></button>
                  <button type="button" className={iconBtn} disabled={pending || i === images.length - 1} onClick={() => act(() => moveImageAction(entity, img.id, "right"))} aria-label="Move later"><ArrowRight className="size-4" /></button>
                </div>
              </div>
              <div className="space-y-2 p-3">
                <label className="sr-only" htmlFor={`alt-${img.id}`}>Description of this photo</label>
                <input
                  id={`alt-${img.id}`} defaultValue={img.alt} maxLength={200} placeholder="Describe the photo (for accessibility)"
                  onBlur={(e) => { if (e.target.value !== img.alt) act(() => updateImageAltAction(entity, img.id, e.target.value)); }}
                  className="w-full rounded-lg border border-line px-3 py-2 text-sm"
                />
                <div className="flex items-center justify-between gap-2">
                  {img.isPrimary ? <span className="text-xs font-semibold text-muted">Main photo</span> : (
                    <button type="button" disabled={pending} onClick={() => act(() => setPrimaryImageAction(entity, img.id))} className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-brand hover:border-brand disabled:opacity-60">Make main</button>
                  )}
                  <button type="button" disabled={pending} onClick={() => { if (window.confirm("Delete this photo?")) act(() => deleteImageAction(entity, img.id)); }} className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60">
                    <Trash2 className="size-3.5" aria-hidden="true" />Delete
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
