export type ButtonVariant = "solid" | "ghost" | "danger";
export type ButtonSize = "sm" | "md";

/** One source of truth for every button and button-styled link. Never underlined. */
const base =
  "inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium no-underline transition-[background-color,border-color,color,opacity,translate] duration-150 active:translate-y-px disabled:pointer-events-none disabled:opacity-40";

const sizes: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-sm",
  md: "h-10 px-4 text-sm",
};

const variants: Record<ButtonVariant, string> = {
  solid: "bg-fg text-ink shadow-[0_0_24px_-6px_var(--glow)] hover:bg-fg/90",
  ghost: "border border-line bg-ink text-fg hover:border-fg/30 hover:bg-fg/5",
  danger: "text-red-500 hover:bg-red-500/10",
};

export function buttonClass(variant: ButtonVariant = "solid", size: ButtonSize = "md", extra = "") {
  return `${base} ${sizes[size]} ${variants[variant]} ${extra}`.trim();
}
