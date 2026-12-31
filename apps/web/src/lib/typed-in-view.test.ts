// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { keepTypedInView } from "./typed-in-view";

const line = vi.hoisted(() => ({ top: 100, bottom: 120 }));
vi.mock("./typed-line", () => ({
  caretLine: () => line,
  seenAround: () => ({ top: 0, bottom: window.innerHeight, scroller: page }),
}));
const page = document.createElement("div");
const scrolled = vi.fn();
page.scrollBy = scrolled;

let stop = () => {};
const field = document.createElement("textarea");
const button = document.createElement("button");
const moved = vi.fn();

function resize(width: number, height: number) {
  Object.assign(window, { innerWidth: width, innerHeight: height });
  window.dispatchEvent(new Event("resize"));
}

beforeEach(() => {
  document.body.append(field, button);
  field.scrollIntoView = moved;
  button.scrollIntoView = moved;
  Object.assign(window, { innerWidth: 412, innerHeight: 786 });
  stop = keepTypedInView();
});
afterEach(() => {
  stop();
  moved.mockClear();
  scrolled.mockClear();
});

it("brings the field typed in into view as the keyboard comes, and again as it gets higher", () => {
  field.focus();
  resize(412, 474);
  expect(moved).toHaveBeenCalledTimes(1);
  expect(moved).toHaveBeenCalledWith({ block: "nearest", behavior: "instant" });
  resize(412, 429);
  expect(moved).toHaveBeenCalledTimes(2);
});

it("leaves the page where it is as the keyboard goes, as the phone is turned, and with nothing typed in", () => {
  field.focus();
  resize(412, 429);
  moved.mockClear();
  resize(412, 786);
  resize(786, 412);
  button.focus();
  resize(786, 300);
  expect(moved).not.toHaveBeenCalled();
});

it("brings the line that is written in into view where the field is higher than what is left", () => {
  const free = { scrollPaddingTop: "60px", scrollPaddingBottom: "112px" };
  vi.spyOn(window, "getComputedStyle").mockReturnValue(free as CSSStyleDeclaration);
  field.focus();
  resize(412, 474);
  expect(scrolled).not.toHaveBeenCalled();
  Object.assign(line, { top: 400, bottom: 420 });
  resize(412, 429);
  expect(scrolled).toHaveBeenLastCalledWith({ top: 420 - (429 - 112), behavior: "instant" });
  Object.assign(line, { top: 20, bottom: 40 });
  resize(412, 400);
  expect(scrolled).toHaveBeenLastCalledWith({ top: 20 - 60, behavior: "instant" });
});
