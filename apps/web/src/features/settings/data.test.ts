import { QueryClient } from "@tanstack/react-query";
import { create, identity } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";

/** The account server: a save answers when the test says so. */
const saves: ((settings: identity.Settings) => void)[] = [];
/** What each save was sent. */
const sent: unknown[] = [];
/** Fails the saves that wait for an answer. */
const failures: ((error: Error) => void)[] = [];
const session = { state: { status: "signedIn", sessionId: "s1" } };
vi.mock("#/lib/api", () => ({
  api: () => ({ session, service: () => ({}) }),
  authClient: () => ({}),
  accountClient: () => ({
    updateSettings: (request: unknown) => {
      sent.push(request);
      return new Promise((resolve, reject) => {
        failures.push(reject);
        saves.push((settings) =>
          resolve(create(identity.UpdateSettingsResponseSchema, { settings })),
        );
      });
    },
  }),
}));
vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));

const { changeSettings, keys } = await import("./data");

const settings = (theme: string) =>
  create(identity.SettingsSchema, { appearance: { theme }, privacy: {} });

const theme = (queryClient: QueryClient) =>
  queryClient.getQueryData<identity.Settings>(keys.settings)?.appearance?.theme;

describe("a settings change", () => {
  it("is not undone by a read that began before it and answers after it", async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(keys.settings, settings("light"));
    // A refetch (the tab came back into focus) on its way with the value from before.
    let answerRead: (value: identity.Settings) => void = () => {};
    const read = queryClient
      .fetchQuery({
        queryKey: keys.settings,
        queryFn: () => new Promise<identity.Settings>((resolve) => (answerRead = resolve)),
        staleTime: 0,
      })
      .catch(() => undefined);

    const saved = changeSettings(queryClient, "appearance", { theme: "dark" });
    expect(theme(queryClient)).toBe("dark");
    answerRead(settings("light"));
    await read;
    expect(theme(queryClient)).toBe("dark");

    saves.shift()?.(settings("dark"));
    expect(await saved).toBe(true);
    expect(theme(queryClient)).toBe("dark");
  });

  it("does not write back a value another device changed since this one read it", async () => {
    const queryClient = new QueryClient();
    const { EVERYONE, NOBODY } = identity.Audience;
    const stored = (discoverableTo: identity.Audience, shareBattery: boolean) =>
      create(identity.SettingsSchema, {
        privacy: { discoverableTo, shareBattery },
        appearance: {},
      });
    queryClient.setQueryData(keys.settings, stored(EVERYONE, true));
    sent.length = 0;

    // On the phone meanwhile: found by nobody. This tab still has the old value.
    const saved = changeSettings(queryClient, "privacy", { shareBattery: false });
    await vi.waitFor(() => expect(sent).toHaveLength(1));
    expect(sent).toEqual([{ privacyChange: { shareBattery: false } }]);
    saves.shift()?.(stored(NOBODY, false));
    expect(await saved).toBe(true);
    expect(queryClient.getQueryData(keys.settings)).toMatchObject({
      privacy: { discoverableTo: NOBODY, shareBattery: false },
    });
  });

  it("is not taken for saved when the server answers without it", async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(keys.settings, settings("light"));
    saves.length = 0;
    const saved = changeSettings(queryClient, "appearance", { theme: "dark" });
    await vi.waitFor(() => expect(saves).toHaveLength(1));
    // An older server: success, and the settings as they were.
    saves.shift()?.(settings("light"));
    expect(await saved).toBe(false);
    expect(theme(queryClient)).toBe("light");
  });

  it("is off the screen at once when it fails, the one behind it staying", async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(keys.settings, settings("light"));
    saves.length = 0;
    failures.length = 0;
    const first = changeSettings(queryClient, "privacy", { shareBattery: true });
    const second = changeSettings(queryClient, "appearance", { theme: "dark" });
    await vi.waitFor(() => expect(failures).toHaveLength(1));
    failures[0]?.(new Error("no connection"));
    expect(await first).toBe(false);
    const shown = queryClient.getQueryData<identity.Settings>(keys.settings);
    expect(shown?.privacy?.shareBattery).toBe(false);
    expect(shown?.appearance?.theme).toBe("dark");
    await vi.waitFor(() => expect(saves).toHaveLength(2));
    saves[1]?.(settings("dark"));
    expect(await second).toBe(true);
  });

  it("is neither sent nor shown as another account that signed in meanwhile", async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(keys.settings, settings("light"));
    saves.length = 0;
    sent.length = 0;
    const first = changeSettings(queryClient, "appearance", { theme: "dark" });
    const queued = changeSettings(queryClient, "privacy", { shareBattery: true });
    await vi.waitFor(() => expect(saves).toHaveLength(1));

    session.state.sessionId = "s2";
    queryClient.setQueryData(keys.settings, settings("system"));
    saves[0]?.(settings("dark"));
    await first;
    expect(await queued).toBe(false);
    expect(sent).toHaveLength(1);
    expect(theme(queryClient)).toBe("system");
    session.state.sessionId = "s1";
  });
});
