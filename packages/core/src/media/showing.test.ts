import { expect, it } from "vitest";
import { FIRST_SHOWING, shownAgain, wasNotShown, wasShown } from "./showing";

it("what did not come stays said while it is tried again, until there is an answer", () => {
  expect(shownAgain(FIRST_SHOWING)).toBe(FIRST_SHOWING);
  const failed = wasNotShown(FIRST_SHOWING);
  expect(failed).toEqual({ tries: 0, state: "failed", trying: false });
  const again = shownAgain(failed);
  expect(again).toEqual({ tries: 1, state: "failed", trying: true });
  // A second press, or the network that is back, joins the try that is on its way.
  expect(shownAgain(again)).toBe(again);
  expect(wasNotShown(again)).toEqual({ tries: 1, state: "failed", trying: false });
  expect(wasShown(again)).toEqual({ tries: 1, state: "shown", trying: false });
  // A film that breaks off later fails as one that never came.
  expect(wasNotShown(wasShown(again)).state).toBe("failed");
});
