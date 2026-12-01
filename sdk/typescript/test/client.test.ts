import assert from "node:assert/strict";
import { createServer, type IncomingHttpHeaders, type IncomingMessage, type ServerResponse } from "node:http";
import test from "node:test";

import { TokulyApiError, TokulyClient } from "../src/index.ts";

interface RecordedRequest {
  method: string | undefined;
  url: string | undefined;
  headers: IncomingHttpHeaders;
  body: unknown;
}

interface MockResponse {
  status?: number;
  headers?: Record<string, string>;
  body?: unknown;
  rawBody?: string;
}

async function readBody(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const text = Buffer.concat(chunks).toString("utf8");
  if (text === "") return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

async function withMockServer(
  handler: (req: RecordedRequest, res: ServerResponse<IncomingMessage>) => void | Promise<void>,
  run: (baseUrl: string, requests: RecordedRequest[]) => Promise<void>,
): Promise<void> {
  const requests: RecordedRequest[] = [];
  const server = createServer(async (req, res) => {
    const body = await readBody(req);
    const record: RecordedRequest = {
      method: req.method,
      url: req.url,
      headers: req.headers,
      body,
    };
    requests.push(record);
    await handler(record, res);
  });

  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string") {
    server.close();
    throw new Error("Failed to get mock server address");
  }

  try {
    await run(`http://127.0.0.1:${address.port}`, requests);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve())),
    );
  }
}

function sendJson(res: ServerResponse<IncomingMessage>, response: MockResponse): void {
  const status = response.status ?? 200;
  const headers = {
    "content-type": "application/json",
    ...(response.headers ?? {}),
  };
  res.writeHead(status, headers);
  if (response.rawBody !== undefined) {
    res.end(response.rawBody);
    return;
  }
  res.end(response.body === undefined ? "" : JSON.stringify(response.body));
}

test("low-level call sends Connect unary JSON request", async () => {
  await withMockServer(
    (_req, res) => {
      sendJson(res, {
        body: { capabilities: { passkeysAvailable: true } },
      });
    },
    async (baseUrl, requests) => {
      const client = new TokulyClient({
        baseUrl,
        accessToken: "test-token",
        clientPlatform: "web",
      });

      const response = await client.call<{ capabilities: { passkeysAvailable: boolean } }>(
        "tokuly.identity.v1.AuthService",
        "GetAuthCapabilities",
        {},
      );

      assert.deepEqual(response, { capabilities: { passkeysAvailable: true } });
      assert.equal(requests.length, 1);
      const req = requests[0]!;
      assert.equal(req.method, "POST");
      assert.equal(req.url, "/tokuly.identity.v1.AuthService/GetAuthCapabilities");
      assert.equal(req.headers["content-type"], "application/json");
      assert.equal(req.headers["connect-protocol-version"], "1");
      assert.equal(req.headers["authorization"], "Bearer test-token");
      assert.equal(req.headers["x-tokuly-client"], "web");
      assert.deepEqual(req.body, {});
    },
  );
});

test("request alias and token provider work", async () => {
  await withMockServer(
    (_req, res) => {
      sendJson(res, { body: { ok: true, echo: "hello" } });
    },
    async (baseUrl, requests) => {
      let calls = 0;
      const client = new TokulyClient({
        baseUrl,
        accessToken: async () => {
          calls += 1;
          return `dynamic-${calls}`;
        },
      });

      const result = await client.request<{ ok: boolean; echo: string }>(
        "tokuly.example.v1.EchoService",
        "Echo",
        { message: "hello" },
      );

      assert.deepEqual(result, { ok: true, echo: "hello" });
      assert.equal(requests[0]!.headers["authorization"], "Bearer dynamic-1");
      assert.deepEqual(requests[0]!.body, { message: "hello" });
    },
  );
});

test("convenience method getAuthCapabilities uses correct service and method", async () => {
  await withMockServer(
    (_req, res) => {
      sendJson(res, { body: { capabilities: { passkeysAvailable: false } } });
    },
    async (baseUrl, requests) => {
      const client = new TokulyClient({ baseUrl });
      const response = await client.auth.getAuthCapabilities();

      assert.deepEqual(response, { capabilities: { passkeysAvailable: false } });
      assert.equal(requests[0]!.url, "/tokuly.identity.v1.AuthService/GetAuthCapabilities");
      assert.deepEqual(requests[0]!.body, {});
    },
  );
});

