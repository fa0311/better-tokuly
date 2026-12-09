import { createFileRoute } from "@tanstack/react-router";
import {
  loadPageThing,
  namesAThing,
  oembedOf,
  pageCard,
  publicOrigin,
  serverApiUrl,
} from "#/lib/page-card";

const SITE_NAME = "Tokuly";

/**
 * `/oembed?url=<a page of this server>`: the page's card as oEmbed JSON, for
 * products that ask for it. Only for a thing everyone may see; anything else
 * (not public, gone, another site's address) is 404, with nothing to tell
 * them apart.
 */
export const Route = createFileRoute("/oembed")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = publicOrigin(process.env, request.url);
        let page: URL | undefined;
        try {
          page = new URL(new URL(request.url).searchParams.get("url") ?? "");
        } catch {
          page = undefined;
        }
        const thing =
          page && page.origin === origin && namesAThing(page.pathname)
            ? await loadPageThing(serverApiUrl(process.env), new URL(page.pathname, origin).href)
            : undefined;
        if (!page || !thing) return new Response("Not Found", { status: 404 });
        const card = pageCard(
          page.pathname,
          { origin, title: SITE_NAME, description: "", name: SITE_NAME },
          { ...thing, kindLabel: SITE_NAME },
        );
        return Response.json(oembedOf(card, SITE_NAME, thing.handle), {
          headers: { "cache-control": "public, max-age=60" },
        });
      },
    },
  },
});
