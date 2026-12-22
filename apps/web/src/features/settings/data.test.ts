import { QueryClient } from "@tanstack/react-query";
import { create, identity } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";

/** The account server: a save answers when the test says so. */
const saves: ((settings: identity.Settings) => void)[] = [];
/** What each save was sent. */
const sent: unknown[] = [];
vi.mock("#/lib/api", () => ({
  api: () => ({ service: () => ({}) }),
  authClient: () => ({}),
  accountClient: () => ({
    updateSettings: (request: unknown) => {
      sent.push(request);
      return new Promise((resolve) =>
        saves.push((settings) =>
          resolve(create(identity.UpdateSettingsResponseSchema, { settings })),
        ),
      );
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
});
