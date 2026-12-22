import { SketchbookApp } from "@/src/app/SketchbookApp";

/** Static-export entry for direct loads of the non-skippable DreamLoader screen. */
export default function LoadPage() {
  return <SketchbookApp initialVariant="sky" />;
}
