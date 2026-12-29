// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { type LineAction, LineMenus, MessageLine } from "./line";

vi.mock("#/lib/use-translation", () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: "ja" } }),
}));

interface Said {
  id: string;
  pinned?: boolean;
  mayEdit?: boolean;
  reacted?: boolean;
}

const picked = vi.fn();
let root: Root;

/** A room that draws its messages in lines of its own order, as a list that uses its rows again does. */
function Room({ said }: { said: readonly Said[] }) {
  const entry = (key: LineAction["key"], id: string): LineAction => ({
    key,
    onSelect: () => picked(`${key} ${id}`),
  });
  return (
    <LineMenus holds={(id) => said.some((message) => message.id === id)}>
      {said.map(({ id, pinned, mayEdit, reacted }, place) => (
        <MessageLine
          key={place}
          look="post"
          menuId={id}
          menuTitle={id}
          menuLabel={`menu ${id}`}
          actions={[
            entry("delete", id),
            entry(pinned ? "unpin" : "pin", id),
            ...(mayEdit ? [entry("edit", id)] : []),
            ...(reacted ? [entry("reactions", id)] : []),
            entry("reply", id),
          ]}
        >
          {id}
        </MessageLine>
      ))}
    </LineMenus>
  );
}

const draw = (said: readonly Said[]) => act(async () => root.render(<Room said={said} />));
const items = () => [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')];
const entries = () =>
  items().map(
    (item) =>
      `${item.textContent?.replace("actions.", "")}${item.matches(':disabled, [aria-disabled="true"]') ? " off" : ""}`,
  );
const button = (id: string) =>
  document.querySelector<HTMLElement>(`button[aria-label="menu ${id}"]`) as HTMLElement;
const press = (element: HTMLElement | undefined) => act(async () => element?.click());

/** At the width of a phone and of a desk: a sheet and a list are two trees. */
for (const wide of [false, true]) {
  const form = wide ? "a list" : "a sheet";

  const opened = async (said: readonly Said[]) => {
    vi.stubGlobal("matchMedia", () => ({
      matches: wide,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    await draw(said);
    await press(button("a"));
  };

  it(`says in ${form} what an entry does now, and nothing changes its place`, async () => {
    await opened([{ id: "a", mayEdit: true }]);
    expect(entries()).toEqual(["reply", "edit", "pin", "delete"]);
    const before = items();

    await draw([{ id: "a", pinned: true, reacted: true }]);
    expect(entries()).toEqual(["reply", "edit off", "unpin", "delete"]);
    // Turned where it stands: not one that left and another that came.
    expect(items()).toEqual(before);

    await press(items()[2]);
    expect(picked).toHaveBeenCalledWith("unpin a");
  });

  it(`stays in ${form} with its message when the line draws another one`, async () => {
    await opened([{ id: "a" }]);
    await draw([{ id: "b", pinned: true }, { id: "a" }]);
    expect(entries()).toEqual(["reply", "pin", "delete"]);
    await press(items()[1]);
    expect(picked).toHaveBeenCalledWith("pin a");
  });

  it(`stays open as ${form} over a message that is gone, and says so`, async () => {
    await opened([{ id: "a" }, { id: "b" }]);
    expect(document.body.textContent).not.toContain("gone");
    await draw([{ id: "b" }]);
    expect(entries()).toEqual(["reply off", "pin off", "delete off"]);
    expect(document.body.textContent).toContain("gone");
  });
}

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  picked.mockClear();
  const box = document.createElement("div");
  document.body.append(box);
  root = createRoot(box);
});

afterEach(async () => {
  await act(async () => root.unmount());
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});
