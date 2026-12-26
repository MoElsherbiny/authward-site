import { CopyButton } from "@/components/ui/CopyButton";

type Props = {
  section?: string;
  title: string;
  description: string;
  markdown: string;
  copyLabel?: string;
};

export function DocHeader({ section, title, description, markdown, copyLabel = "Copy page as Markdown" }: Props) {
  return (
    <header className="mb-8 border-b border-line pb-6">
      {section ? <p className="text-xs uppercase tracking-wider text-subtle">{section}</p> : null}
      <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
      <p className="mt-3 text-lg text-muted">{description}</p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <div className="inline-flex items-center gap-1 rounded-md border border-line ps-3 text-xs text-subtle">
          {copyLabel}
          <CopyButton value={markdown} label={copyLabel} />
        </div>
      </div>
    </header>
  );
}
