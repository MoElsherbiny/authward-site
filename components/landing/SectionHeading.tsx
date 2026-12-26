import { Reveal } from "@/components/motion/Reveal";

type Props = { eyebrow: string; title: string; body?: string; center?: boolean; as?: "h1" | "h2" };

/** Eyebrow, title and lead used at the top of every section, on one spacing scale. */
export function SectionHeading({ eyebrow, title, body, center = false, as: Tag = "h2" }: Props) {
  return (
    <Reveal className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className="text-xs uppercase tracking-[0.2em] text-subtle">{eyebrow}</p>
      <Tag className="mt-4 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">{title}</Tag>
      {body ? <p className="mt-4 max-w-[65ch] text-balance leading-7 text-muted">{body}</p> : null}
    </Reveal>
  );
}
