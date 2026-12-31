// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { keepTypedInView } from "./typed-in-view";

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
