/** Small plus marks on the corners of a bordered box, a detail used across the site. */
export function PlusCorners() {
  const base = "pointer-events-none absolute h-3 w-3 text-subtle";
  const plus = (
    <svg viewBox="0 0 12 12" className="h-3 w-3 stroke-current" strokeWidth={1}>
      <path d="M6 0v12M0 6h12" />
    </svg>
  );
  return (
    <>
      <span aria-hidden className={`${base} -left-1.5 -top-1.5`}>{plus}</span>
      <span aria-hidden className={`${base} -right-1.5 -top-1.5`}>{plus}</span>
      <span aria-hidden className={`${base} -bottom-1.5 -left-1.5`}>{plus}</span>
      <span aria-hidden className={`${base} -bottom-1.5 -right-1.5`}>{plus}</span>
    </>
  );
}
