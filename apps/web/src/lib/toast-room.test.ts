// @vitest-environment jsdom

import type { Company } from "@tokuly/core/toast";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cardPlace,
  clearOfTyping,
  controlsEnd,
  isInTheWay,
  noticeOffset,
  onGoingIntoField,
  STANDS_ON_TOP,
  startOf,
  startOfNext,
  type ToastPlace,
  takesRoom,
  toastPlace,
} from "./toast-room";

const HEIGHT = 844;
/** A larger phone. */
const TALL = 932;
/** The banner of a running SOS over the map, as it stands on a phone. */
const SOS = { top: 190, bottom: 281 };
/** The small player of a call under the head of a talk. */
const PLAYER = { top: 74, bottom: 126 };

describe("where toasts go", () => {
  it("is above the tab bar or the sheet on a phone, and at the top on a wide screen", () => {
    expect(toastPlace(true, HEIGHT, { sheet: 0, urgent: null, top: 0 })).toEqual({
      side: "bottom",
      offset: null,
      spread: true,
    });
    expect(toastPlace(true, HEIGHT, { sheet: 469, urgent: null, top: 0 })).toEqual({
      side: "bottom",
      offset: 481,
      spread: false,
    });
    expect(toastPlace(true, HEIGHT, { sheet: 700, urgent: null, top: 0 }).side).toBe("top");
    expect(toastPlace(false, HEIGHT, { sheet: 469, urgent: null, top: 0 })).toEqual({
      side: "top",
      offset: null,
      spread: false,
    });
  });

  it("is under what sticks to the top of the page on a wide screen, and what is urgent there", () => {
    const page = { sheet: 0, urgent: null, top: 114 };
    expect(toastPlace(false, HEIGHT, page)).toMatchObject({ side: "top", offset: 126 });
    expect(toastPlace(true, HEIGHT, page)).toMatchObject({ side: "bottom", offset: null });
    const urgent = { top: 74, bottom: 100 };
    expect(toastPlace(false, HEIGHT, { ...page, urgent }).offset).toBe(126);
    expect(toastPlace(false, HEIGHT, { ...page, urgent: SOS }).offset).toBe(SOS.bottom + 12);
  });

  it("is under what is urgent, opening away from it, with or without a sheet", () => {
    for (const phone of [true, false])
      for (const sheet of [0, 469])
        expect(toastPlace(phone, HEIGHT, { sheet, urgent: SOS, top: 0 })).toMatchObject({
          side: "top",
          offset: SOS.bottom + 12,
        });
    expect(toastPlace(true, TALL, { sheet: 0, urgent: PLAYER, top: 0 }).spread).toBe(true);
    expect(toastPlace(true, TALL, { sheet: 469, urgent: PLAYER, top: 0 }).spread).toBe(false);
    // Too short for three and a celebration's card under them: they are apart but while one is up.
    for (const [height, urgent] of [
      [HEIGHT, PLAYER],
      [TALL, SOS],
    ] as const) {
      expect(toastPlace(true, height, { sheet: 0, urgent, top: 0 }).spread).toBe(true);
      expect(toastPlace(true, height, { sheet: 0, urgent, top: 0 }, true).spread).toBe(false);
    }
    // There is room for both.
    expect(toastPlace(true, TALL, { sheet: 0, urgent: PLAYER, top: 0 }, true).spread).toBe(true);
  });

  it("is above what is urgent when the sheet leaves no room between them", () => {
    expect(toastPlace(true, HEIGHT, { sheet: 540, urgent: SOS, top: 0 })).toEqual({
      side: "bottom",
      offset: HEIGHT - SOS.top + 12,
      spread: false,
    });
  });

  it("is on the sheet, not on a ringing call, when there is room for neither", () => {
    expect(
      toastPlace(true, HEIGHT, { sheet: 760, urgent: { top: 0, bottom: 84 }, top: 0 }),
    ).toMatchObject({
      side: "top",
      offset: 96,
    });
  });
});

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

