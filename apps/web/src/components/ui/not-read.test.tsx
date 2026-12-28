// @vitest-environment jsdom
import { Code, ConnectError } from "@tokuly/api";
import type { FirstRead } from "@tokuly/core/query";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { NotRead } from "./not-read";

vi.mock("#/lib/use-translation", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock("#/lib/errors", () => ({ errorMessage: () => "what went wrong" }));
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

it("of several reads asks again for those that failed", () => {
  const [good, bad] = [read(), failed(Code.Unavailable)];
  show([good, bad]);
  act(() => host.querySelector("button")?.click());
  expect(good.refetch).not.toHaveBeenCalled();
  expect(bad.refetch).toHaveBeenCalledTimes(1);
});
