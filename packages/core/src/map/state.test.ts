import { expect, it } from "vitest";
import { mapState } from "./state";

const OFF = { replaying: false, meeting: false, footprints: false, calm: false };

it("names one state at a time, and what is under it once that is left", () => {
  expect(mapState(OFF)).toBeNull();
  expect(mapState({ replaying: true, meeting: true, footprints: true, calm: true })).toBe("replay");
  expect(mapState({ ...OFF, meeting: true, footprints: true, calm: true })).toBe("meet");
  // The calm map is how the map is kept: あしあと is opened over it.
  expect(mapState({ ...OFF, footprints: true, calm: true })).toBe("footprints");
  expect(mapState({ ...OFF, calm: true })).toBe("calm");
});
