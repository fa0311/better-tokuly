import { describe, expect, it } from "vitest";
import { toastPlace } from "./toast-room";

const HEIGHT = 844;
/** The banner of a running SOS over the map, as it stands on a phone. */
const SOS = { top: 190, bottom: 281 };

describe("where toasts go", () => {
  it("is above the tab bar or the sheet on a phone, and at the top on a wide screen", () => {
    expect(toastPlace(true, HEIGHT, { sheet: 0, urgent: null })).toEqual({
      side: "bottom",
      offset: null,
      spread: true,
    });
    expect(toastPlace(true, HEIGHT, { sheet: 469, urgent: null })).toEqual({
      side: "bottom",
      offset: 481,
      spread: false,
    });
    expect(toastPlace(true, HEIGHT, { sheet: 700, urgent: null }).side).toBe("top");
    expect(toastPlace(false, HEIGHT, { sheet: 469, urgent: null })).toEqual({
      side: "top",
      offset: null,
      spread: false,
    });
  });

  it("is under what is urgent, opening away from it, with or without a sheet", () => {
    for (const phone of [true, false])
      for (const sheet of [0, 469])
        expect(toastPlace(phone, HEIGHT, { sheet, urgent: SOS })).toMatchObject({
          side: "top",
          offset: SOS.bottom + 12,
        });
    expect(toastPlace(true, HEIGHT, { sheet: 0, urgent: SOS }).spread).toBe(true);
    expect(toastPlace(true, HEIGHT, { sheet: 469, urgent: SOS }).spread).toBe(false);
  });

  it("is above what is urgent when the sheet leaves no room between them", () => {
    expect(toastPlace(true, HEIGHT, { sheet: 540, urgent: SOS })).toEqual({
      side: "bottom",
      offset: HEIGHT - SOS.top + 12,
      spread: false,
    });
  });

  it("is on the sheet, not on a ringing call, when there is room for neither", () => {
    expect(toastPlace(true, HEIGHT, { sheet: 760, urgent: { top: 0, bottom: 84 } })).toMatchObject({
      side: "top",
      offset: 96,
    });
  });
});
