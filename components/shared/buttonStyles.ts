import { cn } from "@/lib/utils/cn";

export type ButtonVariant = "primary" | "brand" | "outlineLight" | "whatsapp" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-accent text-brand-950 hover:bg-accent-300",
  brand: "bg-brand text-white hover:bg-brand-700",
  outlineLight: "bg-brand text-white border-2 border-mint hover:bg-brand-700",
  whatsapp: "bg-whatsapp text-white hover:bg-whatsapp-700",
  ghost: "bg-transparent text-brand hover:bg-soft",
};

const sizes: Record<ButtonSize, string> = {
  sm: "px-4 py-2 text-sm",
  md: "px-6 py-3 text-sm",
  lg: "px-7 py-3.5 text-base",
};

export function buttonStyles({
  variant = "primary",
  size = "md",
  className,
}: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60",
    variants[variant],
    sizes[size],
    className,
  );
}
