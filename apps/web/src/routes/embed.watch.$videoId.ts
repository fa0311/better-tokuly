import { createFileRoute } from "@tanstack/react-router";
import { respondWithEmbed } from "#/embed/respond";

/** `/embed/watch/<id>`: the player other sites frame (`src/embed`). */
export const Route = createFileRoute("/embed/watch/$videoId")({
  server: {
    handlers: {
      GET: ({ params, request }) => respondWithEmbed("video", params.videoId, request),
    },
  },
});
