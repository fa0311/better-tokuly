// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { roomAtPageEnd } from "./page-end";

const room = () => document.documentElement.style.getPropertyValue("--page-end");

/** A page 1000 px high in a view of 700, as high again as its room. */
function page() {
  const scroller = document.body.appendChild(document.createElement("div"));
  scroller.dataset.scrollRestorationId = "page";
  Object.defineProperties(scroller, {
    clientHeight: { value: 700 },
    scrollHeight: { get: () => 1000 + (Number.parseFloat(room()) || 0) },
  });
  return scroller;
}

beforeEach(() => vi.stubGlobal("innerWidth", 390));
afterEach(() => {
  document.body.replaceChildren();
  document.dispatchEvent(new Event("scroll"));
  roomAtPageEnd(0);
  vi.unstubAllGlobals();
});

it("is what a card takes beyond the room a page leaves below its last control", () => {
  roomAtPageEnd(178);
  expect(room()).toBe("106px");
  roomAtPageEnd(0);
  expect(room()).toBe("");
  vi.stubGlobal("innerWidth", 1280);
  roomAtPageEnd(178);
  expect(room()).toBe("138px");
});

it("stays when the card goes, until the page is scrolled out of it", () => {
  const scroller = page();
  roomAtPageEnd(178);
  scroller.scrollTop = 406;
  roomAtPageEnd(0);
  expect(room()).toBe("106px");
  scroller.scrollTop = 310;
  scroller.dispatchEvent(new Event("scroll"));
  expect(room()).toBe("106px");
  scroller.scrollTop = 300;
  scroller.dispatchEvent(new Event("scroll"));
  expect(room()).toBe("");
});
