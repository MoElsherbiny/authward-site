import type { ReactNode } from "react";

/**
 * Opens and closes its content at its natural height. Closed content stays in the page,
 * but `inert` keeps it away from the keyboard and screen readers. The motion can be
 * turned round halfway, because it is one CSS transition.
 */
export function Collapse({ id, open, children }: { id: string; open: boolean; children: ReactNode }) {
  return (
    <div id={id} inert={!open} data-open={open} className="collapse-panel">
      <div>{children}</div>
    </div>
  );
}
