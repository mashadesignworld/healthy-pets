"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { buildImagePath } from "@/lib/supabase/storage";
import { compressImage } from "@/lib/utils/image-compress";
import { setSingleImageAction } from "@/lib/admin/actions/images";

type Kind = "grooming" | "programme" | "trainer" | "post";

/** One photo for a record (service, programme, person, article cover). Uploaded straight to Supabase Storage after resizing. */
export function SingleImageField({ kind, id, bucket, imageUrl, label, hint, shape = "wide" }: {
  kind: Kind; id: string; bucket: string; imageUrl?: string; label: string; hint?: string; shape?: "wide" | "portrait";
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string }>();

  async function upload(file: File | undefined) {
    if (!file) return;
    setBusy(true); setMessage(undefined);
    const supabase = createClient();
    let path = "";
    try {
      const { blob, ext } = await compressImage(file);
      path = buildImagePath(id, `photo.${ext}`);
      const { error } = await supabase.storage.from(bucket).upload(path, blob, { contentType: blob.type, cacheControl: "31536000", upsert: false });
      if (error) throw new Error(/row-level security|not authorized|policy/i.test(error.message) ? "You are not allowed to upload photos." : error.message);
      const res = await setSingleImageAction(kind, id, path);
      if (res.error) { await supabase.storage.from(bucket).remove([path]); throw new Error(res.error); }
      setMessage({ kind: "ok", text: "Photo saved." });
      router.refresh();
    } catch (e) {
      setMessage({ kind: "error", text: e instanceof Error ? e.message : "Upload failed." });
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function remove() {
    if (!window.confirm("Remove this photo?")) return;
    setBusy(true);
    const res = await setSingleImageAction(kind, id, null);
    setMessage(res.error ? { kind: "error", text: res.error } : { kind: "ok", text: "Photo removed." });
    setBusy(false);
    router.refresh();
  }

  return (
    <section aria-label={label} className="rounded-2xl border border-line bg-white p-5 sm:p-6">
      <h2 className="font-heading text-lg font-bold text-brand">{label}</h2>
      {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
      <div className="mt-4 flex flex-wrap items-start gap-5">
        <div className={`relative overflow-hidden rounded-xl bg-soft ${shape === "portrait" ? "aspect-[4/5] w-40" : "aspect-[16/10] w-64"}`}>
          {imageUrl ? <Image src={imageUrl} alt="" fill sizes="256px" className="object-cover" /> : <span className="absolute inset-0 grid place-items-center px-3 text-center text-xs text-muted">No photo yet</span>}
        </div>
        <div className="space-y-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 has-[:disabled]:opacity-60">
            <ImagePlus className="size-4" aria-hidden="true" />{busy ? "Working…" : imageUrl ? "Replace photo" : "Add photo"}
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={busy} className="sr-only" onChange={(e) => upload(e.target.files?.[0])} />
          </label>
          {imageUrl && (
            <button type="button" disabled={busy} onClick={remove} className="flex items-center gap-1.5 text-sm font-semibold text-red-700 hover:underline disabled:opacity-60"><Trash2 className="size-4" aria-hidden="true" />Remove photo</button>
          )}
          <div aria-live="polite">{message && <p className={message.kind === "ok" ? "text-sm text-emerald-800" : "text-sm text-red-700"}>{message.text}</p>}</div>
        </div>
      </div>
    </section>
  );
}
