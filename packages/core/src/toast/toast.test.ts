import { describe, expect, it } from "vitest";
import {
  ALONE,
  betweenControls,
  cardWaits,
  clearOfField,
  companyNow,
  endOf,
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
