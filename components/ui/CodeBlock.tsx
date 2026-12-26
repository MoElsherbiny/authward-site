import { highlight } from "@/lib/highlight";
import type { CodeSpec } from "@/lib/docs/types";
import { CopyButton } from "./CopyButton";

type Props = CodeSpec & { bare?: boolean; className?: string };

/** Server-rendered, highlighted code with a copy button. */
export async function CodeBlock({ code, lang, filename, bare = false, className }: Props) {
  const html = await highlight(code, lang);
  const frame = bare ? "" : "overflow-hidden rounded-lg border border-line bg-panel";
  // A bare block sits inside a frame (tabs), so it adds no outer margin of its own.
  const margin = className ?? (bare ? "" : "my-4");

  return (
    <div dir="ltr" className={`group relative ${margin} ${frame}`}>
      {filename ? (
        <div className="flex items-center justify-between border-b border-line px-4 py-2 font-mono text-xs text-subtle">
          <span>{filename}</span>
          <CopyButton value={code.trim()} />
        </div>
      ) : (
        <CopyButton
          value={code.trim()}
          className="absolute right-2 top-2 bg-panel/85 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
        />
      )}
      <div className="code-html" dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
