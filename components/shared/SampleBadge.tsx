/** Marks demonstration content so it is never mistaken for real catalogue data. */
export function SampleBadge({ children = "Sample" }: { children?: string }) {
  return (
    <span className="rounded-full bg-mint px-2.5 py-0.5 text-[11px] font-semibold text-brand-950">{children}</span>
  );
}
