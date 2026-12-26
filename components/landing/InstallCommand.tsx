import { CopyButton } from "@/components/ui/CopyButton";

const COMMAND = "npx @authward/cli init";

export function InstallCommand() {
  return (
    <div
      dir="ltr"
      className="flex items-center justify-between gap-3 rounded-lg border border-line bg-panel/80 py-2 pe-2 ps-4 font-mono text-sm backdrop-blur transition-colors hover:border-fg/25"
    >
      <div className="flex min-w-0 items-center gap-2.5 overflow-x-auto [scrollbar-width:none]">
        <span aria-hidden className="select-none text-subtle">$</span>
        <code className="whitespace-nowrap text-fg">{COMMAND}</code>
      </div>
      <CopyButton value={COMMAND} label="Copy install command" className="shrink-0" />
    </div>
  );
}
