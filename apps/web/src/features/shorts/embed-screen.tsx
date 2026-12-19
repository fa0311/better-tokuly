import { EmbedFrame } from "#/features/video";
import { useShort } from "./api";

/** `/embed/shorts/<id>`: a short's player on its own, framed by the product its link was pasted into. */
export function ShortEmbedScreen({ shortId }: { shortId: string }) {
  const query = useShort(shortId);
  const short = query.data;
  return (
    <EmbedFrame
      playing={short?.playback && { source: short.playback, title: short.caption }}
      pending={query.isPending}
      page={`/shorts/${shortId}`}
    />
  );
}
