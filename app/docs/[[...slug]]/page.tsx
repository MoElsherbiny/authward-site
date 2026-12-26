import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Blocks } from "@/components/docs/Blocks";
import { DocFooter } from "@/components/docs/DocFooter";
import { DocHeader } from "@/components/docs/DocHeader";
import { Pager } from "@/components/docs/Pager";
import { Toc } from "@/components/docs/Toc";
import { toMarkdown } from "@/lib/docs/markdown";
import { allDocs, docHref, getDoc, getNeighbors, sectionOf } from "@/lib/docs/registry";
import { editUrlFor, issueUrlFor } from "@/lib/docs/source-map";
import { getToc } from "@/lib/docs/toc";
import { site } from "@/lib/site";

type Props = { params: Promise<{ slug?: string[] }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return allDocs.map((page) => ({ slug: page.slug ? page.slug.split("/") : [] }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = getDoc(slug?.join("/") ?? "");
  if (!page) return {};
  const href = docHref(page);
  const fullTitle = `${page.title} | ${site.name}`;
  return {
    title: page.title,
    description: page.description,
    alternates: {
      canonical: href,
    },
    openGraph: {
      title: fullTitle,
      description: page.description,
      url: href,
      siteName: site.name,
      type: "article",
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: page.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: page.description,
      images: ["/og-image.png"],
    },
  };
}

export default async function DocPageView({ params }: Props) {
  const { slug } = await params;
  const page = getDoc(slug?.join("/") ?? "");
  if (!page) notFound();

  const { prev, next } = getNeighbors(page.slug);
  const toc = getToc(page);
  const href = docHref(page);

  return (
    <div className="pb-20 pt-10 lg:pt-14">
      <DocHeader
        section={sectionOf(page.slug)?.title}
        title={page.title}
        description={page.description}
        markdown={toMarkdown(page)}
        lead={page.slug === ""}
      />
      <div className="flex gap-12">
        <article className="prose-doc min-w-0 max-w-[46rem] flex-1">
          <Blocks blocks={page.blocks} />
          <DocFooter editUrl={editUrlFor(page.slug)} issueUrl={issueUrlFor(href)} />
          <Pager prev={prev} next={next} />
        </article>
        <aside className="sticky top-16 hidden max-h-[calc(100svh-4rem)] w-52 shrink-0 self-start overflow-y-auto py-8 xl:block">
          <Toc items={toc} />
        </aside>
      </div>
    </div>
  );
}
