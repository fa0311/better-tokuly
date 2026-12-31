import { keptWhole, phrasesOf } from "../phrases";

jest.unmock("#/lib/phrases");

describe("the phrases of a label", () => {
  it.each([
    ["予定をつくる", ["予定を", "つくる"]],
    ["シェアする", ["シェアする"]],
    ["コメント管理", ["コメント管理"]],
    ["マップで見る", ["マップで", "見る"]],
    ["Make a plan", ["Make ", "a ", "plan"]],
    ["", [""]],
  ])("%s", (text, parts) => {
    expect(phrasesOf(text)).toEqual(parts);
  });

  it("joins the letters of a phrase, and leaves other words alone", () => {
    expect(keptWhole("見る")).toBe("見\u2060る");
    expect(keptWhole("Make a plan")).toBe("Make a plan");
  });

  it("leaves an emoji made of several characters whole", () => {
    expect(keptWhole("👨‍👩‍👧見る")).toContain("👨‍👩‍👧");
    expect(keptWhole("👍🏽見る❤️")).toBe("👍🏽見\u2060る❤️");
  });
});
