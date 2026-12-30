type Problem = "client" | "networkMode" | "network" | "late" | "unowned";
const { detours, detoursIn, listedQueues } = require("../../../scripts/writes.js") as {
  detours(): { file: string; line: number; problem: Problem }[];
  detoursIn(source: string, file: string): { line: number; problem: Problem }[];
  listedQueues(): string[];
};

/**
 * What waits for the network and goes out later, unasked: the few writes people expect that of.
 * Each keeps its account, shows that it waits, can be taken back, and is in the README's
 * "What waits for the network" by this path. Anything else is sent at the tap, or fails and says so.
 */
const QUEUES = ["features/chat/outbox.ts", "features/media/background.tsx"];

/** Who may, and why. */
const ALLOWED: Record<Problem, string[]> = {
  // The one place that makes the app's query client.
  client: ["lib/query.ts"],
  // How reads wait is written once for both clients: `queryDefaults` of `@tokuly/core/query`.
  networkMode: [],
  network: [
    ...QUEUES,
    // Tells TanStack Query, the "offline" note and the realtime connection; none of them sends a write.
    "lib/query.ts",
    "lib/realtime.ts",
    "components/offline-note.tsx",
    // A photo or film that did not come is fetched again. It reads, and sends nothing.
    "components/viewer-failed.tsx",
    // Which renditions a player may load: less on mobile data. It reads, and sends nothing.
    "lib/playback.ts",
  ],
  late: [
    // Signing in, out and over: this is what changes the account in use.
    "features/session/device-accounts.ts",
    "features/session/session.ts",
    "features/session/sign-in-screen.tsx",
    "features/session/sign-up-screen.tsx",
    // Each compares the account in use now with the one the work was started as.
    "features/map/background-report.ts",
    "features/media/posts.ts",
    // The server is of this version again: the app goes on as whoever is in use by then. It sends nothing of theirs.
    "features/app-update/old-server.tsx",
    // What the phone keeps of the account in use by then is not taken away.
    "features/chat/secret/talk.ts",
  ],
  // Its answer would be told to whoever is in use by then.
  unowned: [],
};

describe("a write in the app", () => {
  const found = detours();

  it.each(Object.keys(ALLOWED) as Problem[])("goes by the default (%s)", (problem) => {
    const files = found.filter((each) => each.problem === problem);
    // When this fails: README, "Writes".
    expect(files.filter(({ file }) => !ALLOWED[problem].includes(file))).toEqual([]);
    // And nothing is excused that no longer needs it.
    expect(ALLOWED[problem].filter((file) => !files.some((each) => each.file === file))).toEqual(
      [],
    );
  });

  it("waits for the network only in the queues the README lists", () => {
    expect(listedQueues()).toEqual(expect.arrayContaining(QUEUES));
  });
});

describe("the check", () => {
  const problems = (source: string) => detoursIn(source, "a.tsx").map(({ problem }) => problem);

  it("sees a write that waits for the network", () => {
    expect(problems(`useMutation({ networkMode: "online", mutationFn });`)).toEqual([
      "networkMode",
    ]);
    expect(problems(`useQuery({ queryKey, networkMode: "always" });`)).toEqual([]);
    expect(problems(`onlineManager.subscribe((online) => online && send());`)).toEqual(["network"]);
    expect(problems(`import { addNetworkStateListener } from "expo-network";`)).toEqual([
      "network",
    ]);
  });

  it("sees a client without the default, not a type", () => {
    expect(problems(`import { QueryClient } from "@tanstack/react-query";`)).toEqual(["client"]);
    expect(problems(`import { type QueryClient } from "@tanstack/react-query";`)).toEqual([]);
    expect(problems(`import type { QueryClient } from "@tanstack/react-query";`)).toEqual([]);
  });

  it("sees an account read after a wait", () => {
    const late = (body: string) => problems(`async function f() { ${body} }`);
    expect(late("await confirm(); await noteClient().deleteNote({});")).toEqual(["late"]);
    expect(late("await confirm(); await asAccount((a) => remove(a));")).toEqual(["late"]);
    expect(late("await confirm(); await asAccount(() => noteClient().x({}));")).toEqual([
      "late",
      "late",
    ]);
    expect(problems("ask().then(() => noteClient().deleteNote({}));")).toEqual(["late"]);

    expect(late("await noteClient().deleteNote({});")).toEqual([]);
    expect(
      late(
        "const owner = currentAccount(); await confirm(); await asAccount(() => noteClient().x({}), owner);",
      ),
    ).toEqual([]);
    expect(late("await confirm(); if (api() !== account) return;")).toEqual([]);
  });

  it("sees an answer told to whoever is in use by then", () => {
    const told = (body: string) => problems(`async function f() { ${body} }`);
    expect(told("await noteClient().post({}); toast(done);")).toEqual(["unowned"]);
    expect(told("const c = noteClient(); await c.post({}); router.back();")).toEqual(["unowned"]);
    expect(told("const c = noteClient(); await save(c); toast.success(done);")).toEqual([
      "unowned",
    ]);
    expect(told("try { await noteClient().post({}); } catch (e) { toast.error(e); }")).toEqual([
      "unowned",
    ]);

    expect(told("await noteClient().post({});")).toEqual([]);
    expect(told("if (await asAccount(() => noteClient().post({}))) toast(done);")).toEqual([]);
    expect(
      told(
        "const a = currentAccount(); await a.api.post({}); if (!isActive(a)) return; toast(done);",
      ),
    ).toEqual([]);
    expect(
      problems(`
        const write = async (send) => { try { return await asAccount(send); } catch (e) { toast(e); } };
        const f = async () => { if (await write(() => noteClient().post({}))) toast(done); };`),
    ).toEqual([]);
    expect(
      problems(`useMutation({ mutationFn: async () => { await api().post({}); toast(done); } });`),
    ).toEqual([]);
  });

  it("knows the branches of a choice apart", () => {
    const late = (body: string) => problems(`async function f() { ${body} }`);
    expect(late("if (id) await update(); else await noteClient().add({});")).toEqual([]);
    expect(late("if (id) { await update(); return; } await noteClient().add({});")).toEqual([]);
    expect(late("if (id) { await update(); } await noteClient().add({});")).toEqual(["late"]);
    expect(late("if (await ask()) await noteClient().add({});")).toEqual(["late"]);
  });
});
