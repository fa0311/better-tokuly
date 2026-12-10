// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { isEmbedded, tellApp } from "./embedded";

type Bridged = { ReactNativeWebView?: { postMessage(message: string): void } };

afterEach(() => {
  delete (window as Bridged).ReactNativeWebView;
});

describe("the page inside the app's web screen", () => {
  it("is a browser page without the app's bridge, and tells nobody", () => {
    expect(isEmbedded()).toBe(false);
    expect(() => tellApp({ type: "ready" })).not.toThrow();
  });

  it("knows the app by its bridge and tells it the page's name as data", () => {
    const postMessage = vi.fn();
    (window as Bridged).ReactNativeWebView = { postMessage };
    expect(isEmbedded()).toBe(true);
    tellApp({ type: "title", title: "Appearance" });
    expect(postMessage).toHaveBeenCalledWith('{"type":"title","title":"Appearance"}');
  });
});
