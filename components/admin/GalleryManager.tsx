"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { BUCKETS } from "@/lib/supabase/storage";
import { compressImage } from "@/lib/utils/image-compress";
import { addGroomingPairAction, addTrainingPhotoAction, removeGalleryItemAction } from "@/lib/admin/actions/settings";
import { inputClass } from "./fields";

export type GroomingPairView = { before: string; after: string; caption?: string; beforeUrl?: string; afterUrl?: string };
export type TrainingPhotoView = { path: string; caption?: string; url?: string };

const newPath = (ext: string) => `gallery/${globalThis.crypto.randomUUID()}.${ext}`;

export function GalleryManager({ grooming, training }: { grooming: GroomingPairView[]; training: TrainingPhotoView[] }) {
  const router = useRouter();
  const beforeRef = useRef<HTMLInputElement>(null), afterRef = useRef<HTMLInputElement>(null), trainRef = useRef<HTMLInputElement>(null);
  const [caption, setCaption] = useState(""), [trainCaption, setTrainCaption] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "error"; text: string }>();

  async function put(file: File): Promise<string> {
    const { blob, ext } = await compressImage(file);
    const path = newPath(ext);
    const { error } = await createClient().storage.from(BUCKETS.site).upload(path, blob, { contentType: blob.type, cacheControl: "31536000", upsert: false });
    if (error) throw new Error(/row-level security|not authorized|policy/i.test(error.message) ? "You are not allowed to upload photos." : error.message);
    return path;
  }
  const drop = (paths: string[]) => createClient().storage.from(BUCKETS.site).remove(paths);

  async function addPair() {
    const b = beforeRef.current?.files?.[0], a = afterRef.current?.files?.[0];
    if (!b || !a) return setMsg({ kind: "error", text: "Choose both a before photo and an after photo." });
    setBusy(true); setMsg(undefined);
    const uploaded: string[] = [];
    try {
      const bp = await put(b); uploaded.push(bp);
      const ap = await put(a); uploaded.push(ap);
      const r = await addGroomingPairAction(bp, ap, caption);
      if (r.error) throw new Error(r.error);
      setMsg({ kind: "ok", text: "Before and after added." }); setCaption("");
      if (beforeRef.current) beforeRef.current.value = ""; if (afterRef.current) afterRef.current.value = "";
      router.refresh();
    } catch (e) {
      if (uploaded.length) await drop(uploaded);
      setMsg({ kind: "error", text: e instanceof Error ? e.message : "Upload failed." });
    } finally { setBusy(false); }
  }

  async function addTraining() {
    const f = trainRef.current?.files?.[0];
    if (!f) return setMsg({ kind: "error", text: "Choose a photo first." });
    setBusy(true); setMsg(undefined);
    let path = "";
    try {
      path = await put(f);
      const r = await addTrainingPhotoAction(path, trainCaption);
      if (r.error) throw new Error(r.error);
      setMsg({ kind: "ok", text: "Photo added." }); setTrainCaption("");
      if (trainRef.current) trainRef.current.value = "";
      router.refresh();
    } catch (e) {
      if (path) await drop([path]);
      setMsg({ kind: "error", text: e instanceof Error ? e.message : "Upload failed." });
    } finally { setBusy(false); }
  }

  async function remove(kind: "grooming_gallery" | "training_gallery", index: number) {
    if (!window.confirm("Remove this from the gallery?")) return;
    setBusy(true);
    const r = await removeGalleryItemAction(kind, index);
    setMsg(r.error ? { kind: "error", text: r.error } : { kind: "ok", text: "Removed." });
    setBusy(false); router.refresh();
  }

  const thumb = "relative aspect-square overflow-hidden rounded-lg bg-soft";
  const file = "block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-soft file:px-4 file:py-2 file:text-sm file:font-semibold file:text-brand";
  return (
    <div className="space-y-8">
      <div aria-live="polite">{msg && <p className={msg.kind === "ok" ? "text-sm text-emerald-800" : "text-sm text-red-700"}>{msg.text}</p>}</div>

      <section aria-labelledby="g-h" className="rounded-2xl border border-line bg-white p-5 sm:p-6">
        <h2 id="g-h" className="font-heading text-lg font-bold text-brand">Grooming: before and after</h2>
        <p className="mt-1 text-sm text-muted">Shown on the Grooming page. You can add up to 24.</p>
        {grooming.length > 0 && (
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {grooming.map((g, i) => (
              <li key={g.before} className="rounded-xl border border-line p-3">
                <div className="grid grid-cols-2 gap-2">
                  <div className={thumb}>{g.beforeUrl && <Image src={g.beforeUrl} alt="Before" fill sizes="160px" className="object-cover" />}</div>
                  <div className={thumb}>{g.afterUrl && <Image src={g.afterUrl} alt="After" fill sizes="160px" className="object-cover" />}</div>
                </div>
                <div className="mt-2 flex items-center justify-between gap-2"><span className="truncate text-sm text-muted">{g.caption || "No caption"}</span>
                  <button type="button" disabled={busy} onClick={() => remove("grooming_gallery", i)} className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"><Trash2 className="size-3.5" aria-hidden="true" />Remove</button></div>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div><label htmlFor="g-before" className="mb-1 block text-sm font-semibold text-brand">Before photo</label><input id="g-before" ref={beforeRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className={file} /></div>
          <div><label htmlFor="g-after" className="mb-1 block text-sm font-semibold text-brand">After photo</label><input id="g-after" ref={afterRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className={file} /></div>
          <div className="sm:col-span-2"><label htmlFor="g-caption" className="mb-1 block text-sm font-semibold text-brand">Caption <span className="font-normal text-muted">(optional)</span></label><input id="g-caption" value={caption} onChange={(e) => setCaption(e.target.value)} maxLength={160} className={inputClass} placeholder="e.g. Golden retriever, full groom" /></div>
        </div>
        <button type="button" disabled={busy} onClick={addPair} className="mt-4 rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60">{busy ? "Working…" : "Add before and after"}</button>
      </section>

      <section aria-labelledby="t-h" className="rounded-2xl border border-line bg-white p-5 sm:p-6">
        <h2 id="t-h" className="font-heading text-lg font-bold text-brand">Training gallery</h2>
        <p className="mt-1 text-sm text-muted">Shown on the Training page.</p>
        {training.length > 0 && (
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {training.map((t, i) => (
              <li key={t.path}>
                <div className={thumb}>{t.url && <Image src={t.url} alt={t.caption ?? "Training photo"} fill sizes="160px" className="object-cover" />}</div>
                <div className="mt-1 flex items-center justify-between gap-1"><span className="truncate text-xs text-muted">{t.caption || "No caption"}</span>
                  <button type="button" disabled={busy} onClick={() => remove("training_gallery", i)} aria-label="Remove photo" className="rounded-full p-1.5 text-red-700 hover:bg-red-50"><Trash2 className="size-3.5" /></button></div>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div><label htmlFor="t-file" className="mb-1 block text-sm font-semibold text-brand">Photo</label><input id="t-file" ref={trainRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className={file} /></div>
          <div><label htmlFor="t-caption" className="mb-1 block text-sm font-semibold text-brand">Caption <span className="font-normal text-muted">(optional)</span></label><input id="t-caption" value={trainCaption} onChange={(e) => setTrainCaption(e.target.value)} maxLength={160} className={inputClass} /></div>
        </div>
        <button type="button" disabled={busy} onClick={addTraining} className="mt-4 rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60">{busy ? "Working…" : "Add photo"}</button>
      </section>
    </div>
  );
}
