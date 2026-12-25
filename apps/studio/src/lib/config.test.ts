import { describe, expect, it, vi } from "vitest";
import { onServer, SERVER_URL } from "./config";

const SPELLINGS = [
  "とくりー.example",
  "xn--y8j6b9ett.example",
  "XN--Y8J6B9ETT.Example",
  "とくりー.example.",
];

describe("onServer", () => {
  it("takes the chosen server's pages", () => {
    expect(onServer(`${SERVER_URL}/overlay/abc`)).toBe(true);
  });

  it("takes them however the server's name is spelled", async () => {
    for (const own of SPELLINGS) {
      vi.stubEnv("VITE_TOKULY_URL", `https://${own}`);
      vi.resetModules();
      const config = await import("./config");
      for (const page of SPELLINGS)
        expect(config.onServer(`https://${page}/overlay/abc`), `${page} on ${own}`).toBe(true);
      expect(config.onServer("https://とくりー.example.elsewhere.example/")).toBe(false);
      expect(config.onServer("http://とくりー.example/overlay/abc")).toBe(false);
    }
    vi.unstubAllEnvs();
  });

  it("refuses another origin, even one that starts the same", () => {
    expect(onServer("https://elsewhere.example/overlay/abc")).toBe(false);
    expect(onServer(`${SERVER_URL}.elsewhere.example/overlay/abc`)).toBe(false);
  });

  it("refuses what is not a URL", () => {
    expect(onServer("")).toBe(false);
    expect(onServer("/overlay/abc")).toBe(false);
  });
});
