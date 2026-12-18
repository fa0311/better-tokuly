import { createFileRoute } from "@tanstack/react-router";
import { EmbedScreen } from "#/features/video/embed-screen";

/**
 * `/embed/watch/<short id>`: a public video's player on its own, framed by
 * the product a link was pasted into (Discord, X; the tags that name it are
 * in `#/lib/page-card`). It lives outside the signed-in layout and renders
 * in the browser only, like the OBS overlay: what it may show is the API's
 * answer for the visitor, and a crawler gets nothing of the video from
 * this page itself.
 */
export const Route = createFileRoute("/embed/watch/$videoId")({
  ssr: false,
  head: () => ({
    meta: [{ title: "Tokuly" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: EmbedPage,
});

function EmbedPage() {
  const { videoId } = Route.useParams();
  return <EmbedScreen key={videoId} videoId={videoId} />;
}
