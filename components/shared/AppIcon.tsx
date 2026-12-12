import { BookOpen, Bed, Bone, Dog, GraduationCap, Heart, ListChecks, MessageCircle, PawPrint, Scissors, Search, ShieldCheck, ShoppingBag, type LucideProps } from "lucide-react";
import type { ComponentType } from "react";
import type { IconName } from "@/types";

const icons: Record<IconName, ComponentType<LucideProps>> = {
  paw: PawPrint, bag: ShoppingBag, scissors: Scissors, cap: GraduationCap, heart: Heart, shield: ShieldCheck,
  bone: Bone, bed: Bed, dog: Dog, book: BookOpen, message: MessageCircle, search: Search, list: ListChecks,
};

export function AppIcon({ name, ...props }: { name: IconName } & LucideProps) {
  const Icon = icons[name];
  return <Icon aria-hidden="true" {...props} />;
}
