// @vitest-environment jsdom
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useMissingWords, WithWords } from "./words";

let root: Root;
let place: HTMLElement;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  place = document.createElement("div");
  root = createRoot(place);
});
afterEach(() => {
  act(() => root.unmount());
  vi.unstubAllGlobals();
});

const show = (page: ReactNode) => act(() => root.render(<WithWords>{page}</WithWords>));
const inSight = () => place.querySelector("p")?.closest(".invisible") === null;

function Part({ missing = false }: { missing?: boolean }) {
  useMissingWords(missing);
  return <p />;
}

it("keeps a page out of sight until its words are there", () => {
  show(<Part missing />);
  expect(inSight()).toBe(false);
  show(<Part />);
  expect(inSight()).toBe(true);
});

it("waits on when a part gives its place to one that has no words yet either", () => {
  show(<Part key="skeleton" missing />);
  show(<Part key="form" missing />);
  expect(inSight()).toBe(false);
  show(<Part key="form" />);
  expect(inSight()).toBe(true);
});
