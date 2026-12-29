// Stands between the app and the server for the flows about what a server at hand does not do: a check
// that takes its time (the screening is off where flows run, it needs its models), and being out of reach.
//   node apps/mobile/maestro/checked.mjs <the server, e.g. http://localhost:53000> [port]     (default 58096)
// The app's server port leads here (`adb reverse tcp:<port of the app's server> tcp:58096`) and the
// flow is run with `--env CHECKED=http://localhost:58096`. Everything goes through as it is, until
//   POST /checked {"check": "waiting" | "withheld" | "none"}
// From then on an upload that is ready is said to be PROCESSING with that check, as the server says
// it, and `none` lets go of all of them. A video's new file may have taken the old one's place on the
// server by then, which with a check would still be to come: so the video stays as it was before,
// with the new file on its way.
//   POST /away {"away": true | false}
// breaks every connection off while it is true, as where there is no network.
//   POST /prompt {"userId": "…"}
// lets the day's prompt for a moment reach an account, as the browser tests do
// (`apps/web/e2e/moment-prompt.ts`, with their `TOKULY_E2E_DATABASE_URL`).
import { once } from "node:events";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { registerHooks } from "node:module";
import { connect } from "node:net";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";
import { transformSync } from "rolldown/utils";

// The generated API and the browser tests' helpers are TypeScript sources: `./x.js` and `./x` are
// `x.ts`, and enums are more than Node itself takes out of one.
registerHooks({
  resolve(specifier, context, next) {
    try {
      return next(specifier, context);
    } catch (error) {
      if (!specifier.startsWith(".")) throw error;
      return next(`${specifier.replace(/\.js$/, "")}.ts`, context);
    }
  },
  load(url, context, next) {
    if (!url.endsWith(".ts")) return next(url, context);
    const path = fileURLToPath(url);
    const { code, errors } = transformSync(path, readFileSync(path, "utf8"));
    if (errors.length > 0) throw errors[0];
    return { format: "module", source: code, shortCircuit: true };
  },
});
const { create, fromBinary, toBinary } = await import("@bufbuild/protobuf");
const { media, video } = await import("@tokuly/api");
const { promptReached } = await import("../../web/e2e/moment-prompt.ts");

const server = process.argv[2];
if (!server) {
  console.error("usage: checked.mjs <the server's address> [port]");
  process.exit(2);
}
const port = Number(process.argv[3] ?? 58096);

const { PROCESSING, READY, PLAYABLE } = media.AssetStatus;
const CHECKS = {
  waiting: media.AssetCheck.WAITING,
  withheld: media.AssetCheck.WITHHELD,
  none: undefined,
};
/** The check that ready uploads are said to be in; undefined: none. */
let check;
/** Whether the server is out of reach. */
let away = false;
/** The realtime connections there are. */
const live = new Set();
/** Resolves with the next change of `check`. */
let changed = Promise.withResolvers();
/** The videos that were given a new file meanwhile, as they are told until its check is over. */
const replacing = new Map();

const isReady = (asset) => asset?.status === READY || asset?.status === PLAYABLE;
const asTold = (asset) =>
  check !== undefined && isReady(asset)
    ? create(media.AssetSchema, { ...asset, status: PROCESSING, progress: 99, check })
    : asset;

async function bodyOf(request) {
  const parts = [];
  for await (const part of request) parts.push(part);
  return Buffer.concat(parts);
}

/** The same request to the server. */
function passOn(request, body, signal) {
  const headers = new Headers();
  for (const [name, value] of Object.entries(request.headers)) {
    // Its answer is read here, so it is asked for uncompressed; `fetch` sets the others itself.
    if (!["host", "connection", "content-length", "accept-encoding"].includes(name))
      headers.set(name, String(value));
  }
  headers.set("accept-encoding", "identity");
  return fetch(new URL(request.url, server), {
    method: request.method,
    headers,
    body: ["GET", "HEAD"].includes(request.method) ? undefined : body,
    redirect: "manual",
    signal,
  });
}

function head(response, answer) {
  const headers = Object.fromEntries(answer.headers);
  delete headers["content-length"];
  delete headers["content-encoding"];
  delete headers["transfer-encoding"];
  const cookies = answer.headers.getSetCookie();
  if (cookies.length > 0) headers["set-cookie"] = cookies;
  response.writeHead(answer.status, headers);
}

/** The messages of a Connect stream: each has a byte of flags and its length before it. */
async function* envelopes(stream) {
  let held = Buffer.alloc(0);
  for await (const part of stream) {
    held = Buffer.concat([held, part]);
    while (held.length >= 5 && held.length >= 5 + held.readUInt32BE(1)) {
      const end = 5 + held.readUInt32BE(1);
      yield { flags: held[0], data: held.subarray(5, end) };
      held = held.subarray(end);
    }
  }
}
function envelope({ flags, data }) {
  const start = Buffer.alloc(5);
  start.writeUInt8(flags, 0);
  start.writeUInt32BE(data.length, 1);
  return Buffer.concat([start, data]);
}

/** Watching an upload: the server's words, with the check between "ready" and its end. */
async function watch(answer, response, signal) {
  const closed = once(signal, "abort");
  for await (const message of envelopes(answer.body)) {
    const last = (message.flags & 2) !== 0;
    const asset = last ? undefined : fromBinary(media.WatchAssetResponseSchema, message.data).asset;
    while (check !== undefined && isReady(asset) && !signal.aborted) {
      const told = create(media.WatchAssetResponseSchema, { asset: asTold(asset) });
      const data = Buffer.from(toBinary(media.WatchAssetResponseSchema, told));
      response.write(envelope({ flags: 0, data }));
      await Promise.race([changed.promise, closed]);
    }
    if (signal.aborted) return;
    response.write(envelope(message));
  }
  response.end();
}

