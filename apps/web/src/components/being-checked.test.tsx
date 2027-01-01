// @vitest-environment jsdom
import { common, create } from "@tokuly/api";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { OwnPicture } from "./being-checked";

/** What the server says of the picture once it is asked. */
let told = { withheld: false, asking: false };
const asked = vi.fn();
vi.mock("#/lib/withheld", () => ({
  useOwnPicture: () => ({ ...told, onError: asked }),
  useTakesLong: () => false,
}));
vi.mock("#/lib/use-translation", () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const image = create(common.ImageSchema, { assetId: "a1", url: "/a1.webp" });
let container: HTMLDivElement;
let root: Root;
beforeEach(() => {
  told = { withheld: false, asking: false };
  asked.mockClear();
  container = document.createElement("div");
  root = createRoot(container);
});
afterEach(() => act(() => root.unmount()));

const show = (src = "/a1.webp") =>
  act(() => root.render(<OwnPicture image={image} mine src={src} alt="そら" />));
const drawn = () => container.querySelector("img");
const fails = () => act(() => void drawn()?.dispatchEvent(new Event("error")));
const missing = () => container.querySelector('[data-testid="missing-picture"]');

it("has the kit's mark for a picture that does not load, and tries another one", () => {
  show();
  fails();
  expect(asked).toHaveBeenCalledTimes(1);
  expect(drawn()).toBeNull();
  expect(missing()?.getAttribute("aria-label")).toBe("そら");
  show("/a2.webp");
  expect(missing()).toBeNull();
  expect(drawn()?.getAttribute("src")).toBe("/a2.webp");
});

it("says nothing until it is known whether it is withheld, and reads it again once it is shown", () => {
  show();
  told = { withheld: false, asking: true };
  fails();
  expect(container.childElementCount).toBe(0);
  told = { withheld: true, asking: false };
  show();
  expect(container.querySelector('[data-testid="being-checked"]')).not.toBeNull();
  told = { withheld: false, asking: false };
  show();
  expect(missing()).toBeNull();
  expect(drawn()).not.toBeNull();
});
