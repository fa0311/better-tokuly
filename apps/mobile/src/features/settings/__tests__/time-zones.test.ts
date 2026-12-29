import { offsetOf, zoneNames } from "../account/time-zones";

describe("the zones to pick", () => {
  it("are in the order the names read, with UTC among them", () => {
    const names = zoneNames();
    expect(names).toContain("UTC");
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });

  it("make no formatter for their names, and one for each offset that is asked for", () => {
    const made = jest.spyOn(Intl, "DateTimeFormat");
    jest.isolateModules(() => {
      const zones = require("../account/time-zones") as typeof import("../account/time-zones");
      zones.zoneNames();
      expect(made).not.toHaveBeenCalled();
      expect(zones.offsetOf("Asia/Tokyo")).toBe(540);
      zones.offsetOf("Asia/Tokyo");
      expect(made).toHaveBeenCalledTimes(1);
    });
    made.mockRestore();
  });

  it("have an offset from UTC, but not one the phone does not know", () => {
    expect(offsetOf("Asia/Kathmandu")).toBe(345);
    expect(offsetOf("UTC")).toBe(0);
    expect(offsetOf("Nope/Zone")).toBeUndefined();
  });
});
