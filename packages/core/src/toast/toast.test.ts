import { describe, expect, it } from "vitest";
import {
  ALONE,
  betweenControls,
  type Company,
  cardPlace,
  cardWaits,
  clearOfField,
  companyNow,
  endOf,
  toastPlace,
  toastsOverCard,
} from ".";

describe("clearOfField", () => {
  const at = (top: number, bottom: number) => clearOfField(50, 500, { top, bottom });

  it("is past the field, or before it where there is room", () => {
    expect(at(160, 210)).toEqual({ from: 210, end: 500 });
    expect(at(300, 350)).toEqual({ from: 50, end: 300 });
  });

  it("is where it was, with no field in the way or one that fills all there is", () => {
    expect(at(10, 40)).toEqual({ from: 50, end: 500 });
    expect(at(100, 480)).toEqual({ from: 50, end: 100 });
    expect(at(20, 480)).toEqual({ from: 50, end: 500 });
    expect(clearOfField(50, 500, undefined)).toEqual({ from: 50, end: 500 });
  });
});

describe("betweenControls", () => {
  const at = (needs: number, ...controls: [number, number][]) =>
    betweenControls(
      100,
      400,
      needs,
      controls.map(([top, bottom]) => ({ top, bottom })),
    );

  it("stands right there where nothing is to press, or enough is free before it", () => {
    expect(at(80)).toBe(100);
    expect(at(80, [180, 220])).toBe(100);
    expect(at(80, [20, 60])).toBe(100);
  });

  it("goes to the first room between what is to press", () => {
    expect(at(80, [140, 180], [220, 260])).toBe(260);
    expect(at(80, [220, 260], [110, 140])).toBe(140);
  });

  it("stays by the field where no room holds it", () => {
    expect(at(200, [140, 180], [220, 260])).toBe(100);
  });
});

describe("toastsOverCard", () => {
  const over = (end: number, behind = false) => toastsOverCard(100, end, 264, behind);

  it("has the card under three toasts where there is room for both, whoever is there", () => {
    for (const behind of [true, false])
      expect(over(700, behind)).toEqual({ spread: true, both: true, card: 364 });
  });

  it("spreads the toasts where there is room for three of them, and stacks them while a card is up", () => {
    expect(over(650)).toEqual({ spread: true, both: false, card: 228 });
    expect(over(650, true)).toEqual({ spread: false, both: false, card: 228 });
    expect(over(363).spread).toBe(false);
  });

  it("keeps the card on the screen, and never over what the toasts hang under", () => {
    expect(over(450, true).card).toBe(150);
    expect(over(300, true).card).toBe(100);
  });
});

describe("toasts and a card where only the ones or the other have room", () => {
  const short = { spread: true, both: false };

  it("has the card wait while several toasts are spread out, and not for one", () => {
    expect(cardWaits(companyNow(ALONE, { toasts: 1 }), short)).toBe(false);
    expect(cardWaits(companyNow(ALONE, { toasts: 2 }), short)).toBe(true);
    expect(cardWaits(companyNow(ALONE, { toasts: 2 }), { spread: true, both: true })).toBe(false);
    expect(cardWaits(companyNow(ALONE, { toasts: 2 }), { spread: false, both: false })).toBe(false);
  });

  it("keeps toasts behind each other that came while a card was up, until they have gone", () => {
    let now = companyNow(ALONE, { card: true });
    expect(now.behind).toBe(true);
    now = companyNow(now, { toasts: 2 });
    // Another toast takes no card away.
    expect(cardWaits(now, short)).toBe(false);
    now = companyNow(now, { card: false });
    expect(now.behind).toBe(true);
    now = companyNow(now, { toasts: 0 });
    expect(now).toEqual(ALONE);
  });
});

describe("what a page has at its top", () => {
  it("ends under what stands without a toast's room between", () => {
    expect(endOf(80, [])).toBe(80);
    expect(
      endOf(80, [
        { top: 160, bottom: 200 },
        { top: 92, bottom: 140 },
      ]),
    ).toBe(200);
    expect(endOf(80, [{ top: 300, bottom: 340 }])).toBe(80);
    expect(endOf(80, [{ top: 92, bottom: 500, side: 64 }])).toBe(80);
  });
});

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
