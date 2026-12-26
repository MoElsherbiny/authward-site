import { CodeBlock } from "@/components/ui/CodeBlock";
import { galleryCode, galleryScreens, type GalleryGroup } from "@/lib/gallery";
import { GalleryItem } from "./GalleryItem";

/** Every React screen in one group, each with a preview and code to copy. */
export function Gallery({ group }: { group: GalleryGroup }) {
  return (
    <>
      {galleryScreens(group).map((screen) => (
        <GalleryItem
          key={screen.id}
          id={screen.id}
          title={screen.title}
          html={screen.html}
          code={<CodeBlock code={galleryCode(screen)} lang="tsx" bare />}
        />
      ))}
    </>
  );
}
