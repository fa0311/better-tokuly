import { createFileRoute } from "@tanstack/react-router";
import { getRequestIP } from "@tanstack/react-start/server";
import { publicCard } from "#/lib/page-card";

const SITE_NAME = "Tokuly";

/**
 * `/oembed?url=<a page of this server>`: the page's card as oEmbed JSON, for products that ask for it.
 * With `?path=<a path>` instead, for this server's own clients: the web's sign-in page (`SharedThing`)
 * and the share sheets, which copy the frame of what other sites may play. Only for a thing everyone may
 * see; anything else (not public, gone, another site's address) is 404, with nothing to tell them apart.
 * 503 when the API could not be asked: that says nothing of the thing, and must not read as "not public".
 */
export const Route = createFileRoute("/oembed")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const asked = new URL(request.url).searchParams;
        // The one other format oEmbed has: a server without it says so with this status.
        if ((asked.get("format") ?? "json") !== "json")
          return new Response("Not Implemented", { status: 501 });
        const { card, unanswered } = await publicCard(
          asked,
          request.url,
          process.env,
          SITE_NAME,
          // The API counts askers by address: without it they would all share this server's.
          getRequestIP({ xForwardedFor: true }),
        );
        if (unanswered)
          return new Response("Service Unavailable", {
            status: 503,
            headers: { "retry-after": "60", "access-control-allow-origin": "*" },
          });
        if (!card) return new Response("Not Found", { status: 404 });
        return Response.json(card, {
          headers: {
            "cache-control": "public, max-age=60",
            // Editors ask from the browser too; the answer is the same for everybody.
            "access-control-allow-origin": "*",
          },
        });
      },
    },
  },
});