describe("where the card of a celebration stands", () => {
  const at = (phone: boolean, urgent: typeof SOS | null, sheet = 0, height = HEIGHT, top = 0) =>
    cardPlace(phone, height, { sheet, urgent, next: top })?.top;

  it("is under the toasts at the top: three of them, or the stack they stand in", () => {
    expect(at(true, PLAYER, 0, TALL)).toBe(PLAYER.bottom + 12 + 3 * 112);
    expect(at(true, PLAYER)).toBe(PLAYER.bottom + 12 + 128);
    expect(at(true, SOS)).toBe(SOS.bottom + 12 + 128);
    // The small player is over the tab bar.
    expect(at(true, SOS, 148)).toBe(HEIGHT - 148 - 300);
    expect(at(false, PLAYER)).toBe(PLAYER.bottom + 12 + 128);
    expect(at(false, null)).toBe(24 + 128);
    expect(at(false, null, 0, HEIGHT, 114)).toBe(126 + 128);
  });

  it("waits for several toasts that are apart where it would be, and for no stack", () => {
    const several = { toasts: 2, card: false, behind: false };
    const among = (phone: boolean, height: number) =>
      cardPlace(phone, height, { sheet: 0, urgent: PLAYER, next: 0 }, several)?.top;
    expect(among(true, HEIGHT)).toBeUndefined();
    expect(among(true, TALL)).toBe(PLAYER.bottom + 12 + 3 * 112);
    expect(among(false, HEIGHT)).toBe(PLAYER.bottom + 12 + 128);
  });

  it("is over what is urgent when the toasts stand above that", () => {
    expect(at(true, SOS, 540)).toBe(SOS.bottom + 12);
  });

  it("is between the page's controls and the toasts at the bottom", () => {
    const small = 740;
    const nothing = { sheet: 0, urgent: null, top: 0, next: 0 };
    const alone = { toasts: 0, card: false, behind: false };
    const among = (height: number, controls: number, company = alone) =>
      cardPlace(true, height, nothing, company, controls);
    // A stack of toasts has its room under it, three of them where they fit.
    expect(among(small, 184)).toEqual({ top: 196, bottom: 84 + 128 });
    expect(among(TALL, 184)).toEqual({ top: 196, bottom: 84 + 3 * 112 });
    // It stays on the screen, and clear of the toasts, whatever the page begins with.
    expect(among(small, 400)?.top).toBe(small - 84 - 128 - 300);
    expect(among(640, 184)?.top).toBe(640 - 84 - 128 - 300);
    // They are behind each other while it is up, and it waits for several that are apart.
    expect(toastPlace(true, small, nothing, true, 184).spread).toBe(false);
    expect(toastPlace(true, TALL, nothing, true, 184).spread).toBe(true);
    expect(among(small, 184, { ...alone, toasts: 2 })).toBeUndefined();
    expect(among(small, 184, { ...alone, toasts: 1 })?.top).toBe(196);
    expect(among(TALL, 184, { ...alone, toasts: 2 })?.top).toBe(196);
  });

  it("waits while what stands on the page's foot leaves too little for it and a stack under the controls", () => {
    const among = (sheet: number, controls: number, company?: Company) =>
      cardPlace(true, 800, { sheet, urgent: null, next: 0 }, company, controls)?.top;
    expect(among(0, 108)).toBe(120);
    // An offer over the tab bar, which leaves the room under a page that begins with its header alone.
    expect(among(270, 108)).toBeUndefined();
    expect(among(270, 64)).toBe(80);
    // It goes up onto no page's title for the room, where a page has no header of its own (the map) neither.
    expect(among(284, 0)).toBe(80);
    expect(among(300, 0)).toBeUndefined();
    // Controls far down stay there: it does not wait for them.
    expect(among(0, 290)).toBe(800 - 84 - 128 - 300);
    // One that is up stays where it is, whatever comes there.
    expect(among(270, 108, { toasts: 0, card: true, behind: true })).toBe(120);
  });

  it("is under the page's controls on a wide screen too, where the toasts are over them", () => {
    const { top } = cardPlace(false, HEIGHT, { sheet: 0, urgent: null, next: 0 }, undefined, 190)!;
    expect(top).toBe(190 + 12);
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
