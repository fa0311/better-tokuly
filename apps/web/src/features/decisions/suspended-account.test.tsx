// @vitest-environment jsdom
import { timestampFromDate } from "@bufbuild/protobuf/wkt";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Code, ConnectError, create, identity } from "@tokuly/api";
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { SuspendedAccount } from "./suspended-account";

const service = vi.hoisted(() => ({
  requestAccountDeletion: vi.fn(),
  cancelAccountDeletion: vi.fn(async () => ({})),
}));
vi.mock("#/lib/api", () => ({ accountClient: () => service }));
vi.mock("./api", () => ({
  decisionClient: () => ({ listMyDecisions: async () => ({ decisions: [] }) }),
}));
vi.mock("#/lib/use-translation", () => ({
  useTranslation: () => ({
    t: (key: string, values?: { handle?: string }) =>
      values?.handle ? `${key} ${values.handle}` : key,
    i18n: { language: "ja", t: (key: string) => key, exists: () => true },
  }),
}));
vi.mock("#/components/auth-layout", () => ({
  AuthLayout: ({ children, after }: { children: ReactNode; after: ReactNode }) => (
    <main>
      {children}
      {after}
    </main>
  ),
}));

/** jsdom lays nothing out: what the page observes is told these heights. */
const observers = new Map<Element, ResizeObserverCallback>();
class Observer {
  constructor(private readonly tell: ResizeObserverCallback) {}
  observe(element: Element) {
    observers.set(element, this.tell);
  }
  disconnect() {
    for (const [element, tell] of observers) if (tell === this.tell) observers.delete(element);
  }
}
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true, ResizeObserver: Observer });
/** The deletion's card, of which only the height while the date is shown is followed. */
const laidOut = (height: number) =>
  act(async () => {
    for (const [element, tell] of observers)
      if (element.contains(scheduled()))
        tell([{ borderBoxSize: [{ blockSize: height }] }] as never, undefined as never);
  });
let root: Root;
beforeEach(() => {
  vi.clearAllMocks();
  observers.clear();
  root = createRoot(document.body.appendChild(document.createElement("div")));
});
afterEach(async () => {
  await act(async () => root.unmount());
  document.body.replaceChildren();
});

const show = (over: Partial<identity.AccountSuspended> = {}) =>
  act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <SuspendedAccount
          account={create(identity.AccountSuspendedSchema, {
            appealToken: "sealed",
            handle: "haru",
            hasPassword: true,
            ...over,
          })}
          onBack={() => {}}
        />
      </QueryClientProvider>,
    ),
  );
const button = (name: string) =>
  [...document.querySelectorAll("button")].find((each) => each.textContent === name);
const press = (name: string) => act(async () => button(name)!.click());
const until = (met: () => void) => act(() => vi.waitFor(met));
const type = (label: string, text: string) =>
  act(async () => {
    const named = [...document.querySelectorAll("label")].find((each) =>
      each.textContent?.startsWith(label),
    );
    const input = named!.control as HTMLInputElement;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, text);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
const scheduled = () => document.querySelector("[data-testid=deletion-scheduled]");

it("asks for the deletion with its token, shows the date in place of the button, and takes it back", async () => {
  await show();
  await until(() => expect(button("deletion.start")).toBeDefined());
  await press("deletion.start");
  await type("account.password.current", "secret pass");
  // Both: the password, and the handle of this account.
  expect(button("deletion.confirm")!.disabled).toBe(true);
  await type("deletion.typeHandle haru", "@Haru");
  service.requestAccountDeletion.mockRejectedValueOnce(
    new ConnectError("", Code.Unauthenticated, { "x-tokuly-error": "INVALID_CREDENTIALS" }),
  );
  await press("deletion.confirm");
  await until(() => expect(service.requestAccountDeletion).toHaveBeenCalledOnce());
  await until(() => expect(document.body.textContent).toContain("errors.INVALID_CREDENTIALS"));
  expect(scheduled()).toBeNull();

  const deletionScheduledAt = timestampFromDate(new Date(Date.now() + 30 * 86_400_000));
  service.requestAccountDeletion.mockResolvedValueOnce({ deletionScheduledAt });
  await type("account.password.current", "right pass");
  await press("deletion.confirm");
  await until(() => expect(scheduled()).not.toBeNull());
  expect(service.requestAccountDeletion).toHaveBeenLastCalledWith({
    appealToken: "sealed",
    currentPassword: "right pass",
    reason: "",
  });
  expect(button("deletion.start")).toBeUndefined();

  await press("deletion.cancel");
  await until(() => expect(button("deletion.start")).toBeDefined());
  expect(service.cancelAccountDeletion).toHaveBeenCalledWith({ appealToken: "sealed" });
});

it("keeps the height the card had with its date once the deletion is taken back", async () => {
  await show({ deletionScheduledAt: timestampFromDate(new Date(Date.now() + 12 * 86_400_000)) });
  await until(() => expect(scheduled()).not.toBeNull());
  const card = scheduled()!.closest("section")!.parentElement!;
  await laidOut(264);
  // Another width, and its words on more lines: the last one counts.
  await laidOut(288);
  expect(card.style.minHeight).toBe("");
  await press("deletion.cancel");
  await until(() => expect(button("deletion.start")).toBeDefined());
  expect(card.contains(button("deletion.start")!)).toBe(true);
  expect(card.style.minHeight).toBe("288px");
});

it("shows the date of a deletion that was asked for before, and asks no password of an account without one", async () => {
  await show({ deletionScheduledAt: timestampFromDate(new Date(Date.now() + 12 * 86_400_000)) });
  await until(() => expect(scheduled()).not.toBeNull());
  await press("deletion.cancel");
  await until(() => expect(button("deletion.start")).toBeDefined());

  await act(async () => root.render(null));
  await show({ hasPassword: false });
  await until(() => expect(button("deletion.start")).toBeDefined());
  await press("deletion.start");
  expect(document.querySelector("input[type=password]")).toBeNull();
});
