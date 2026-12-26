import { CopyButton } from "@/components/ui/CopyButton";

const COMMAND = "npx @authward/cli init";

export function InstallCommand() {
  return (
    <div dir="ltr" className="flex h-12 items-center justify-between gap-3 rounded-lg border border-line bg-panel ps-4 pe-1 font-mono text-[15px]">
      <div className="flex min-w-0 items-center gap-3 overflow-x-auto [scrollbar-width:none]">
        <span aria-hidden className="select-none text-zero">$</span>
        <code className="whitespace-nowrap text-fg">{COMMAND}</code>
      </div>
      <CopyButton value={COMMAND} label="Copy install command" className="shrink-0" />
    </div>
  );
}
