// @vitest-environment jsdom

import { type ToastPlace, toastPlace } from "@tokuly/core/toast";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearOfTyping,
  controlsEnd,
  isInTheWay,
  noticeOffset,
  onGoingIntoField,
  STANDS_ON_TOP,
  startOf,
  startOfNext,
  takesRoom,
} from "./toast-room";

const HEIGHT = 844;

describe("where a toast hangs that comes while another shows", () => {
  const at = (name: string, top: number, height: number) => {
    const element = document.createElement(name);
    element.getBoundingClientRect = () => new DOMRect(28, top, 356, height);
    return element;
  };
  /** A list that hangs from `from`, with one toast 60 px high in it for each of `starts`. */
  const toasts = (from: number, ...starts: number[]) => {
    const list = document.body.appendChild(at("ol", from, 0));
    for (const start of starts) {
      const toast = at("li", from + start, 60);
      toast.style.top = `${start}px`;
      list.append(toast);
    }
    return list;
  };
  /** What sticks to the top of the page, down to `bottom`. */
  const sticks = (bottom: number) => {
    const bar = document.body.appendChild(at("div", 0, bottom));
    bar.getAnimations = () => [];
    return takesRoom(bar, "sticks");
  };

  beforeEach(() => {
    vi.stubGlobal("innerHeight", 800);
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        disconnect() {}
      },
    );
    document.body.getAnimations = () => [];
    document.documentElement.getAnimations = () => [];
  });
  afterEach(() => {
    document.body.replaceChildren();
    vi.unstubAllGlobals();
  });

  it("is with it, where nothing came to stick there since", () => {
    expect(startOfNext(false, toasts(24))).toBe(0);
    expect(startOfNext(false, toasts(24, 0))).toBe(0);
    const leaves = sticks(66);
    expect(startOfNext(false, toasts(78, 0))).toBe(0);
    leaves();
  });

  it("is under what did, and below the one that shows", () => {
    const low = sticks(48);
    // Where a first one would be is 60, on the one from 24 to 84.
    expect(startOfNext(false, toasts(24, 0))).toBe(84 + 12 - 24);
    low();
    const high = sticks(200);
    expect(startOfNext(false, toasts(24, 0))).toBe(200 + 12 - 24);
    // The next one is with the last.
    expect(startOfNext(false, toasts(24, 188, 0))).toBe(188);
    // A phone's hang from no page's bar.
    expect(startOfNext(true, toasts(24, 0))).toBe(0);
    high();
    expect(startOfNext(false, toasts(24, 188))).toBe(188);
  });

  it("is with one that hangs from the bottom, wherever the browser says its top is", () => {
    // Worked out there from its height: under a banner that comes, the next one would hang that much too high.
    const worked = document.body.appendChild(document.createElement("style"));
    worked.textContent = "li { top: -20px }";
    expect(startOfNext(true, toasts(700))).toBe(0);
    const list = toasts(700, 0);
    list.querySelector("li")?.style.removeProperty("top");
    expect(startOfNext(true, list)).toBe(0);
    list.querySelector("li")?.style.setProperty("bottom", "90px");
    expect(startOfNext(true, list)).toBe(90);
  });

  it("is under a bar that holds its place, where that is, and under the one of what fills the screen", () => {
    for (const kind of ["sticks", "bar"] as const) {
      // A frame in the middle of the screen, which its bar does not begin at the top of.
      const bar = document.body.appendChild(at("header", 150, 50));
      bar.getAnimations = () => [];
      const leaves = takesRoom(bar, kind);
      expect(startOfNext(false, toasts(24, 0))).toBe(200 + 12 - 24);
      leaves();
    }
  });

  it("goes by where the word sticks in a sheet that scrolls by itself, inside its own padding", () => {
    const sheet = document.body.appendChild(at("div", 100, 600));
    sheet.style.cssText = "overflow-y: auto; padding-top: 20px";
    sheet.getAnimations = () => [];
    // Not scrolled to yet: it stands further down.
    const word = sheet.appendChild(at("div", 289, 40));
    word.style.cssText = "position: sticky; top: 8px";
    word.getAnimations = () => [];
    const leaves = takesRoom(word, "sticks");
    expect(startOfNext(false, toasts(24, 0))).toBe(100 + 20 + 8 + 40 + 12 - 24);
    leaves();
  });
});

describe("what hangs from the top and the controls a page begins with", () => {
  afterEach(() => {
    document.body.replaceChildren();
    vi.unstubAllGlobals();
  });
  const put = (
    top: number,
    bottom: number,
    left = 16,
    right = 344,
    into: Element = document.body,
  ) => {
    const element = into.appendChild(document.createElement("div"));
    element.getBoundingClientRect = () => new DOMRect(left, top, right - left, bottom - top);
    return element;
  };
  const control = (...at: Parameters<typeof put>) => {
    put(...at).className = STANDS_ON_TOP;
  };

  it("reaches down to the last of those under each other that is in view, and to no row", () => {
    vi.stubGlobal("innerWidth", 360);
    expect(controlsEnd()).toBe(0);
    put(0, 64).toggleAttribute("data-page-header", true);
    expect(controlsEnd()).toBe(64);
    control(76, 124);
    put(140, 184).setAttribute("role", "tablist");
    put(196, 260);
    // A chip in a row further down, and what a dialog has.
    control(300, 344);
    const dialog = put(0, 740);
    dialog.setAttribute("role", "dialog");
    control(196, 240, 16, 344, dialog);
    expect(controlsEnd()).toBe(184);
  });

  it("does not count what is beside it on a wide screen, nor what was scrolled away", () => {
    vi.stubGlobal("innerWidth", 1280);
    put(0, 64, 400, 1280).toggleAttribute("data-page-header", true);
    control(76, 124, 80, 380);
    control(-60, -12, 400, 900);
    expect(controlsEnd()).toBe(64);
  });

  it("puts toasts under what is urgent and under them, not where that leaves room for none", () => {
    const under = (controls: number, sheet = 0) =>
      toastPlace(true, HEIGHT, { sheet, urgent: { top: 0, bottom: 84 }, top: 0 }, false, controls)
        .offset;
    expect(under(184)).toBe(184 + 12);
    expect(under(40)).toBe(84 + 12);
    expect(under(700)).toBe(84 + 12);
    expect(under(184, 469)).toBe(84 + 12);
  });
});

