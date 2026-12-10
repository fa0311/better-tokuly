import { createFileRoute } from "@tanstack/react-router";
import { LEGAL_MAX_BYTES, legalDocuments } from "#/lib/legal";

/**
 * `/legal.json?lang=<language>`: the operator's terms, privacy policy and community rules
 * (`#/lib/legal`), for the pages that show them. Read from the configuration directory on each
 * request, so a changed file shows without a restart.
 */
export const Route = createFileRoute("/legal.json")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        // biome-ignore lint/plugin: on the server only, where a built-in module is always there; a static import would ask the browser's bundle for it.
        const { open } = await import("node:fs/promises");
        const read = async (path: string) => {
          try {
            const file = await open(path, "r");
            try {
              // One byte more than a document may have: a longer file is told apart, never loaded whole.
              const { bytesRead, buffer } = await file.read(
                Buffer.alloc(LEGAL_MAX_BYTES * 4 + 1),
                0,
                LEGAL_MAX_BYTES * 4 + 1,
                0,
              );
              return buffer.subarray(0, bytesRead).toString("utf8");
            } finally {
              await file.close();
            }
          } catch {
            return undefined;
          }
        };
        const language = new URL(request.url).searchParams.get("lang") ?? "";
        return Response.json(await legalDocuments(process.env, language, read), {
          headers: { "cache-control": "public, max-age=300" },
        });
      },
    },
  },
});
