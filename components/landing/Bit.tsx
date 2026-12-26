/** One digit that rolls between 0 and 1. Decorative: the control around it carries the state. */
export function Bit({ on, className = "" }: { on: boolean; className?: string }) {
  return (
    <span aria-hidden data-on={on} className={`bit font-mono font-medium ${className}`}>
      <span>
        <span className="text-zero">0</span>
        <span className="text-one">1</span>
      </span>
    </span>
  );
}
