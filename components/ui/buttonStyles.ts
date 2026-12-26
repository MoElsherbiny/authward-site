export type ButtonVariant = "solid" | "ghost" | "danger";
export type ButtonSize = "sm" | "md";

/** One source of truth for every button and button-styled link. Never underlined. */
const base =
  "inline-flex select-none items-center justify-center gap-3 whitespace-nowrap font-medium no-underline transition-colors duration-150 disabled:pointer-events-none disabled:opacity-40";

const sizes: Record<ButtonSize, string> = {
  sm: "h-10 rounded-md px-4 text-sm",
  md: "h-12 rounded-full px-6 text-base",
};

const variants: Record<ButtonVariant, string> = {
  solid: "bg-fg text-ink hover:bg-fg/85",
  ghost: "border border-line bg-ink text-fg hover:bg-raised",
  danger: "text-one hover:bg-one/10",
};

export function buttonClass(variant: ButtonVariant = "solid", size: ButtonSize = "md", extra = "") {
  return `${base} ${sizes[size]} ${variants[variant]} ${extra}`.trim();
}

/** Square icon buttons in the header: a full touch target on phones. */
export const iconButton =
  "inline-flex h-11 w-11 max-[359px]:w-9 shrink-0 rounded-md items-center justify-center text-muted transition-colors duration-150 hover:bg-raised hover:text-fg";
