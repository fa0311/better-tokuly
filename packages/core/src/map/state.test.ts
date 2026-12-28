import { expect, it } from "vitest";
import { mapState } from "./state";

const OFF = { replaying: false, meeting: false, calm: false, turf: false };

it("names one state at a time, and what is under it once that is left", () => {
  expect(mapState(OFF)).toBeNull();
  expect(mapState({ replaying: true, meeting: true, calm: true, turf: true })).toBe("replay");
  expect(mapState({ ...OFF, meeting: true, calm: true, turf: true })).toBe("meet");
  // A calm map has no turf.
  expect(mapState({ ...OFF, calm: true, turf: true })).toBe("calm");
  expect(mapState({ ...OFF, turf: true })).toBe("turf");
});