describe("where the notice of a new version stands", () => {
  const at = (phone: boolean, page: number, card = 0) =>
    noticeOffset(phone, HEIGHT, { page, card });

  it("is above the tab bar, or above what stands on the bottom of a phone, as far as the screen goes", () => {
    expect(at(true, 0)).toBeNull();
    expect(at(true, 469)).toBe(481);
    expect(at(true, 830)).toBe(732);
  });

  it("is above a card on a wide screen, whose sheets are at its side", () => {
    expect(at(false, 780)).toBeNull();
    expect(at(false, 780, 110)).toBe(122);
  });
});

describe("toasts and the field that is typed in", () => {
  /** An element 356 px wide from `left` on, which stands from `top` to `bottom`. */
  const at = (name: string, top: number, bottom: number, left = 28) => {
    const element = document.body.appendChild(document.createElement(name));
    element.getBoundingClientRect = () => new DOMRect(left, top, 356, bottom - top);
    return element;
  };
  const top: ToastPlace = { side: "top", offset: null, spread: false };
  const bottom: ToastPlace = { side: "bottom", offset: null, spread: true };
  const clear = (place: ToastPlace, list: Element) =>
    clearOfTyping(place, list, startOf(place, list));

  beforeEach(() => vi.stubGlobal("innerHeight", 474));
  afterEach(() => {
    document.body.replaceChildren();
    vi.unstubAllGlobals();
  });

  it("hang under it at the top, and stand over it at the bottom", () => {
    at("input", 60, 108).focus();
    expect(clear(top, at("ol", 12, 12))).toEqual({ ...top, offset: 120 });
    at("textarea", 300, 380).focus();
    expect(clear(bottom, at("ol", 390, 390))).toEqual({
      side: "bottom",
      offset: 474 - 300 + 12,
      spread: false,
    });
  });

  it("stay where they were beside it, away from it, or with nothing typed in", () => {
    const list = at("ol", 12, 12);
    expect(clear(top, list)).toEqual(top);
    at("button", 60, 108).focus();
    expect(clear(top, list)).toEqual(top);
    at("input", 60, 108, 700).focus();
    expect(clear(top, list)).toEqual(top);
    at("input", 300, 348).focus();
    expect(clear(top, list)).toEqual(top);
  });

  it("stand over the list that hangs open from it too, wherever they stand now", () => {
    const field = at("input", 200, 248);
    const hung = at("ul", 254, 300);
    hung.id = "found";
    field.setAttribute("aria-controls", "found");
    field.focus();
    const list = at("ol", 390, 390);
    expect(clear(bottom, list)).toEqual({ ...bottom, spread: false });
    hung.getBoundingClientRect = () => new DOMRect(28, 254, 356, 130);
    field.setAttribute("aria-expanded", "true");
    const over = { side: "bottom", offset: 474 - 200 + 12, spread: false };
    expect(clear(bottom, list)).toEqual(over);
    expect(clearOfTyping(bottom, at("ol", 180, 180), 84)).toEqual(over);
    expect(isInTheWay([at("li", 320, 380)])).toBe(true);
    expect(isInTheWay([at("li", 130, 190)])).toBe(false);
    expect(isInTheWay([at("li", -40, 20)])).toBe(true);
  });

  it("stand past the buttons beside it where there is room for them", () => {
    const list = at("ol", 390, 390);
    const toast = at("li", 330, 390);
    list.append(toast);
    at("button", 250, 290);
    at("input", 300, 348).focus();
    expect(clear(bottom, list)).toEqual({ side: "bottom", offset: 474 - 250 + 12, spread: false });
    // None holds one: beside the field, as ever.
    at("button", 110, 180);
    expect(clear(bottom, list)).toEqual({ side: "bottom", offset: 474 - 300 + 12, spread: false });
  });

  it("are asked about again as somebody goes into one and its list opens, not for what they scroll", async () => {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        disconnect() {}
      },
    );
    const ask = vi.fn();
    const end = onGoingIntoField(ask);
    const field = at("input", 300, 348);
    const asked = (what: () => void) => {
      ask.mockClear();
      what();
      return ask.mock.calls.length > 0;
    };
    const scroll = () => document.dispatchEvent(new Event("scroll"));
    const height = (now: number) => () => {
      vi.stubGlobal("innerHeight", now);
      window.dispatchEvent(new Event("resize"));
    };
    expect(asked(() => field.focus())).toBe(true);
    expect(asked(height(300))).toBe(true);
    // The browser brings the field over the keyboard.
    expect(asked(scroll)).toBe(true);
    document.dispatchEvent(new Event("pointerdown"));
    expect(asked(scroll)).toBe(false);
    expect(asked(height(474))).toBe(false);
    ask.mockClear();
    field.setAttribute("aria-expanded", "true");
    await Promise.resolve();
    expect(ask).toHaveBeenCalled();
    end();
    expect(asked(() => at("input", 0, 40).focus())).toBe(false);
  });
});
