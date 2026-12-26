import { describe, expect, it } from "vitest";
import { resolveTarget } from "./target";

const ORIGIN = "https://tokuly.example";
const resolve = (path: string) => resolveTarget(path, ORIGIN);

describe("notification targets", () => {
  it("keeps a path inside the app, with its search and hash", () => {
    expect(resolve("/chat/42")).toEqual({ type: "internal", href: "/chat/42" });
    expect(resolve("/u/alice?tab=notes#top")).toEqual({
      type: "internal",
      href: "/u/alice?tab=notes#top",
    });
    expect(resolve("  /map/ ")).toEqual({ type: "internal", href: "/map" });
  });

  it("knows the app's server by either spelling of a Japanese name", () => {
    for (const host of ["とくりー.ゆき.com", "xn--y8j6b9ett.xn--w8j2f.com."])
      expect(
        resolveTarget(`https://${host}/chat/1`, "https://xn--y8j6b9ett.xn--w8j2f.com"),
      ).toEqual({
        type: "internal",
        href: "/chat/1",
      });
  });

  it("treats a full URL of the app's server as a path", () => {
    expect(resolve("https://tokuly.example/watch/7?t=30")).toEqual({
      type: "internal",
      href: "/watch/7?t=30",
    });
    expect(resolveTarget("http://10.0.2.2/chat/1", "http://10.0.2.2/")).toEqual({
      type: "internal",
      href: "/chat/1",
    });
  });

  it("recognizes links that leave the server, and refuses other schemes", () => {
    expect(resolve("https://example.com/news")).toEqual({
      type: "external",
      url: "https://example.com/news",
    });
    expect(resolve("javascript:alert(1)")).toBeNull();
    expect(resolve("   ")).toBeNull();
  });
});
