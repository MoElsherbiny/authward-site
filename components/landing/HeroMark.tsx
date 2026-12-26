/** A large, glossy version of the logo mark that floats gently. */
export function HeroMark() {
  return (
    <div className="relative animate-float">
      <div aria-hidden className="absolute inset-0 rounded-[28px] bg-fg/20 blur-2xl" />
      <div className="relative flex h-24 w-24 items-center overflow-hidden justify-center rounded-[28px] border border-fg/20 bg-gradient-to-b from-fg/[0.14] to-fg/[0.02] shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_20px_50px_-20px_var(--glow)]">
        <span aria-hidden className="absolute inset-x-0 top-0 h-1/2 rounded-b-[40px] bg-gradient-to-b from-white/40 to-transparent dark:from-white/20" />
        <svg viewBox="0 0 32 32" aria-hidden className="relative h-12 w-12 drop-shadow-[0_0_14px_var(--glow)]">
          <path d="M16 4.5 27.5 16 16 27.5 4.5 16Z" className="fill-none stroke-fg" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M16 11 21 16 16 21 11 16Z" className="fill-fg" />
        </svg>
      </div>
    </div>
  );
}
