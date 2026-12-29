// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Nothing } from "./nothing";
import { useCreate } from "./store";

vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<object>()),

  Link: ({ to, search, children }: { to: string; search?: object; children: React.ReactNode }) => (
    <a href={`${to}${search ? `?${new URLSearchParams(search as never)}` : ""}`}>{children}</a>
  ),
}));
vi.mock("#/features/engagement/action-tiles", () => ({
  linkTo: (path: string) => {
    const [to, query] = path.split("?");
    return { to, search: query && Object.fromEntries(new URLSearchParams(query)) };
  },
}));
vi.mock("#/lib/use-translation", () => ({
  useTranslation: () => ({ t: (key: string) => key, ready: true }),
}));
const openCompose = vi.hoisted(() => vi.fn());
vi.mock("#/features/notes", () => ({ openCompose }));

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let container: HTMLDivElement;
let root: Root;
beforeEach(() => {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  useCreate.setState({ pages: [], form: undefined, subject: {} });
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});
const show = (element: React.ReactNode) => act(async () => root.render(element));
const button = () => container.querySelector("button");

describe("an empty page of somebody who has just started", () => {
  it("says what will be here and links to where it is found", async () => {
    await show(<Nothing of="friends" />);
    expect(container.textContent).toContain("friends:list.empty");
    expect(container.querySelector("a")?.getAttribute("href")).toBe("/friends?tab=find");
    expect(button()).toBeNull();
  });

  it("opens the form of what one makes, with what the page is about", async () => {
    const here = { lat: 1, lng: 2 };
    useCreate.setState({ pages: [() => ({ here })] });
    await show(<Nothing of="stories" />);
    act(() => button()?.click());
    expect(useCreate.getState()).toMatchObject({ form: "story", subject: { here } });
  });

  it("opens the page's own form, and has no button without one", async () => {
    const circle = vi.fn<() => void>();
    await show(<Nothing of="circles" runs={{ circle: () => circle() }} />);
    act(() => button()?.click());
    expect(circle).toHaveBeenCalledTimes(1);
    await show(<Nothing of="circles" />);
    expect(button()).toBeNull();
  });

  it("has no button for what the viewer may not make here", async () => {
    await show(<Nothing of="threads" runs={{ thread: () => {} }} />);
    expect(button()).toBeNull();
  });
});
