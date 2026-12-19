import { createFileRoute } from "@tanstack/react-router";
import { ShortEmbedScreen } from "#/features/shorts/embed-screen";

/**
 * `/embed/shorts/<short id>`: a public short's player on its own, framed by
 * the product a link was pasted into (Discord, X; the tags that name it are
 * in `#/lib/page-card`). It lives outside the signed-in layout and renders
 * in the browser only, like the OBS overlay: what it may show is the API's
 * answer for the visitor, and a crawler gets nothing of the video from
 * this page itself.
 */
export const Route = createFileRoute("/embed/shorts/$shortId")({
  ssr: false,
  head: () => ({
    meta: [{ title: "Tokuly" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: EmbedPage,
});

function EmbedPage() {
  const { shortId } = Route.useParams();
  return <ShortEmbedScreen key={shortId} shortId={shortId} />;
}
