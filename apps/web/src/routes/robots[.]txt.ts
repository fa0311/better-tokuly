import { createFileRoute } from "@tanstack/react-router";
import { robotsTxt } from "#/lib/page-card";

/** `/robots.txt`: which pages crawlers may read (`robotsTxt`). */
export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: () =>
        new Response(robotsTxt(process.env), {
          headers: {
            "content-type": "text/plain; charset=utf-8",
            "cache-control": "public, max-age=3600",
          },
        }),
    },
  },
});
