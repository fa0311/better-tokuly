import { createFileRoute } from "@tanstack/react-router";
import { currentAppStores } from "#/lib/app-links";

/** `/app-stores.json`: where the app is to be had and which versions are current (`#/lib/app-links`), for the web's offer of it and the app's update. */
export const Route = createFileRoute("/app-stores.json")({
  server: {
    handlers: {
      GET: async () =>
        Response.json(await currentAppStores(process.env), {
          headers: { "cache-control": "public, max-age=3600" },
        }),
    },
  },
});
