import { CodeBlock } from "@/components/ui/CodeBlock";
import { Callout } from "@/components/ui/Callout";
import { Tabs } from "@/components/ui/Tabs";
import type { Block } from "@/lib/docs/types";
import { Cards } from "./Cards";
import { Gallery } from "./Gallery";
import { Heading } from "./Heading";
import { Inline } from "./Inline";
import { Steps } from "./Steps";

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "p": return <p><Inline text={block.text} /></p>;
    case "h2": return <Heading level={2} text={block.text} />;
    case "h3": return <Heading level={3} text={block.text} {...(block.id ? { id: block.id } : {})} />;
    case "list": {
      const items = block.items.map((item) => <li key={item}><Inline text={item} /></li>);
      return block.ordered ? <ol>{items}</ol> : <ul>{items}</ul>;
    }
    case "code": return <CodeBlock {...block} />;
    case "tabs":
      return <Tabs className="my-4" tabs={block.tabs.map((t) => ({ label: t.label, content: <CodeBlock {...t} bare /> }))} />;
    case "callout": return <Callout tone={block.tone}><Inline text={block.text} /></Callout>;
    case "cards": return <Cards items={block.items} />;
    case "steps": return <Steps items={block.items} />;
    case "gallery": return <Gallery group={block.group} />;
    case "table":
      return (
        <div className="my-6 overflow-x-auto rounded-lg border border-line">
          <table>
            <thead><tr>{block.head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {block.rows.map((row) => (
                <tr key={row.join("|")}>{row.map((cell, i) => <td key={i}><Inline text={cell} /></td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((block, i) => <BlockView key={i} block={block} />)}
    </>
  );
}
