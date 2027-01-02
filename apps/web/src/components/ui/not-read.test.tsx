// @vitest-environment jsdom
import { Code, ConnectError } from "@tokuly/api";
import type { FirstRead } from "@tokuly/core/query";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Held } from "./held";
import { NotRead } from "./not-read";

const device = { offline: false };
vi.mock("#/lib/use-translation", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock("#/lib/errors", () => ({
  useErrorWords: () => ({ message: () => "what went wrong", offline: () => device.offline }),
}));
vi.mock("#/components/adults-rating", () => ({ AdultsRating: () => null }));

let root: Root;
let host: HTMLElement;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  host = document.body.appendChild(document.createElement("div"));
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});

const read = (state: Partial<FirstRead> = {}) => ({
  isPending: false,
  isLoadingError: false,
  error: null,
  isFetching: false,
  refetch: vi.fn(),
  ...state,
});
const failed = (code: Code) => read({ isLoadingError: true, error: new ConnectError("no", code) });
const show = (query: FirstRead | FirstRead[], compact = false) =>
  act(() => root.render(<NotRead query={query} compact={compact} loading={<i>skeleton</i>} />));

it("shows the skeleton while the read is on its way", () => {
  show(read({ isPending: true }));
  expect(host.textContent).toBe("skeleton");
});

it("shows nothing meanwhile where the place has said so, and a spinner where it has said nothing", () => {
  act(() => root.render(<NotRead query={read({ isPending: true })} loading={null} />));
  expect(host.innerHTML).toBe("");
  act(() => root.render(<NotRead query={read({ isPending: true })} />));
  expect(host.querySelector("[aria-busy]")).not.toBeNull();
});

it.each([false, true])(
  "says that it comes by itself when only the network is away (compact: %s)",
  (compact) => {
    device.offline = true;
    show(failed(Code.Unavailable), compact);
    expect(host.textContent).toContain("state.offlineBody");
    device.offline = false;
    show(failed(Code.Unavailable), compact);
    expect(host.textContent).not.toContain("state.offlineBody");
  },
);

it.each([false, true])("says what went wrong and asks again (compact: %s)", (compact) => {
  const query = failed(Code.Unavailable);
  show(query, compact);
  expect(host.querySelector('[role="alert"]')?.textContent).toContain("what went wrong");
  act(() => host.querySelector("button")?.click());
  expect(query.refetch).toHaveBeenCalledTimes(1);
});

it.each([Code.NotFound, Code.PermissionDenied])(
  "says that it is gone, not that it failed",
  (code) => {
    show(failed(code));
    expect(host.querySelector('[data-testid="gone"]')?.textContent).toContain("state.gone");
    expect(host.querySelector("button")).toBeNull();
  },
);

it.each([
  ["REMOVED_FROM_GROUP", Code.PermissionDenied, "what went wrong"],
  ["FOLLOW_LIST_PRIVATE", Code.PermissionDenied, "what went wrong"],
  ["INVITE_INVALID", Code.NotFound, "what went wrong"],
  ["FORBIDDEN", Code.PermissionDenied, "state.gone"],
  ["NOTE_NOT_FOUND", Code.NotFound, "state.gone"],
])("tells why it is not there when the server did: %s", (reason, code, words) => {
  const error = new ConnectError("no", code, new Headers({ "x-tokuly-error": reason }));
  show(read({ isLoadingError: true, error }));
  expect(host.textContent).toContain(words);
  expect(host.querySelector("button")).toBeNull();
});

it("of several reads asks again for those that failed", () => {
  const [good, bad] = [read(), failed(Code.Unavailable)];
  show([good, bad]);
  act(() => host.querySelector("button")?.click());
  expect(good.refetch).not.toHaveBeenCalled();
  expect(bad.refetch).toHaveBeenCalledTimes(1);
});

describe("in a column that fills from the top down", () => {
  // The rule of `look.css`, which jsdom is not given.
  const HIDDEN = ".fills-down :is([data-held], :has([data-held]:not([data-room] *))) ~ *";
  const column = (query: FirstRead, compact: boolean, skeleton = <Held>skeleton</Held>) =>
    act(() =>
      root.render(
        <div className="fills-down">
          <div>
            <NotRead query={query} compact={compact} loading={skeleton} />
          </div>
          <p>under</p>
        </div>,
      ),
    );
  const hidden = () => [...host.querySelectorAll(HIDDEN)].map((element) => element.textContent);

  it.each([true, false])(
    "holds back what is under a failed read while it is read again, and keeps the failure (compact: %s)",
    (compact) => {
      const query = failed(Code.Unavailable);
      column(query, compact);
      expect(hidden()).toEqual([]);
      const button = host.querySelector("button");
      column({ ...query, isFetching: true }, compact);
      expect(hidden()).toEqual(["under"]);
      // The very button that was pressed, not another in its place.
      expect(host.querySelector("button")).toBe(button);
      column(query, compact);
      expect(hidden()).toEqual([]);
    },
  );

  it("holds nothing back where the first read did not", () => {
    column({ ...failed(Code.Unavailable), isFetching: true }, true, <i>skeleton</i>);
    expect(hidden()).toEqual([]);
  });
});
