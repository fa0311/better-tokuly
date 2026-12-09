// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { focusOnOpen } from "./focus";

function device({ touch, tapped }: { touch: boolean; tapped: boolean }) {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: touch && query.includes("coarse") }));
  Object.defineProperty(navigator, "userActivation", {
    configurable: true,
    value: { isActive: tapped, hasBeenActive: tapped },
  });
}

function field(): HTMLInputElement & { focus: ReturnType<typeof vi.fn> } {
  const input = document.createElement("input");
  const focus = vi.fn();
  input.focus = focus;
  return input as HTMLInputElement & { focus: typeof focus };
}

afterEach(() => vi.unstubAllGlobals());

describe("focusOnOpen", () => {
  it("focuses without scrolling where a keyboard is at hand", () => {
    device({ touch: false, tapped: false });
    const input = field();
    focusOnOpen(input);
    expect(input.focus).toHaveBeenCalledWith({ preventScroll: true });
  });

  it("leaves the keyboard down on a touch screen that opened the page by itself", () => {
    device({ touch: true, tapped: false });
    const input = field();
    focusOnOpen(input);
    expect(input.focus).not.toHaveBeenCalled();
  });

  it("focuses on a touch screen right after a tap opened the field", () => {
    device({ touch: true, tapped: true });
    const input = field();
    focusOnOpen(input);
    expect(input.focus).toHaveBeenCalledWith({ preventScroll: true });
  });

  it("does nothing for a field that is gone", () => {
    device({ touch: false, tapped: false });
    expect(() => focusOnOpen(null)).not.toThrow();
  });
});
