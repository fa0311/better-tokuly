// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { create, federation } from "@tokuly/api";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ServersScreen } from "./servers-screen";

const { SUSPEND } = federation.InstancePolicy;
/** How many accounts are left to clear away, by what the server says next. */
let left: (bigint | undefined)[];
let asked: number;
vi.mock("#/lib/api", () => ({
  api: () => ({
    service: () => ({
      listInstances: async () => {
        const accountsToClear = left[Math.min(asked++, left.length - 1)];
        return create(federation.ListInstancesResponseSchema, {
          instances: [{ host: "a.example", policy: SUSPEND, accountsToClear }],
        });
      },
      listInstanceActions: async () => create(federation.ListInstanceActionsResponseSchema),
    }),
  }),
}));
vi.mock("#/lib/use-translation", () => ({
  useTranslation: () => ({
    t: (key: string, values?: object) => (values ? `${key} ${Object.values(values).join()}` : key),
    i18n: { language: "en" },
  }),
}));
vi.mock("#/components/identity", () => ({ useNameOf: () => () => "" }));
vi.mock("#/features/admin/console", () => ({
  ConsolePage: ({ children }: { children: React.ReactNode }) => children,
  Section: ({ children }: { children: React.ReactNode }) => children,
}));

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let container: HTMLDivElement;
let root: Root;
beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.useFakeTimers();
  asked = 0;
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.useRealTimers();
});

const clearing = () => container.querySelector('[data-testid="clearing"]')?.textContent;
const pass = (ms: number) => act(async () => vi.advanceTimersByTimeAsync(ms));
const show = async () => {
  await act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <ServersScreen />
      </QueryClientProvider>,
    ),
  );
  await pass(100);
};

it("a suspended server says how many accounts are left to clear away, until none is", async () => {
  left = [60_000n, 200n, 0n, undefined];
  await show();
  expect(clearing()).toBe("staff.clearing 60,000");
  await pass(2000);
  expect(clearing()).toBe("staff.clearing 200");
  // The last of it is no account: what was waiting to be sent there.
  await pass(2000);
  expect(clearing()).toBe("staff.clearing 0");
  await pass(2000);
  expect(clearing()).toBeUndefined();
  await pass(20_000);
  expect(asked).toBe(4);
});

it("a server of which nothing is being cleared away is not asked about again", async () => {
  left = [undefined];
  await show();
  await pass(20_000);
  expect([clearing(), asked]).toEqual([undefined, 1]);
});
