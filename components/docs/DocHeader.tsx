import { CopyButton } from "@/components/ui/CopyButton";

type Props = {
  section?: string;
  title: string;
  description: string;
  markdown: string;
  copyLabel?: string;
  /** The first docs page gets the largest title. */
  lead?: boolean;
};

export function DocHeader({ section, title, description, markdown, copyLabel = "Copy page as Markdown", lead = false }: Props) {
  return (
    <header className="mb-10">
      {section ? <p className="text-[15px] text-muted">{section}</p> : null}
      <h1 className={`heading mt-2 [overflow-wrap:anywhere] ${lead ? "text-title" : "text-[clamp(2rem,1.6rem+1.2vw,2.75rem)]"}`}>{title}</h1>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-x-10 gap-y-4 border-b border-line pb-6">
        <p className="max-w-[52ch] text-pretty text-lead leading-normal text-muted">{description}</p>
        <div className="-mb-2 inline-flex items-center text-sm text-muted">
          {copyLabel}
          <CopyButton value={markdown} label={copyLabel} />
        </div>
      </div>
    </header>
  );
}
