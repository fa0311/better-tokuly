// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cardPlace,
  clearOfTyping,
  isInTheWay,
  noticeOffset,
  onGoingIntoField,
  startOf,
  type ToastPlace,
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

describe("where the card of a celebration stands", () => {
  const at = (phone: boolean, urgent: typeof SOS | null, sheet = 0, height = HEIGHT, top = 0) =>
    cardPlace(phone, height, { sheet, urgent, top });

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
      cardPlace(phone, height, { sheet: 0, urgent: PLAYER, top: 0 }, several);
    expect(among(true, HEIGHT)).toBeUndefined();
    expect(among(true, TALL)).toBe(PLAYER.bottom + 12 + 3 * 112);
    expect(among(false, HEIGHT)).toBe(PLAYER.bottom + 12 + 128);
  });

  it("is where the page has it when the toasts are at the bottom", () => {
    expect(at(true, null)).toBe(0);
    expect(at(true, SOS, 540)).toBe(SOS.bottom + 12);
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
