import { describe, expect, it } from "vitest";
import { readAs, shownAs, standsAsTyped } from "./kinds";

describe("readAs", () => {
  it("reads what a Japanese keyboard writes in full width as what is meant", () => {
    expect(readAs("login", "ｈａｎａ＿０１")).toBe("hana_01");
    expect(readAs("email", "ｈａｎａ＠example．com")).toBe("hana@example.com");
    expect(readAs("code", "１２３ ４５６")).toBe("123 456");
    expect(readAs("account", "＠yuki＠とくりー．ゆき.com")).toBe("@yuki@とくりー.ゆき.com");
    expect(readAs("whole", "１０００")).toBe("1000");
  });

  it("leaves a server's name in its alphabet, and in Punycode", () => {
    for (const name of ["とくりー.ゆき.com", "xn--w8j2f.com"])
      expect(readAs("host", name)).toBe(name);
  });

  it("leaves a password and other people's words as they are", () => {
    expect(readAs("password", "ｐａｓｓ１")).toBe("ｐａｓｓ１");
    expect(readAs("newPassword", "ｐａｓｓ１")).toBe("ｐａｓｓ１");
    expect(readAs("verbatim", "ＡＢＣ")).toBe("ＡＢＣ");
    expect(readAs(undefined, "ＡＢＣ")).toBe("ＡＢＣ");
  });

  it("reads an address typed in full width, and keeps the path of one that was not", () => {
    expect(readAs("url", "ｈｔｔｐｓ：／／example．com／ａ")).toBe("https://example.com/a");
    expect(readAs("url", "https://example.com/Ｃ＋＋")).toBe("https://example.com/Ｃ＋＋");
  });
});

describe("shownAs", () => {
  const says = (text: string) => readAs("handle", text);

  it("lets the text under a keyboard that converts stand, and not what came in its place", () => {
    expect(shownAs("hana", "ｈａｎａ", says)).toBe("ｈａｎａ");
    expect(shownAs("mio", "ｈａｎａ", says)).toBe("mio");
    expect(shownAs("hana", undefined, says)).toBe("hana");
  });

  it("is only for what was typed in full width", () => {
    expect(standsAsTyped("ｈana")).toBe(true);
    expect(standsAsTyped("hana")).toBe(false);
  });
});
