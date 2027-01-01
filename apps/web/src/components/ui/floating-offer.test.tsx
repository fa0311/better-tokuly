// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { useCardPlace, useToastCompany } from "#/lib/toast-room";
import { FloatingOffer } from "./floating-offer";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const HEIGHT = 800;

/** A header down to 64 px, and `tabs` down to there. */
function Page({
  tabs,
  card,
  offer,
  toasts = 0,
}: {
  tabs: number;
  card: boolean;
  offer: boolean;
  toasts?: number;
}) {
  useToastCompany(toasts);
  const place = useCardPlace(card ? 1 : undefined, true);
  return (
    <>
      <div data-page-header="" data-box={`0 64`} />
      {tabs > 0 && <div role="tablist" data-box={`64 ${tabs}`} />}
      {place && <p>{`card at ${place.top}`}</p>}
      {offer && (
        <FloatingOffer label="offer" dismissLabel="no" onDismiss={() => {}} data-testid="offer">
          turn it on
        </FloatingOffer>
      )}
    </>
  );
}

/** Draws a `Page`, and says what is on it. */
function drawn() {
  vi.stubGlobal("innerHeight", HEIGHT);
  vi.stubGlobal("innerWidth", 360);
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  Element.prototype.getAnimations = () => [];
  Element.prototype.getBoundingClientRect = function (this: Element) {
    const [top = 0, bottom = 0] = this.matches("aside")
      ? [530, HEIGHT]
      : (this.getAttribute("data-box") ?? "").split(" ").map(Number);
    return new DOMRect(0, top, 360, bottom - top);
  };
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  const shown = async (page: Parameters<typeof Page>[0]) => {
    await act(async () => root.render(<Page {...page} />));
    return {
      card: container.querySelector("p")?.textContent,
      offer: container.querySelector("[data-testid=offer]") !== null,
    };
  };
  const done = () => {
    act(() => root.unmount());
    vi.unstubAllGlobals();
  };
  return { shown, done };
}

it("an offer waits until the toasts have gone, and stays while others come", async () => {
  const { shown, done } = drawn();
  const offered = { tabs: 0, card: false, offer: true };
  await shown({ ...offered, offer: false, toasts: 2 });
  expect(await shown({ ...offered, toasts: 2 })).toEqual({ offer: false });
  expect(await shown({ ...offered, toasts: 1 })).toEqual({ offer: false });
  expect(await shown({ ...offered, toasts: 0 })).toEqual({ offer: true });
  expect(await shown({ ...offered, toasts: 1 })).toEqual({ offer: true });
  await shown({ ...offered, toasts: 0 });
  done();
});

it("a celebration's card and an offer give way to whichever was there first", async () => {
  const { shown, done } = drawn();
  // The offer is there: the card waits until it is answered.
  expect(await shown({ tabs: 108, card: false, offer: true })).toEqual({ offer: true });
  expect(await shown({ tabs: 108, card: true, offer: true })).toEqual({ offer: true });
  expect(await shown({ tabs: 108, card: true, offer: false })).toEqual({
    card: "card at 120",
    offer: false,
  });
  // The card is there: the offer waits until it has gone, and the card stays where it is.
  expect(await shown({ tabs: 108, card: true, offer: true })).toEqual({
    card: "card at 120",
    offer: false,
  });
  expect(await shown({ tabs: 108, card: false, offer: true })).toEqual({ offer: true });

  // Or until the page is one with room for both.
  expect(await shown({ tabs: 108, card: true, offer: true })).toEqual({ offer: true });
  expect(await shown({ tabs: 0, card: true, offer: true })).toEqual({
    card: "card at 80",
    offer: true,
  });
  done();
});
