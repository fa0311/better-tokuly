import { createFileRoute } from "@tanstack/react-router";
import { respondWithEmbed } from "#/embed/respond";

/** `/embed/live/<id>`: the player other sites frame (`src/embed`). */
export const Route = createFileRoute("/embed/live/$streamId")({
  server: {
    handlers: {
      GET: ({ params, request }) => respondWithEmbed("live", params.streamId, request),
    },
  },
});
