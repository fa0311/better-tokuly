import { afterEach, describe, expect, it, vi } from "vitest";
import { BridgeError, browserEnvironment, connect, type Environment } from "./index.ts";
import { answer, type Request, readRequest, refuse } from "./protocol.ts";

/** A host that answers every request with `reply`. */
function host(reply: (request: Request) => unknown): Environment & { sent: Request[] } {
  let receive: (data: unknown) => void = () => undefined;
  const sent: Request[] = [];
  return {
    sent,
    send: (request) => {
      sent.push(request);
      const read = readRequest(request);
      expect(read && "call" in read).toBe(true);
      queueMicrotask(() => receive(reply(request)));
    },
    listen: (next) => {
      receive = next;
    },
  };
}

const launch = {
  path: "/",
  language: "ja",
  inConversation: true,
  grantedScopes: [],
  clientId: "app",
  api: { baseUrl: "https://tokuly.example/api", version: "14.0" },
};

describe("connect", () => {
  it("says hello, then makes calls and reads their answers", async () => {
    const environment = host((request) => {
      if (request.method === "tokuly/hello") return answer(request.id, launch);
      if (request.method === "tokuly/getProfile")
        return answer(request.id, { id: "a1", name: "ゆい", avatarUrl: "" });
      return refuse(request.id, "CANCELLED", "closed");
    });
    const tokuly = await connect({ hostOrigins: [] }, environment);
    expect(tokuly.launch).toEqual(launch);
    expect((await tokuly.getProfile()).name).toBe("ゆい");
    const refused = await tokuly.pickFriends({ max: 3 }).catch((error: unknown) => error);
    expect(refused).toBeInstanceOf(BridgeError);
    expect((refused as BridgeError).code).toBe("CANCELLED");
    expect(environment.sent.map((request) => request.method)).toEqual([
      "tokuly/hello",
      "tokuly/getProfile",
      "tokuly/pickFriends",
    ]);
    // What goes out is JSON-RPC 2.0, and hello says which version of the protocol it speaks.
    expect(environment.sent[0]).toEqual({
      jsonrpc: "2.0",
      id: environment.sent[0]?.id,
      method: "tokuly/hello",
      params: { protocol: 2 },
    });
    expect(environment.sent[2]?.params).toEqual({ max: 3 });
  });

  it("asks for a code with the server's own challenge, and hands the code back", async () => {
    const environment = host((request) =>
      request.method === "tokuly/hello"
        ? answer(request.id, launch)
        : answer(request.id, { code: "one-time" }),
    );
    const tokuly = await connect({ hostOrigins: [] }, environment);
    // RFC 7636 appendix B.
    const codeChallenge = "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM";
    expect(await tokuly.authorizeCode(["account"], codeChallenge)).toBe("one-time");
    expect(environment.sent[1]).toMatchObject({
      method: "tokuly/authorize",
      params: { scopes: ["account"], codeChallenge },
    });
  });

  it("asks for a payment under a key of its own, or under the caller's", async () => {
    const environment = host((request) =>
      request.method === "tokuly/hello"
        ? answer(request.id, launch)
        : answer(request.id, { id: "payment", state: "paid" }),
    );
    const tokuly = await connect({ hostOrigins: [] }, environment);
    const juice = { amount: 50, title: "ジュース" };
    expect(await tokuly.pay(juice)).toEqual({ id: "payment", state: "paid" });
    await tokuly.pay(juice);
    await tokuly.pay({ ...juice, reference: "order-7", idempotencyKey: "order-7-first" });
    const [first, second, third] = environment.sent
      .slice(1)
      .map((request) => request.params as { idempotencyKey: string });
    expect(first).toMatchObject({ amount: 50, title: "ジュース" });
    expect(first?.idempotencyKey).toMatch(/^[0-9a-f-]{36}$/);
    expect(second?.idempotencyKey).not.toBe(first?.idempotencyKey);
    expect(third).toMatchObject({ reference: "order-7", idempotencyKey: "order-7-first" });
  });

  it("gives the position the person handed over, and names their no", async () => {
    const here = { latitude: 35.66, longitude: 139.7, accuracy: 12, timestamp: 1_767_000_000_000 };
    let says: "yes" | "no" = "yes";
    const environment = host((request) => {
      if (request.method === "tokuly/hello") return answer(request.id, launch);
      return says === "yes"
        ? answer(request.id, here)
        : refuse(request.id, "CONSENT_DENIED", "the person said no");
    });
    const tokuly = await connect({ hostOrigins: [] }, environment);
    expect(await tokuly.getCurrentPosition()).toEqual(here);
    expect(environment.sent[1]).toMatchObject({ method: "tokuly/getCurrentPosition", params: {} });
    says = "no";
    await expect(tokuly.getCurrentPosition()).rejects.toMatchObject({ code: "CONSENT_DENIED" });
  });

  it("ignores answers it did not ask for", async () => {
    const environment = host((request) =>
      request.method === "tokuly/hello"
        ? answer(request.id, launch)
        : answer("someone-else", { id: "x" }),
    );
    const tokuly = await connect({ hostOrigins: [], timeoutMs: 20 }, environment);
    const card = tokuly.shareCard({ title: "割り勘" });
    let settled = false;
    void card.finally(() => {
      settled = true;
    });
    await new Promise((resolve) => setTimeout(resolve, 50));
    // Waiting for the person is never timed out.
    expect(settled).toBe(false);
  });

  it("gives up on a host that never answers hello", async () => {
    const silent: Environment = { send: () => undefined, listen: () => undefined };
    await expect(connect({ hostOrigins: [], timeoutMs: 10 }, silent)).rejects.toMatchObject({
      code: "TIMEOUT",
    });
  });
});

describe("browserEnvironment", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("knows its host by the origin a browser names, however the developer wrote it", () => {
    const ASCII = "https://xn--y8j6b9ett.xn--w8j2f.com";
    const parent = { postMessage: vi.fn() };
    let deliver: (event: unknown) => void = () => undefined;
    vi.stubGlobal("window", {
      parent,
      addEventListener: (_: string, listener: typeof deliver) => {
        deliver = listener;
      },
    });
    const environment = browserEnvironment(["https://とくりー.ゆき.com/"]);
    const heard: unknown[] = [];
    environment.listen((data) => heard.push(data));
    environment.send({ jsonrpc: "2.0", id: "1", method: "tokuly/hello" });
    expect(parent.postMessage).toHaveBeenCalledWith(expect.anything(), ASCII);
    deliver({ source: parent, origin: "https://xn--w8j2f.com", data: "another site" });
    deliver({ source: {}, origin: ASCII, data: "another window" });
    deliver({ source: parent, origin: ASCII, data: "the host" });
    expect(heard).toEqual(["the host"]);
    expect(() => browserEnvironment(["tokuly.app"])).toThrow("https://tokuly.app");
  });
});
