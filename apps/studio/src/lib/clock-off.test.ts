import { create, type DescMessage, type MessageInitShape, toBinary } from "@bufbuild/protobuf";
import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { identity } from "@tokuly/api";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

// The studio's own API (`api.ts`) with its token store, and a server at the edge.

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

beforeEach(() => {
  vi.resetModules();
  const storage = new Map([["tokuly.studio.server", "https://tokuly.test"]]);
  vi.stubGlobal("window", {
    localStorage: { getItem: (key: string) => storage.get(key) ?? null },
  });
});
afterEach(() => void vi.unstubAllGlobals());

const said = <Desc extends DescMessage>(schema: Desc, init: MessageInitShape<Desc>) =>
  new Response(toBinary(schema, create(schema, init)) as BodyInit, {
    headers: { "content-type": "application/proto" },
  });

it.each([
  ["right", 0],
  ["a day ahead", DAY],
  ["a day behind", -DAY],
])("goes on with its token from call to call, the computer's clock %s", async (_, ahead) => {
  const asked: string[] = [];
  vi.stubGlobal("fetch", async (input: RequestInfo | URL) => {
    const call = String(input).split("/").pop() ?? "";
    asked.push(call);
    const now = Date.now() - ahead;
    const me = { user: { id: "alice" }, serverTime: timestampFromMs(now) };
    if (call !== "RefreshToken") return said(identity.GetMeResponseSchema, { me });
    return said(identity.AuthResponseSchema, {
      accessToken: "at",
      refreshToken: "rt-2",
      accessTokenExpiresAt: timestampFromMs(now + 15 * MINUTE),
      sessionId: "s1",
      me,
    });
  });
  const { accountClient, api } = await import("./api");
  const { refreshTokenStore } = await import("./desktop");
  await refreshTokenStore.set("rt");
  await api.session.restore();
  for (const _call of [1, 2, 3]) await accountClient().getMe({});
  expect(asked).toEqual(["RefreshToken", "GetMe", "GetMe", "GetMe"]);
});
