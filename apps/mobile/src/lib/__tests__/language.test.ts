import type { AppLanguage } from "#/platform/app-language";
import { readSecureNow, writeSecure } from "#/platform/secure-storage";

/** A phone: its own language, what it remembers for the app, and its settings that change either. */
const mockPhone = { remembered: true, own: "en-US", app: null as string | null, changed: () => {} };
const phone = mockPhone;
jest.mock("#/platform/app-language", () => ({
  appLanguage: {
    get remembered() {
      return mockPhone.remembered;
    },
    chosen: () => (mockPhone.remembered ? mockPhone.app : null),
    choose: (language) => {
      mockPhone.app = language;
      mockPhone.changed();
    },
    device: () => [mockPhone.own],
    watch: (changed) => {
      mockPhone.changed = changed;
      return () => {};
    },
  } satisfies AppLanguage,
}));

const KEY = "tokuly.language";

/** The app as it starts on the phone. */
function start() {
  let app!: typeof import("#/lib/language") & typeof import("#/lib/i18n");
  jest.isolateModules(() => {
    const i18n = require("#/lib/i18n");
    app = { ...i18n, ...require("#/lib/language"), default: i18n.default };
  });
  return app;
}

beforeEach(async () => {
  Object.assign(phone, { remembered: true, own: "en-US", app: null, changed: () => {} });
  await writeSecure(KEY, null);
});

describe("the app's language and the phone's settings", () => {
  it("gives the language chosen in the app to the phone, and the phone's own back", async () => {
    const app = start();
    expect(app.default.language).toBe("en");
    expect(await app.setAppLanguage("ja")).toBe("ja");
    expect(phone.app).toBe("ja");
    expect(app.chosenLanguage()).toBe("ja");
    expect(app.deviceLanguage()).toBe("en");
    // The phone's memory is the only one.
    expect(readSecureNow(KEY)).toBeNull();
    expect(start().default.language).toBe("ja");

    expect(await app.setAppLanguage(null)).toBe("en");
    expect(phone.app).toBeNull();
  });

  it("follows a choice made in the phone's settings, and tells of it once", async () => {
    const app = start();
    const followed = jest.fn();
    const stop = app.onLanguageFollowed(followed);
    phone.app = "ja";
    phone.changed();
    phone.changed();
    await Promise.resolve();
    expect(app.default.language).toBe("ja");
    expect(followed.mock.calls).toEqual([["ja"]]);
    // The phone's own language changes nothing for an app that has one.
    phone.own = "fr-FR";
    phone.changed();
    expect(app.default.language).toBe("ja");

    // One chosen in the app is not one to follow.
    await app.setAppLanguage("en");
    expect(followed).toHaveBeenCalledTimes(1);
    stop();
  });

  it("hands over what an earlier version remembered", async () => {
    await writeSecure(KEY, "ja");
    expect(start().default.language).toBe("ja");
    expect(phone.app).toBe("ja");
    expect(readSecureNow(KEY)).toBeNull();
  });

  it("remembers the choice itself where the phone does not, and tells it at each start", async () => {
    phone.remembered = false;
    await start().setAppLanguage("ja");
    expect(readSecureNow(KEY)).toBe("ja");
    phone.app = null;
    expect(start().default.language).toBe("ja");
    expect(phone.app).toBe("ja");
  });
});
