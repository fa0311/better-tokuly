import assert from "node:assert/strict";
import test from "node:test";
import { ConnectError } from "@connectrpc/connect";
import { TokulyClient, identity, search } from "../src/index.ts";

type CapturedRequest = {
  url: string;
  method: string;
  headers: Headers;
  body: string;
};

function mockFetch(
  handler: (request: CapturedRequest) => Response | Promise<Response>,
): { fetchImpl: typeof fetch; requests: CapturedRequest[] } {
  const requests: CapturedRequest[] = [];
  const fetchImpl = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = input instanceof Request ? input : new Request(input, init);
    const body = typeof init?.body === "string" ? init.body : await request.text();
    const captured: CapturedRequest = {
      url: request.url,
      method: request.method,
      headers: request.headers,
      body,
    };
    requests.push(captured);
    return handler(captured);
  }) as typeof fetch;
  return { fetchImpl, requests };
}

function jsonResponse(value: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(value), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}

test("typed auth client sends a Connect JSON request and decodes a protobuf response", async () => {
  const { fetchImpl, requests } = mockFetch(() =>
    jsonResponse({ available: true, normalized: "alice", reason: "" }),
  );
  const client = new TokulyClient({
    baseUrl: "https://api.example.test/",
    accessToken: "token-123",
    clientPlatform: "typescript-test",
    fetch: fetchImpl,
  });

  const response = await client.auth.checkHandle({ handle: "Alice" });

  assert.equal(response.available, true);
  assert.equal(response.normalized, "alice");
  const request = requests[0]!;
  assert.equal(request.method, "POST");
  assert.equal(
    new URL(request.url).pathname,
    "/tokuly.identity.v1.AuthService/CheckHandle",
  );
  assert.equal(request.headers.get("connect-protocol-version"), "1");
  assert.equal(request.headers.get("authorization"), "Bearer token-123");
  assert.equal(request.headers.get("x-tokuly-client"), "typescript-test");
  assert.deepEqual(JSON.parse(request.body), { handle: "Alice" });
});

test("service() returns typed clients for every generated service descriptor", async () => {
  const { fetchImpl, requests } = mockFetch(() => jsonResponse({ capabilities: { passkeysAvailable: true } }));
  const client = new TokulyClient({ baseUrl: "https://api.example.test", fetch: fetchImpl });

  const auth = client.service(identity.AuthService);
  const result = await auth.getAuthCapabilities({});

  assert.equal(result.capabilities?.passkeysAvailable, true);
  assert.equal(typeof client.service(search.SearchService).search, "function");
  assert.equal(
    new URL(requests[0]!.url).pathname,
    "/tokuly.identity.v1.AuthService/GetAuthCapabilities",
  );
});

test("Connect errors keep code and message", async () => {
  const { fetchImpl } = mockFetch(() =>
    jsonResponse({ code: "already_exists", message: "handle taken" }, 409, {
      "x-tokuly-error": "HANDLE_TAKEN",
    }),
  );
  const client = new TokulyClient({ baseUrl: "https://api.example.test", fetch: fetchImpl });

  await assert.rejects(
    client.auth.checkHandle({ handle: "alice" }),
    (error: unknown) => {
      assert.ok(error instanceof ConnectError);
      assert.equal(error.code, 6); // already_exists in Connect's numeric code mapping
      assert.match(error.message, /handle taken/);
      return true;
    },
  );
});
