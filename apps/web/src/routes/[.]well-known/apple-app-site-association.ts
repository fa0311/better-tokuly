import { createFileRoute } from "@tanstack/react-router";
import { appleAppSiteAssociation } from "#/lib/app-links";

/** `/.well-known/apple-app-site-association` for iOS Universal Links (`#/lib/app-links`): JSON, without an extension. */
export const Route = createFileRoute("/.well-known/apple-app-site-association")({
  server: {
    handlers: {
      GET: () => {
        const association = appleAppSiteAssociation(process.env);
        return association
          ? Response.json(association, { headers: { "cache-control": "public, max-age=3600" } })
          : new Response("Not found", { status: 404 });
      },
    },
  },
});