test("preserves Connect error responses and x-tokuly-error header", async () => {
  await withMockServer(
    (_req, res) => {
      sendJson(res, {
        status: 401,
        headers: { "x-tokuly-error": "AUTH_REQUIRED" },
        body: {
          code: "unauthenticated",
          message: "authentication required",
          details: [
            {
              type: "type.googleapis.com/google.rpc.ErrorInfo",
              value: "CgVBVVRIAQ==",
              debug: { reason: "AUTH_REQUIRED" },
            },
          ],
        },
      });
    },
    async (baseUrl) => {
      const client = new TokulyClient({ baseUrl });

      await assert.rejects(
        () => client.call("tokuly.identity.v1.AccountService", "GetMe", {}),
        (error: unknown) => {
          assert.ok(error instanceof TokulyApiError);
          assert.equal(error.status, 401);
          assert.equal(error.code, "unauthenticated");
          assert.equal(error.message, "authentication required");
          assert.equal(error.tokulyError, "AUTH_REQUIRED");
          assert.equal(error.details.length, 1);
          assert.equal(error.details[0]?.type, "type.googleapis.com/google.rpc.ErrorInfo");
          assert.equal(error.details[0]?.value, "CgVBVVRIAQ==");
          assert.deepEqual(error.details[0]?.debug, { reason: "AUTH_REQUIRED" });
          return true;
        },
      );
    },
  );
});

test("preserves HTTP error when body is not Connect JSON", async () => {
  await withMockServer(
    (_req, res) => {
      res.writeHead(503, {
        "content-type": "text/plain",
        "x-tokuly-error": "UPSTREAM_UNAVAILABLE",
      });
      res.end("service unavailable");
    },
    async (baseUrl) => {
      const client = new TokulyClient({ baseUrl });

      await assert.rejects(
        () => client.call("tokuly.identity.v1.AuthService", "GetAuthCapabilities", {}),
        (error: unknown) => {
          assert.ok(error instanceof TokulyApiError);
          assert.equal(error.status, 503);
          assert.equal(error.code, undefined);
          assert.equal(error.message, "service unavailable");
          assert.equal(error.tokulyError, "UPSTREAM_UNAVAILABLE");
          assert.equal(error.raw, "service unavailable");
          return true;
        },
      );
    },
  );
});

test("generated unary service wrapper covers the full RPC surface", async () => {
  await withMockServer(
    (_req, res) => {
      sendJson(res, { body: { available: true, normalized: "alice", reason: "" } });
    },
    async (baseUrl, requests) => {
      const client = new TokulyClient({ baseUrl });
      const response = await client.tokuly.identity.v1.AuthService.checkHandle({ handle: "Alice" });

      assert.equal(response.available, true);
      assert.equal(requests[0]!.url, "/tokuly.identity.v1.AuthService/CheckHandle");
      assert.deepEqual(requests[0]!.body, { handle: "Alice" });

      const countMethods = (value: unknown): number => {
        if (typeof value === "function") return 1;
        if (typeof value !== "object" || value === null) return 0;
        return Object.values(value).reduce<number>((count, item) => count + countMethods(item), 0);
      };
      assert.equal(countMethods(client.tokuly), 1154);
    },
  );
});

function connectFrame(value: unknown, end = false): Buffer {
  const payload = Buffer.from(JSON.stringify(value), "utf8");
  const header = Buffer.alloc(5);
  header[0] = end ? 2 : 0;
  header.writeUInt32BE(payload.length, 1);
  return Buffer.concat([header, payload]);
}

test("server streaming wrapper decodes Connect JSON frames", async () => {
  await withMockServer(
    (_req, res) => {
      res.writeHead(200, { "content-type": "application/connect+json" });
      res.end(Buffer.concat([
        connectFrame({ location: { latitude: 35.0 } }),
        connectFrame({ location: { latitude: 36.0 } }),
        connectFrame({}, true),
      ]));
    },
    async (baseUrl, requests) => {
      const client = new TokulyClient({ baseUrl, accessToken: "stream-token" });
      const frames: unknown[] = [];
      for await (const frame of client.tokuly.geo.v1.LocationService.watchFriendLocations({})) {
        frames.push(frame);
      }

      assert.deepEqual(frames, [
        { location: { latitude: 35.0 } },
        { location: { latitude: 36.0 } },
      ]);
      assert.equal(requests[0]!.url, "/tokuly.geo.v1.LocationService/WatchFriendLocations");
      assert.equal(requests[0]!.headers["content-type"], "application/connect+json");
      assert.equal(requests[0]!.headers.authorization, "Bearer stream-token");
      assert.ok(String(requests[0]!.body).includes("{}"));
    },
  );
});
