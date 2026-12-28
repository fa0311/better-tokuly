import { findInApp, isShownTo } from "@tokuly/core/navigation";
import { router } from "expo-router";
import i18n from "#/lib/i18n";
import { SETTINGS_ROWS } from "#/seams/settings";
import { IN_APP } from "../in-app";

// The entries only name the router; no navigation is mounted here.
jest.mock("expo-router", () => ({ router: { push: jest.fn(), navigate: jest.fn() } }));

const find = (text: string) =>
  findInApp(
    text,
    IN_APP.filter((entry) => isShownTo({}, entry)),
    (key) => i18n.t(key),
  );

describe("the areas and settings the app's search finds", () => {
  it("holds every settings row of the app, each found by its name", () => {
    for (const row of SETTINGS_ROWS)
      expect(
        find(i18n.t(row.label))
          .slice(0, 3)
          .map((entry) => entry.id),
      ).toContain(`settings-${row.id}`);
  });

  it("opens an area and a setting", () => {
    find("あしあと")[0]?.open();
    expect(router.navigate).toHaveBeenLastCalledWith("/map?footprints=me");
    find("ブロック")[0]?.open();
    expect(router.push).toHaveBeenLastCalledWith("/settings/blocked");
  });

  it("goes back to a tab, with the panel the entry names", () => {
    find("ゴースト")[0]?.open();
    expect(router.navigate).toHaveBeenLastCalledWith("/map?panel=ghost");
  });
});
