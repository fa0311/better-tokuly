// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { create, notes } from "@tokuly/api";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { AntennaEditor } from "./antennas-editor";

const createAntenna = vi.hoisted(() => vi.fn());
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<object>()),
  useNavigate: () => () => {},
}));
vi.mock("sonner", () => ({ toast: { success: () => {}, error: () => {} } }));
vi.mock("#/lib/use-translation", async () => {
  const { default: i18n } = await import("#/lib/i18n");
  return { useTranslation: () => ({ t: (key: string) => key, i18n }) };
});
vi.mock("./lists-api", () => ({
  antennaClient: () => ({ createAntenna }),
  useLists: () => ({ data: [] }),
}));

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let host: HTMLDivElement;
let root: Root;
beforeEach(() => {
  createAntenna.mockReset();
  createAntenna.mockResolvedValue({ antenna: create(notes.AntennaSchema, { id: "a1" }) });
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

const type = (name: string, text: string) =>
  act(() => {
    const input = document.querySelector<HTMLInputElement>(`input[name="${name}"]`)!;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, text);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
const submit = () =>
  act(async () => {
    document
      .querySelector("form")!
      .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    await new Promise((resolve) => setTimeout(resolve, 50));
  });

it("lets an antenna go once its missing keyword is typed", async () => {
  act(() =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <AntennaEditor open onOpenChange={() => {}} />
      </QueryClientProvider>,
    ),
  );
  type("name", "ねこ");
  await submit();
  expect(document.body.textContent).toContain("antennaEditor.needKeyword");
  expect(createAntenna).not.toHaveBeenCalled();

  type("groups[0]", "ねこ カフェ");
  expect(document.body.textContent).not.toContain("antennaEditor.needKeyword");
  await submit();
  expect(createAntenna).toHaveBeenCalledTimes(1);
});
