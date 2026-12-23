import { createFileRoute } from "@tanstack/react-router";
import { publicCard } from "#/lib/page-card";

const SITE_NAME = "Tokuly";

/**
 * `/oembed?url=<a page of this server>`: the page's card as oEmbed JSON, for
 * products that ask for it (and `?path=<a path>` for the web's own sign-in page, `SharedThing`). Only for a thing everyone may see; anything else
 * (not public, gone, another site's address) is 404, with nothing to tell
 * them apart.
 */
export const Route = createFileRoute("/oembed")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const asked = new URL(request.url).searchParams;
        const card = await publicCard(asked, request.url, process.env, SITE_NAME);
        if (!card) return new Response("Not Found", { status: 404 });
        return Response.json(card, { headers: { "cache-control": "public, max-age=60" } });
      },
    },
  },
});
