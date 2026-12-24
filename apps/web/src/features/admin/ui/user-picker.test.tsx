// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { admin, create } from "@tokuly/api";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { UserPicker } from "./user-picker";

const accounts = ["sora", "umi"].map((handle) =>
  create(admin.AdminUserSchema, { user: { id: `id-${handle}`, handle, displayName: handle } }),
);

vi.mock("../api", () => ({
  userAdminClient: () => ({ searchUsers: async () => ({ users: accounts }) }),
}));
vi.mock("#/lib/use-translation", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let container: HTMLDivElement;
let root: Root;
let picked: string[];
beforeEach(async () => {
  vi.useFakeTimers();
  picked = [];
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  const client = new QueryClient();
  await act(async () =>
    root.render(
      <QueryClientProvider client={client}>
        <UserPicker label="who" onPick={(account) => picked.push(account.user?.id ?? "")} />
      </QueryClientProvider>,
    ),
  );
  await act(async () => field().focus());
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.useRealTimers();
});

const field = () => container.querySelector("input") as HTMLInputElement;
const options = () => [...container.querySelectorAll('[role="option"]')];
/** The option drawn as the one Enter picks. */
const marked = () => options().findIndex((option) => option.hasAttribute("data-highlighted"));

/** Types into the field; the server answers a moment after the last key. */
async function type(text: string) {
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(field(), text);
    field().dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText" }));
  });
  await act(async () => vi.advanceTimersByTimeAsync(300));
  await act(async () => vi.advanceTimersByTimeAsync(300));
  expect(options()).toHaveLength(2);
}
const press = (key: string) =>
  act(async () => {
    field().dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
  });

it("picks the first account with Enter", async () => {
  await type("so");
  expect(marked()).toBe(0);
  await press("Enter");
  expect(picked).toEqual(["id-sora"]);
});

it("picks the first account after the list was closed and opened again by typing", async () => {
  await type("so");
  await press("Escape");
  expect(options()).toHaveLength(0);
  await type("sor");
  expect(marked()).toBe(0);
  await press("Enter");
  expect(picked).toEqual(["id-sora"]);
});

it("picks the account walked to, and nobody while the list is closed", async () => {
  await type("so");
  await press("ArrowDown");
  expect(marked()).toBe(1);
  await press("Escape");
  await press("Enter");
  expect(picked).toEqual([]);
  await type("sor");
  await press("ArrowDown");
  await press("Enter");
  expect(picked).toEqual(["id-umi"]);
});
