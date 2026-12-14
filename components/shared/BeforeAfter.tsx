import type { GalleryPair } from "@/lib/config/settings";
import { BUCKETS, publicImageUrl } from "@/lib/supabase/storage";
import { Photo } from "./Photo";

/** Before / after pairs stored as paths in the site-assets bucket (site_settings → grooming_gallery). Renders nothing when empty. */
export function BeforeAfter({ pairs }: { pairs: GalleryPair[] }) {
  const items = pairs.map((p) => ({ ...p, b: publicImageUrl(BUCKETS.site, p.before), a: publicImageUrl(BUCKETS.site, p.after) })).filter((p) => p.b && p.a);
  if (!items.length) return null;
  return (
    <ul className="grid gap-5 sm:grid-cols-2">
      {items.map((p) => (
        <li key={p.before} className="overflow-hidden rounded-2xl bg-white shadow-card">
          <div className="grid grid-cols-2 gap-0.5">
            <figure className="relative">
              <Photo src={p.b} alt="Before grooming" sizes="(min-width: 640px) 25vw, 50vw" className="aspect-square" />
              <figcaption className="absolute left-2 top-2 rounded-full bg-black/60 px-2.5 py-0.5 text-xs font-semibold text-white">Before</figcaption>
            </figure>
            <figure className="relative">
              <Photo src={p.a} alt="After grooming" sizes="(min-width: 640px) 25vw, 50vw" className="aspect-square" />
              <figcaption className="absolute left-2 top-2 rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-brand-950">After</figcaption>
            </figure>
          </div>
          {p.caption && <p className="p-3 text-sm text-muted">{p.caption}</p>}
        </li>
      ))}
    </ul>
  );
}
