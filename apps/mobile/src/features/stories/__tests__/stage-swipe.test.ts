import { axisOf, swipeOf } from "../stage-swipe";

const still = { x: 0, y: 0 };

it("goes to the next person, the one before, or closes, once it went far enough", () => {
  expect(swipeOf("x", { x: -60, y: 20 }, still)).toBe("left");
  expect(swipeOf("x", { x: 60, y: 20 }, still)).toBe("right");
  expect(swipeOf("y", { x: 20, y: 95 }, still)).toBe("down");
});

it("comes back from a short one, unless it was flicked", () => {
  expect(swipeOf("x", { x: -40, y: 0 }, still)).toBeUndefined();
  expect(swipeOf("x", { x: -40, y: 0 }, { x: -900, y: 0 })).toBe("left");
  expect(swipeOf("y", { x: 0, y: 60 }, still)).toBeUndefined();
  expect(swipeOf("y", { x: 0, y: 60 }, { x: 0, y: 900 })).toBe("down");
});

it("is nothing upwards", () => {
  expect(swipeOf("y", { x: 0, y: -200 }, { x: 0, y: -900 })).toBeUndefined();
});

it("is held to the way it started", () => {
  expect(axisOf({ x: 300, y: 400 }, { x: 284, y: 405 })).toBe("x");
  expect(axisOf({ x: 300, y: 400 }, { x: 305, y: 416 })).toBe("y");
});
