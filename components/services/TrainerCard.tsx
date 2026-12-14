import type { TrainerCardData } from "@/lib/data/services";
import { AppIcon } from "@/components/shared/AppIcon";
import { Photo } from "@/components/shared/Photo";

export function TrainerCard({ trainer }: { trainer: TrainerCardData }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-card">
      <Photo src={trainer.photoUrl} alt={trainer.name} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="aspect-[4/5]" fallback={<AppIcon name="paw" />} />
      <div className="p-5">
        <h3 className="font-heading text-lg font-bold text-brand">{trainer.name}</h3>
        {trainer.roleTitle && <p className="text-sm font-medium text-accent-700">{trainer.roleTitle}</p>}
        {trainer.bio && <p className="mt-2 text-sm text-ink/85">{trainer.bio}</p>}
        {trainer.specialties.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {trainer.specialties.map((s) => <li key={s} className="rounded-full bg-soft px-2.5 py-0.5 text-xs font-semibold text-brand">{s}</li>)}
          </ul>
        )}
      </div>
    </article>
  );
}
