// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { LoadMore, type PagedQuery } from "./load-more";

vi.mock("#/lib/use-translation", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

let root: Root;
let host: HTMLElement;
const fetchNextPage = vi.fn();

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  // The end of the list is always in view here.
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(private readonly seen: (entries: { isIntersecting: boolean }[]) => void) {}
      observe() {
        this.seen([{ isIntersecting: true }]);
      }
      disconnect() {}
    },
  );
  host = document.body.appendChild(document.createElement("div"));
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  fetchNextPage.mockClear();
  vi.unstubAllGlobals();
});

const show = (query: Partial<PagedQuery>) =>
  act(() =>
    root.render(
      <LoadMore
        query={{ hasNextPage: true, isFetchingNextPage: false, fetchNextPage, ...query }}
      />,
    ),
  );

it("asks for the next page as its end comes into view", () => {
  show({});
  expect(fetchNextPage).toHaveBeenCalledTimes(1);
});

it("a page that failed is asked for again by the person only", () => {
  show({ isFetchNextPageError: true });
  expect(fetchNextPage).not.toHaveBeenCalled();
  expect(host.textContent).toContain("state.moreFailed");
  act(() => host.querySelector("button")?.click());
  expect(fetchNextPage).toHaveBeenCalledTimes(1);
});

it("keeps the button, busy, while the page that failed is asked for again", () => {
  show({ isFetchNextPageError: true });
  const button = host.querySelector("button");
  expect(button?.getAttribute("aria-busy")).toBeNull();
  show({ isFetchNextPageError: true, isFetchingNextPage: true });
  expect(host.textContent).toContain("state.moreFailed");
  expect(host.querySelector("button")).toBe(button);
  expect(button?.getAttribute("aria-busy")).toBe("true");
  expect(button?.disabled).toBe(false);
  // The page is there: the place under the rows is the list's end again.
  show({});
  expect(host.textContent).toBe("");
});
