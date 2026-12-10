import { describe, expect, it } from "vitest";
import { LEGAL_MAX_BYTES, legalDocuments } from "./legal";

const files = (all: Record<string, string>) => async (path: string) => all[path];

describe("the operator's documents", () => {
  it("are missing until the operator writes them", async () => {
    expect(await legalDocuments({}, "ja", files({}))).toEqual({
      terms: { kind: "missing" },
      privacy: { kind: "missing" },
      rules: { kind: "missing" },
    });
  });

  it("come from the configuration directory, the language's file before the common one", async () => {
    const read = files({
      "/etc/tokuly/legal/terms.ja.md": "# 規約\n",
      "/etc/tokuly/legal/terms.md": "# Terms",
      "/etc/tokuly/legal/privacy.md": "# Privacy",
      "/etc/tokuly/legal/rules.md": "   ",
    });
    expect(await legalDocuments({}, "ja", read)).toEqual({
      terms: { kind: "markdown", source: "# 規約" },
      privacy: { kind: "markdown", source: "# Privacy" },
      rules: { kind: "missing" },
    });
    expect((await legalDocuments({}, "en", read)).terms).toEqual({
      kind: "markdown",
      source: "# Terms",
    });
  });

  it("read the directory the deployment names", async () => {
    const read = files({ "/srv/legal/rules.md": "Be kind." });
    expect((await legalDocuments({ TOKULY_LEGAL_DIR: "/srv/legal/" }, "ja", read)).rules).toEqual({
      kind: "markdown",
      source: "Be kind.",
    });
  });

  it("are a page elsewhere when the deployment names one, over https only", async () => {
    const read = files({ "/etc/tokuly/legal/terms.md": "# Terms" });
    const env = {
      TOKULY_TERMS_URL: " https://example.com/terms ",
      TOKULY_PRIVACY_URL: "http://example.com/privacy",
      TOKULY_RULES_URL: "javascript:alert(1)",
    };
    expect(await legalDocuments(env, "ja", read)).toEqual({
      terms: { kind: "url", url: "https://example.com/terms" },
      privacy: { kind: "missing" },
      rules: { kind: "missing" },
    });
  });

  it("never name a file from the language asked for, and leave out a text nobody would read", async () => {
    const asked: string[] = [];
    const read = async (path: string) => {
      asked.push(path);
      return path.endsWith("terms.md") ? "x".repeat(LEGAL_MAX_BYTES + 1) : undefined;
    };
    expect((await legalDocuments({}, "../../secret", read)).terms).toEqual({ kind: "missing" });
    expect(
      asked.every((path) => /^\/etc\/tokuly\/legal\/(terms|privacy|rules)\.md$/.test(path)),
    ).toBe(true);
  });
});
