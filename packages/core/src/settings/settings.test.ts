import { Code, create, identity } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { BRAND_TOKENS } from "../theme/account";
import {
  autoplays,
  distanceUnitOf,
  mapStyleOf,
  type SettingsChange,
  savedSettings,
  settingsRequest,
  vibrates,
  withSettingsChange,
} from ".";

describe("a settings save", () => {
  it("names what was changed, a switch turned off included, and nothing else", () => {
    const request = create(
      identity.UpdateSettingsRequestSchema,
      settingsRequest("privacy", { shareBattery: false }),
    );
    expect(request.appearanceChange).toBeUndefined();
    const named = identity.PrivacyChangeSchema.fields
      .map(({ localName }) => localName)
      .filter((name) => Object.hasOwn(request.privacyChange ?? {}, name));
    expect(named).toEqual(["shareBattery"]);
    expect(request.privacyChange?.shareBattery).toBe(false);
  });

  it("can name every setting there is", () => {
    for (const [settings, change] of [
      [identity.PrivacySettingsSchema, identity.PrivacyChangeSchema],
      [identity.AppearanceSettingsSchema, identity.AppearanceChangeSchema],
    ] as const) {
      const names = change.fields.map(({ localName }) => localName);
      expect(names.filter((name) => name !== "dropCustomColors")).toEqual(
        settings.fields.map(({ localName }) => localName),
      );
    }
  });
});

describe("the settings on screen while a save is on its way", () => {
  const settings = create(identity.SettingsSchema, {
    privacy: { shareBattery: true, shareViews: true },
    appearance: {
      theme: "light",
      accentColor: "#7c5cff",
      customColors: {
        light: { brand: "#000000", ink: "#111111" },
        dark: { "on-brand": "#ffffff" },
      },
    },
  });

  it("have the change, and the rest as it was", () => {
    const next = withSettingsChange(settings, "privacy", {
      shareBattery: false,
      shareViews: undefined,
    });
    expect(next.privacy).toEqual({ ...settings.privacy, shareBattery: false });
    expect(next.appearance).toBe(settings.appearance);
    expect(settings.privacy?.shareBattery).toBe(true);
  });

  it("hand the brand tokens back to a new accent colour, the other colours staying", () => {
    const next = withSettingsChange(settings, "appearance", {
      accentColor: "#12a36b",
      dropCustomColors: [...BRAND_TOKENS],
    });
    expect(next.appearance?.accentColor).toBe("#12a36b");
    expect(next.appearance?.customColors).toMatchObject({ light: { ink: "#111111" }, dark: {} });
    expect(next.appearance?.customColors?.light).toEqual({ ink: "#111111" });
    expect(next.appearance?.customColors?.dark).toEqual({});
    expect(next.appearance).not.toHaveProperty("dropCustomColors");
  });

  it("stay unloaded when they are", () => {
    const empty = create(identity.SettingsSchema);
    expect(withSettingsChange(empty, "privacy", { shareViews: true })).toBe(empty);
  });
});

describe("the answer to a save", () => {
  const stored = create(identity.SettingsSchema, {
    privacy: { shareBattery: true },
    appearance: { theme: "light", customColors: { light: { brand: "#000000" }, dark: {} } },
  });
  const answer = (settings?: identity.Settings) =>
    create(identity.UpdateSettingsResponseSchema, { settings });

  it("is taken when the change is in it, whatever else another device changed", () => {
    const now = create(identity.SettingsSchema, {
      privacy: { shareBattery: false, shareViews: true },
      appearance: { theme: "dark", customColors: {} },
    });
    expect(savedSettings(answer(now), "privacy", { shareBattery: false })).toBe(now);
    const reset: SettingsChange<"appearance"> = {
      customColors: create(identity.ThemeColorsSchema),
      dropCustomColors: [...BRAND_TOKENS],
    };
    expect(savedSettings(answer(now), "appearance", reset)).toBe(now);
  });

  it("is an error when a server that does not know the request changed nothing", () => {
    const refused = (save: () => unknown) =>
      expect(save).toThrow(expect.objectContaining({ code: Code.Unimplemented }));
    refused(() => savedSettings(answer(stored), "privacy", { shareBattery: false }));
    refused(() =>
      savedSettings(answer(stored), "appearance", { dropCustomColors: [...BRAND_TOKENS] }),
    );
    refused(() => savedSettings(answer(), "privacy", { shareBattery: false }));
  });
});

describe("what a preference means", () => {
  it("is as on a new account until the settings are read", () => {
    expect(mapStyleOf(undefined)).toBe("tokuly");
    expect(distanceUnitOf(undefined)).toBe("km");
    expect(vibrates(undefined)).toBe(true);
    expect(autoplays(undefined)).toBe(true);
  });

  it("follows the account, and a map style unknown here is the usual one", () => {
    const settings = create(identity.SettingsSchema, {
      appearance: { mapStyle: "mono", distanceUnit: "mi", haptics: false, autoplay: false },
    });
    expect(mapStyleOf(settings)).toBe("mono");
    expect(distanceUnitOf(settings)).toBe("mi");
    expect(vibrates(settings)).toBe(false);
    expect(autoplays(settings)).toBe(false);
    expect(
      mapStyleOf(create(identity.SettingsSchema, { appearance: { mapStyle: "satellite" } })),
    ).toBe("tokuly");
  });
});
