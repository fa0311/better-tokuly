// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { Toaster, toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Toaster as OurToaster } from "./toaster";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let container: HTMLDivElement;
let root: Root;

const wait = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
/** The toasts that stay, and what their buttons say. */
const shown = () =>
  [...container.querySelectorAll('[data-sonner-toast][data-removed="false"]')].map((element) => [
    element.querySelector("[data-title]")?.textContent,
    element.querySelector("[data-button]")?.textContent,
  ]);
const press = () => act(async () => container.querySelector<HTMLElement>("[data-action]")?.click());

beforeEach(async () => {
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  await act(async () => root.render(<Toaster />));
});

afterEach(async () => {
  await act(async () => void toast.dismiss());
  await wait(1000);
  act(() => root.unmount());
  container.remove();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

// The patch of `sonner`: a toast on its way out is not called back.
describe("a toast said under the id of one whose button was pressed", () => {
  it.each([
    ["as the button is pressed", 0],
    ["while that one leaves", 60],
    ["once it is gone", 600],
  ])("shows and stays: said %s", async (_when, after) => {
    const again = () => toast.success("戻したよ", { id: "one" });
    toast("消したよ", {
      id: "one",
      action: { label: "戻す", onClick: () => (after ? void setTimeout(again, after) : again()) },
    });
    await wait(500);
    expect(shown()).toEqual([["消したよ", "戻す"]]);
    await press();
    await wait(1500);
    expect(shown()).toEqual([["戻したよ", undefined]]);
  });

  it("can be tried again and again", async () => {
    let tries = 0;
    const attempt = () => {
      toast.error(`だめだった${++tries}`, {
        id: "one",
        action: { label: "もう一度", onClick: attempt },
      });
    };
    attempt();
    for (const time of [1, 2, 3]) {
      await wait(1000);
      expect(shown()).toEqual([[`だめだった${time}`, "もう一度"]]);
      await press();
    }
  });
});

it("a toast said again while it is dismissed shows and stays", async () => {
  toast("つながらない", { id: "one" });
  await wait(500);
  toast.dismiss("one");
  await wait(80);
  toast("つながったよ", { id: "one" });
  await wait(1000);
  expect(shown()).toEqual([["つながったよ", undefined]]);
});

it("a button may keep its toast, which is then the one that is said again", async () => {
  toast("消したよ", {
    id: "one",
    action: { label: "戻す", onClick: (event) => event.preventDefault() },
  });
  await wait(500);
  const before = container.querySelector("[data-sonner-toast]");
  await press();
  await wait(500);
  toast("まだだよ", { id: "one" });
  await wait(100);
  expect(shown()).toEqual([["まだだよ", "戻す"]]);
  expect(container.querySelector("[data-sonner-toast]")).toBe(before);
});

it("toasts run out again once the one under a resting pointer is gone, which never says that it was left", async () => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  await act(async () => root.render(<OurToaster />));
  toast("いく", { id: "goes" });
  await wait(500);
  toast("のこる");
  toast("これも");
  await wait(500);
  const point = (at: Element) =>
    act(async () => void at.dispatchEvent(new MouseEvent("mouseover", { bubbles: true })));
  await point(container.querySelector("[data-sonner-toast]:last-child")!);
  await wait(6000);
  expect(shown()).toHaveLength(3);
  await act(async () => void toast.dismiss("goes"));
  await wait(6000);
  expect(shown()).toHaveLength(2);
  // What the browser says by itself then: what lies under the pointer now.
  await point(document.body);
  await wait(6000);
  expect(shown()).toEqual([]);
});

// The patch of `sonner`: whoever sends a pressed toast away, it goes once the press is over.
describe("a toast that is pressed as it is sent away", () => {
  const send = (at: EventTarget, type: string, init?: PointerEventInit) =>
    act(async () => void at.dispatchEvent(new PointerEvent(type, { bubbles: true, ...init })));
  const pressed = async () => {
    toast.loading("まってね", { id: "one" });
    await wait(500);
    await send(container.querySelector("[data-sonner-toast]")!, "pointerdown", { pointerId: 2 });
  };
  const stays = [["まってね", undefined]];

  it.each([
    ["alone", () => toast.dismiss("one")],
    ["with every other", () => toast.dismiss()],
  ])("stays as it is until the click: sent %s", async (_how, sendAway) => {
    await pressed();
    await act(async () => void sendAway());
    await wait(3000);
    expect(shown()).toEqual(stays);
    expect(toast.getToasts()).toHaveLength(1);
    // Another finger's is not the end of this press.
    await send(window, "pointerup", { pointerId: 3 });
    await wait(500);
    expect(shown()).toEqual(stays);
    await send(window, "pointerup", { pointerId: 2 });
    expect(shown()).toEqual(stays);
    await send(window, "click");
    await wait(50);
    expect(shown()).toEqual([]);
  });

  it.each<[string, () => EventTarget, string]>([
    ["the finger is up and no click comes", () => window, "pointerup"],
    ["the browser takes the press over", () => window, "pointercancel"],
    ["the page is hidden", () => document, "visibilitychange"],
    ["the window is left", () => window, "blur"],
  ])("goes when %s", async (_when, at, type) => {
    await pressed();
    await act(async () => void toast.dismiss("one"));
    await wait(3000);
    expect(shown()).toEqual(stays);
    await send(at(), type, { pointerId: 2 });
    await wait(200);
    expect(shown()).toEqual([]);
  });

  it("stays for good when it is said again meanwhile", async () => {
    await pressed();
    await act(async () => void toast.dismiss("one"));
    await act(async () => void toast.loading("まだだよ", { id: "one" }));
    await send(window, "click");
    await wait(1000);
    expect(shown()).toEqual([["まだだよ", undefined]]);
  });
});

// The patch of `sonner`: one place for the list, and in it a stack for each `startOfNext`.
it("a toast that hangs further down is a stack of its own, and moves none that shows", async () => {
  let start = 0;
  await act(async () => root.render(<Toaster position="top-center" startOfNext={() => start} />));
  const places = () =>
    [...container.querySelectorAll<HTMLElement>("[data-sonner-toast]")].map((element) => [
      element.querySelector("[data-title]")?.textContent,
      element.style.top,
      element.dataset.front,
      element.style.getPropertyValue("--toasts-before"),
    ]);
  toast("さきに");
  await wait(500);
  start = 90;
  toast("あとで");
  await wait(500);
  expect(places()).toEqual([
    ["あとで", "90px", "true", "0"],
    ["さきに", "", "true", "0"],
  ]);
  toast("もうひとつ");
  await wait(500);
  expect(places()).toEqual([
    ["もうひとつ", "90px", "true", "0"],
    ["あとで", "90px", "false", "1"],
    ["さきに", "", "true", "0"],
  ]);
  // What is said under its id is still that one, where it is.
  start = 200;
  toast("かわったよ", { id: toast("さいご") });
  await wait(5000);
  expect(places()).toEqual([]);
});

// WebKit marks text with the very move it has just told of, and a toast whose words are marked is not swiped.
it("a toast marks no text from the first move of a press on", async () => {
  vi.stubGlobal("PointerEvent", MouseEvent);
  toast("コピーしたよ");
  await wait(500);
  const [shown] = container.querySelectorAll<HTMLElement>("[data-sonner-toast]");
  if (!shown) throw new Error("no toast");
  shown.setPointerCapture = () => {};
  const at = (type: string, clientY: number) =>
    shown.dispatchEvent(new MouseEvent(type, { bubbles: true, clientX: 40, clientY }));
  await act(async () => void at("pointerdown", 20));
  // A press that stays where it is is no swipe yet.
  act(() => void at("pointermove", 20));
  expect(shown.dataset.swiped).toBe("false");
  // Not in `act`, which would draw it in any case: as the event is over it is drawn.
  at("pointermove", 21);
  expect(shown.dataset.swiped).toBe("true");
  await act(async () => void at("pointerup", 21));
  expect(shown.dataset.swiped).toBe("false");
});
