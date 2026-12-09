import { createFileRoute } from "@tanstack/react-router";
import { appStores } from "#/lib/app-links";

/** `/app-stores.json`: where the app is in the stores (`#/lib/app-links`), for the web's offer of it. */
export const Route = createFileRoute("/app-stores.json")({
  server: {
    handlers: {
      GET: () =>
        Response.json(appStores(process.env), {
          headers: { "cache-control": "public, max-age=3600" },
        }),
    },
  },
});
