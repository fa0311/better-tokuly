import { createFileRoute } from "@tanstack/react-router";
import { respondWithEmbed } from "#/embed/respond";

/** `/embed/shorts/<id>`: the player other sites frame (`src/embed`). */
export const Route = createFileRoute("/embed/shorts/$shortId")({
  server: {
    handlers: {
      GET: ({ params, request }) => respondWithEmbed("short", params.shortId, request),
    },
  },
});
