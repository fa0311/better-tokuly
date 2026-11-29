import { describe, expect, it } from "vitest";
import { keptServer } from "./index";

describe("keptServer", () => {
  it("takes back an origin that passes the checks it was chosen with", () => {
    expect(keptServer("https://tokuly.example", { allowLocalHttp: false })).toBe(
      "https://tokuly.example",
    );
    expect(keptServer("http://localhost:3000", { allowLocalHttp: true })).toBe(
      "http://localhost:3000",
    );
  });

  it("takes nothing else: the person chooses a server again", () => {
    for (const value of [
      null,
      "",
      "http://tokuly.example",
      "http://localhost:3000",
      "https://tokuly.example/api",
      "https://user:pw@tokuly.example",
      "tokuly.example",
      "javascript:alert(1)",
      "https://tokuly.example\\nhttps://evil.example",
    ]) {
      expect(keptServer(value, { allowLocalHttp: false }), String(value)).toBeNull();
    }
  });
});