/** An answer whose message `change` reads and may replace. */
async function answered(answer, response, change) {
  const data = Buffer.from(await answer.arrayBuffer());
  head(response, answer);
  response.end(answer.ok ? change(data) : data);
}

/** The video as the server holds it, asked for as who sent `request`. */
async function videoOf(videoId, request, signal) {
  const url = request.url.replace("ReplaceVideoFile", "GetVideo");
  const body = toBinary(
    video.GetVideoRequestSchema,
    create(video.GetVideoRequestSchema, { videoId }),
  );
  const answer = await passOn({ method: "POST", headers: request.headers, url }, body, signal);
  if (!answer.ok) throw new Error(`the video was not told: ${answer.status}`);
  return fromBinary(video.GetVideoResponseSchema, Buffer.from(await answer.arrayBuffer())).video;
}

async function control(path, body, response) {
  const wish = JSON.parse(body.toString() || "{}");
  if (path === "/prompt") promptReached([{ userId: wish.userId }]);
  else if (path === "/away") {
    away = wish.away === true;
    if (away) for (const socket of live) socket.destroy();
  } else {
    if (!(wish.check in CHECKS)) throw new Error(`no such check: ${wish.check}`);
    check = CHECKS[wish.check];
    if (check === undefined) replacing.clear();
    changed.resolve();
    changed = Promise.withResolvers();
  }
  response.writeHead(200, { "content-type": "application/json" });
  response.end("{}");
}

async function handle(request, response, signal) {
  const path = new URL(request.url, server).pathname;
  const body = await bodyOf(request);
  if (request.method === "POST" && ["/checked", "/prompt", "/away"].includes(path))
    return control(path, body, response);
  if (away) return request.socket.destroy();

  const method = path.split("/").slice(-2).join("/");
  const proto = request.headers["content-type"] === "application/proto";
  if (proto && method === "tokuly.video.v1.VideoService/GetVideo") {
    const kept = replacing.get(fromBinary(video.GetVideoRequestSchema, body).videoId);
    if (kept) {
      response.writeHead(200, { "content-type": "application/proto" });
      response.end(toBinary(video.GetVideoResponseSchema, kept));
      return;
    }
  }
  if (proto && method === "tokuly.video.v1.VideoService/ReplaceVideoFile" && check !== undefined) {
    const { videoId, assetId } = fromBinary(video.ReplaceVideoFileRequestSchema, body);
    const before = await videoOf(videoId, request, signal);
    const answer = await passOn(request, body, signal);
    return answered(answer, response, () => {
      before.studio.replacement = create(video.VideoReplacementSchema, {
        assetId,
        processing: video.ProcessingState.PROCESSING,
      });
      // It is asked for by either of its ids.
      for (const id of [before.summary.id, before.summary.shortId])
        replacing.set(id, create(video.GetVideoResponseSchema, { video: before }));
      return toBinary(
        video.ReplaceVideoFileResponseSchema,
        create(video.ReplaceVideoFileResponseSchema, { video: before }),
      );
    });
  }
  const answer = await passOn(request, body, signal);
  if (proto && method === "tokuly.media.v1.MediaService/GetAsset")
    return answered(answer, response, (data) => {
      const { asset } = fromBinary(media.GetAssetResponseSchema, data);
      return toBinary(
        media.GetAssetResponseSchema,
        create(media.GetAssetResponseSchema, { asset: asTold(asset) }),
      );
    });
  head(response, answer);
  if (method === "tokuly.media.v1.MediaService/WatchAsset" && answer.ok)
    return watch(answer, response, signal);
  if (answer.body) await pipeline(Readable.fromWeb(answer.body), response);
  else response.end();
}

const standIn = createServer((request, response) => {
  const gone = new AbortController();
  response.on("close", () => gone.abort());
  handle(request, response, gone.signal).catch((error) => {
    if (gone.signal.aborted) return;
    console.error(`${request.method} ${request.url}: ${error}`);
    if (!response.headersSent) response.writeHead(502, { "content-type": "text/plain" });
    response.end(String(error));
  });
});
// The realtime connection, where the server has it at the same address: both ways as it is.
standIn.on("upgrade", (request, socket, head) => {
  if (away) return socket.destroy();
  live.add(socket);
  socket.on("close", () => live.delete(socket));
  const { hostname, port: at } = new URL(server);
  const there = connect(Number(at || 80), hostname);
  for (const [one, other] of [
    [socket, there],
    [there, socket],
  ]) {
    one.on("error", () => other.destroy());
    one.on("close", () => other.destroy());
  }
  const lines = [`${request.method} ${request.url} HTTP/1.1`];
  for (let i = 0; i < request.rawHeaders.length; i += 2)
    lines.push(`${request.rawHeaders[i]}: ${request.rawHeaders[i + 1]}`);
  there.write(`${lines.join("\r\n")}\r\n\r\n`);
  there.write(head);
  socket.pipe(there).pipe(socket);
});
standIn.listen(port, "127.0.0.1", () =>
  console.log(`checks on http://127.0.0.1:${port}, for ${server}`),
);
