import { create, toBinary, toJson } from "@bufbuild/protobuf";
import { calculatePKCECodeChallenge } from "oauth4webapi";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AccountService, GetMeResponseSchema } from "./api/identity.ts";
import { BridgeError, reasonOf } from "./errors.ts";
import type { Launch } from "./protocol.ts";
import { openSession } from "./session.ts";

const BASE = "https://tokuly.example/api";
const launch: Launch = {
  path: "/",
  language: "ja",
  inConversation: false,
  grantedScopes: [],
  clientId: "0193b7a2-1c2d-7e3f-8a9b-0c1d2e3f4a5b",
  api: { baseUrl: BASE, version: "14.0" },
};
const GET_ME = `${BASE}/tokuly.identity.v1.AccountService/GetMe`;

/** A Tokuly at the edge: its token endpoint, and an API that takes the tokens in `valid`. */
class Server {
  requests: Request[] = [];
  valid = new Set<string>();
  codes: { code: string; challenge: string; scopes: string[] }[] = [];
  expiresIn = 3600;
  /** What the token endpoint answers instead. */
  refusal: { status: number; error: string } | undefined;
  private issued = 0;

  /** The bridge's half: a code for the challenge. */
  authorizeCode = async (scopes: string[], challenge: string) => {
    const code = `code-${this.codes.length + 1}`;
    this.codes.push({ code, challenge, scopes });
    return code;
  };

  fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const request = new Request(input, init);
    this.requests.push(request.clone());
    if (request.url === `${BASE}/oauth/token`) return this.token(request);
    const token = request.headers.get("authorization")?.replace("Bearer ", "") ?? "";
    if (!this.valid.has(token))
      return Response.json(
        { code: "unauthenticated", message: "withdrawn" },
        { status: 401, headers: { "x-tokuly-error": "TOKEN_INVALID" } },
      );
    return Response.json(toJson(GetMeResponseSchema, create(GetMeResponseSchema, {})));
  };

  private async token(request: Request): Promise<Response> {
    if (this.refusal)
      return Response.json({ error: this.refusal.error }, { status: this.refusal.status });
    const form = new URLSearchParams(await request.text());
    const asked = this.codes.find(({ code }) => code === form.get("code"));
    const challenge = await calculatePKCECodeChallenge(form.get("code_verifier") ?? "");
    if (
      !asked ||
      asked.challenge !== challenge ||
      form.get("grant_type") !== "authorization_code" ||
      form.get("client_id") !== launch.clientId
    )
      return Response.json({ error: "invalid_grant" }, { status: 400 });
    this.issued += 1;
    const token = `token-${this.issued}`;
    this.valid.add(token);
    return Response.json({
      access_token: token,
      token_type: "Bearer",
      expires_in: this.expiresIn,
      scope: asked.scopes.join(" "),
    });
  }

  tokensUsed = () =>
    this.requests
      .filter(({ url }) => url !== `${BASE}/oauth/token`)
      .map((request) => request.headers.get("authorization"));
}

let server: Server;
beforeEach(() => {
  server = new Server();
  vi.stubGlobal("fetch", server.fetch);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
const open = (scopes = ["identity:read"]) => openSession(launch, scopes, server.authorizeCode);

describe("openSession", () => {
  it("redeems the code with its own verifier, then calls the API with the token and the version", async () => {
    const session = await open();
    await session.client(AccountService).getMe({});
    expect(server.codes[0]?.scopes).toEqual(["identity:read"]);
    const call = server.requests.at(-1);
    expect(call?.url).toBe(GET_ME);
    expect(call?.headers.get("authorization")).toBe("Bearer token-1");
    expect(call?.headers.get("tokuly-api-version")).toMatch(/^\d+\.\d+$/);
    // No cookie of Tokuly's goes along, to the API or to the token endpoint.
    for (const request of server.requests.slice(1)) expect(request.credentials).toBe("omit");
  });

  it("gets another token when the first is about to run out, once for calls at the same time", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const session = await open();
    vi.setSystemTime(Date.now() + 3600_000 - 20_000);
    const me = session.client(AccountService);
    await Promise.all([me.getMe({}), me.getMe({}), session.accessToken()]);
    expect(server.codes).toHaveLength(2);
    expect(server.tokensUsed()).toEqual(["Bearer token-2", "Bearer token-2"]);
  });

  it("asks again for a token that was withdrawn, and hands on the refusal when the person says no", async () => {
    const session = await open();
    server.valid.clear();
    await session.client(AccountService).getMe({});
    expect(server.tokensUsed()).toEqual(["Bearer token-1", "Bearer token-2"]);

    let answers = 0;
    const denied = await openSession(launch, ["identity:read"], async (scopes, challenge) => {
      answers += 1;
      if (answers > 1) throw new BridgeError("CONSENT_DENIED", "the person said no");
      return server.authorizeCode(scopes, challenge);
    });
    server.valid.clear();
    const refused = await denied
      .client(AccountService)
      .getMe({})
      .catch((error: unknown) => error);
    expect(reasonOf(refused)).toBe("CONSENT_DENIED");
  });

  it("says the API's reason", async () => {
    const session = await open();
    vi.stubGlobal("fetch", async () =>
      Response.json(
        { code: "permission_denied", message: "missing scope" },
        { status: 403, headers: { "x-tokuly-error": "INSUFFICIENT_SCOPE" } },
      ),
    );
    const refused = await session
      .client(AccountService)
      .getMe({})
      .catch((error: unknown) => error);
    expect(reasonOf(refused)).toBe("INSUFFICIENT_SCOPE");
    expect(reasonOf(new Error("offline"))).toBeUndefined();
  });

  it("says what an application with a secret has to do instead", async () => {
    server.refusal = { status: 401, error: "invalid_client" };
    const refused = await open().catch((error: unknown) => error);
    expect(reasonOf(refused)).toBe("TOKEN_REFUSED");
    expect((refused as Error).message).toContain("authorizeCode");
    server.refusal = { status: 400, error: "invalid_grant" };
    await expect(open()).rejects.toMatchObject({
      code: "TOKEN_REFUSED",
      message: "invalid_grant",
    });
  });

  it("sends the token nowhere but to the API", async () => {
    const session = await open();
    await session.fetch("/tokuly.identity.v1.AccountService/GetMe", {
      method: "POST",
      headers: { "content-type": "application/proto" },
      body: toBinary(GetMeResponseSchema, create(GetMeResponseSchema, {})),
    });
    expect(server.requests.at(-1)?.url).toBe(GET_ME);
    expect(server.requests.at(-1)?.headers.get("content-type")).toBe("application/proto");
    const sent = server.requests.length;
    for (const path of [
      "https://evil.example/",
      "@evil.example/",
      ".evil.example/",
      "/../admin",
      "",
    ])
      await expect(session.fetch(path), path).rejects.toThrow(TypeError);
    expect(server.requests).toHaveLength(sent);
  });
});
