import { QueryClient } from "@tanstack/react-query";
import { create, identity, type SessionState } from "@tokuly/api";
import { files } from "#/testing/files";
import { forgetKept, keepQueries, rememberedAccount, rememberSession, sweepKept } from "../kept";

jest.mock("expo-file-system", () => require("#/testing/files").fileSystem);

const signedIn = (userId: string, sessionId: string): SessionState => ({
  status: "signedIn",
  sessionId,
  me: create(identity.MeSchema, { user: { id: userId, handle: userId } }),
});

const names = () => [...files.keys()].map((path) => path.split(".").slice(1).join(".")).sort();

/** One run of an account's cache: what it holds is written when the timer fires. */
async function keep(sessionId: string, handle: string, put?: (client: QueryClient) => void) {
  const client = new QueryClient();
  const keeping = keepQueries(client, { sessionId, handle });
  await keeping.restored;
  put?.(client);
  return { client, keeping };
}

beforeEach(() => {
  jest.useFakeTimers();
  files.clear();
  rememberSession({ status: "unknown" });
});
afterEach(() => jest.useRealTimers());

test("an account finds its own lists again, and nobody else's", async () => {
  rememberSession(signedIn("haru", "s-haru"));
  const first = await keep("s-haru", "haru", (client) => {
    client.setQueryData(["chat", "unread"], { total: 3n });
    client.setQueryData(["wallet", "balance"], { coins: 500 });
  });
  jest.advanceTimersByTime(3_000);
  first.keeping.stop();

  const again = await keep("s-haru", "haru");
  expect(again.client.getQueryData(["chat", "unread"])).toEqual({ total: 3n });
  // Not one of the kept lists: it was never written.
  expect(again.client.getQueryData(["wallet", "balance"])).toBeUndefined();
  // What was kept is read again when it is shown.
  expect(again.client.getQueryState(["chat", "unread"])?.isInvalidated).toBe(true);

  const other = await keep("s-mio", "mio");
  expect(other.client.getQueryData(["chat", "unread"])).toBeUndefined();
});

test("signing out removes what was kept, and nothing on its way is written after", async () => {
  rememberSession(signedIn("haru", "s-haru"));
  const { client } = await keep("s-haru", "haru", (held) =>
    held.setQueryData(["chat", "unread"], { total: 1n }),
  );
  jest.advanceTimersByTime(3_000);
  expect(names()).toEqual(["active", "s-haru.cache"]);

  client.setQueryData(["chat", "unread"], { total: 2n });
  rememberSession({ status: "signedOut" });
  expect(names()).toEqual([]);
  jest.advanceTimersByTime(3_000);
  expect(names()).toEqual([]);
  expect(await rememberedAccount()).toBeUndefined();
});

test("an account set aside keeps its lists; the one that takes over is the one remembered", async () => {
  rememberSession(signedIn("haru", "s-haru"));
  const { keeping } = await keep("s-haru", "haru", (client) =>
    client.setQueryData(["chat", "unread"], { total: 1n }),
  );
  jest.advanceTimersByTime(3_000);
  keeping.stop();
  // The app starts over as the next account: its session is unknown first, then signed in.
  rememberSession({ status: "unknown" });
  rememberSession(signedIn("mio", "s-mio"));
  expect(names()).toEqual(["active", "s-haru.cache"]);
  expect(await rememberedAccount()).toMatchObject({ sessionId: "s-mio" });
  // The next one could not be adopted after all: the one set aside still has its lists.
  rememberSession({ status: "unknown" });
  rememberSession({ status: "signedOut" });
  expect(names()).toEqual(["s-haru.cache"]);
  // It signs out from where it was set aside.
  forgetKept("s-haru");
  expect(names()).toEqual([]);
});

test("a start sweeps the files of sessions that are no longer on the device", async () => {
  rememberSession(signedIn("haru", "s-haru"));
  for (const session of ["s-haru", "s-mio", "s-gone"]) {
    rememberSession(signedIn(session, session));
    const { keeping } = await keep(session, session, (client) =>
      client.setQueryData(["chat", "unread"], { total: 1n }),
    );
    jest.advanceTimersByTime(3_000);
    keeping.stop();
    rememberSession({ status: "unknown" });
  }
  files.set("documents/kept/other-server.s-x.cache", "{}");
  sweepKept(new Set(["s-haru", "s-mio"]));
  expect(
    [...files.keys()].map((path) => path.split("/").pop()?.split(".").slice(1).join(".")).sort(),
  ).toEqual(["active", "s-haru.cache", "s-mio.cache", "s-x.cache"]);
});

test("what was kept by another version, or damaged, is not read", async () => {
  rememberSession(signedIn("haru", "s-haru"));
  const first = await keep("s-haru", "haru", (client) =>
    client.setQueryData(["chat", "unread"], { total: 1n }),
  );
  jest.advanceTimersByTime(3_000);
  first.keeping.stop();
  const path = [...files.keys()].find((name) => name.endsWith(".cache")) ?? "";
  files.set(path, (files.get(path) ?? "").slice(0, -5));
  const again = await keep("s-haru", "haru");
  expect(again.client.getQueryData(["chat", "unread"])).toBeUndefined();
});
