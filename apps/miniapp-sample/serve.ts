/**
 * Serves the sample mini app (割り勘) for development and the browser tests:
 * built once as it starts, from its source and the SDK's in this repository,
 * and kept in memory. Not for production.
 *
 *   pnpm --filter @tokuly/miniapp-sample start        # http://127.0.0.1:5180
 *
 * Save `http://127.0.0.1:5180/` as a mini app's launch URL in developer mode
 * and open the draft; its command is `warikan` at the path `/`. The page accepts as
 * its host the Tokuly origins in `TOKULY_MINIAPP_HOSTS` (comma-separated;
 * the local dev servers by default).
 */
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { join } from "node:path";
import { build } from "vite";

export interface SampleServer {
  /** `http://127.0.0.1:<port>`. */
  origin: string;
  close(): Promise<void>;
}

/**
 * Starts the server. `pages` adds HTML pages by path (the browser tests'
 * hostile frame); `hostOrigins` are the Tokuly origins the page accepts.
 */
export async function serveSample({
  port = 0,
  hostOrigins,
  pages = {},
}: {
  port?: number;
  hostOrigins: string[];
  pages?: Record<string, string>;
}): Promise<SampleServer> {
  const files = new Map([...(await built(hostOrigins)), ...Object.entries(pages)]);
  const server: Server = createServer((request, response) => {
    const path = new URL(request.url ?? "/", "http://sample").pathname;
    const body = files.get(path);
    const type = path.endsWith(".js") ? "text/javascript" : "text/html";
    response.writeHead(body === undefined ? 404 : 200, {
      "content-type": `${type}; charset=utf-8`,
      "cache-control": "no-store",
      // The frame's origin is opaque, so even its own module scripts are CORS requests.
      "access-control-allow-origin": "*",
    });
    response.end(body ?? "not found");
  });
  await new Promise<void>((resolve) => server.listen(port, "127.0.0.1", resolve));
  const { port: bound } = server.address() as AddressInfo;
  return {
    origin: `http://127.0.0.1:${bound}`,
    close: () => new Promise((resolve) => server.close(() => resolve())),
  };
}

/** The sample's page and its script by path, built by Vite. */
async function built(hostOrigins: string[]): Promise<[string, string][]> {
  const result = await build({
    root: join(import.meta.dirname, "src"),
    configFile: false,
    logLevel: "warn",
    build: { write: false },
  });
  const outputs = [result].flat().flatMap((one) => ("output" in one ? one.output : []));
  const hosts = hostOrigins.join(",").replace(/[<>"&]/g, "");
  return outputs.map((file) => {
    const body = file.type === "chunk" ? file.code : file.source.toString();
    return file.fileName === "index.html"
      ? ["/", body.replace("%HOST_ORIGINS%", hosts)]
      : [`/${file.fileName}`, body];
  });
}

if (import.meta.main) {
  const hostOrigins = (
    process.env.TOKULY_MINIAPP_HOSTS ?? "http://localhost:3000,http://localhost:53000"
  ).split(",");
  const { origin } = await serveSample({ port: 5180, hostOrigins });
  console.log(`割り勘 is at ${origin}/ (hosts: ${hostOrigins.join(" ")})`);
}
