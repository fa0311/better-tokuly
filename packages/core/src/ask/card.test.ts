import { describe, expect, it } from "vitest";
import { CARD_HEIGHT, CARD_WIDTH, cardShapes, roughWidth, type ShareCard, wrapText } from "./card";

describe("wrapText", () => {
  // Every character is one unit wide.
  const measure = (text: string) => Array.from(text).length;

  it("breaks Japanese between characters", () => {
    expect(wrapText("なんでも質問してね", 4, 9, measure)).toEqual(["なんでも", "質問して", "ね"]);
  });
  it("keeps Latin words whole where they fit", () => {
    expect(wrapText("ask me anything", 8, 9, measure)).toEqual(["ask me", "anything"]);
  });
  it("cuts a word that is wider than a line", () => {
    expect(wrapText("abcdefghij", 4, 9, measure)).toEqual(["abcd", "efgh", "ij"]);
  });
  it("keeps line breaks of the text", () => {
    expect(wrapText("一行目\n二行目", 10, 9, measure)).toEqual(["一行目", "二行目"]);
  });
  it("ends the last allowed line in an ellipsis when text is left over", () => {
    expect(wrapText("あいうえおかきくけこ", 4, 2, measure)).toEqual(["あいうえ", "おかき…"]);
    expect(wrapText("あいうえ", 4, 2, measure)).toEqual(["あいうえ"]);
  });
});

describe("the card to share", () => {
  const box: ShareCard = {
    kind: "box",
    label: "質問箱",
    prompt: "なんでも聞いてね",
    handle: "hana",
    callToAction: "ここから質問してね！",
    url: "https://a.test/q/hana",
    withQr: true,
  };
  const long = "とても長い質問".repeat(60);
  const cards: ShareCard[] = [
    box,
    { ...box, prompt: long, withQr: false },
    {
      kind: "answer",
      label: "匿名さんからの質問",
      question: long,
      answer: long,
      handle: "a".repeat(30),
      callToAction: "ここから質問してね！",
      url: `https://a.test/q/${"a".repeat(30)}?a=1`,
    },
  ];

  it("keeps every line and shape inside the picture, however long the words are", () => {
    for (const card of cards)
      for (const shape of cardShapes(card, roughWidth)) {
        if (shape.kind === "circle") continue;
        const half = shape.kind === "text" ? roughWidth(shape.text, shape.size, 900) / 2 : 0;
        const width = shape.kind === "text" ? half * 2 : "size" in shape ? shape.size : shape.width;
        const height = shape.kind === "text" || shape.kind === "qr" ? shape.size : shape.height;
        expect(shape.x - half).toBeGreaterThanOrEqual(0);
        expect(shape.x - half + width).toBeLessThanOrEqual(CARD_WIDTH);
        expect(shape.y).toBeGreaterThanOrEqual(0);
        expect(shape.y + height).toBeLessThanOrEqual(CARD_HEIGHT);
      }
  });

  it("has the QR code of the link only when asked for", () => {
    const codes = (card: ShareCard) =>
      cardShapes(card, roughWidth).filter((shape) => shape.kind === "qr");
    expect(codes(box)).toMatchObject([{ url: box.url }]);
    expect(codes({ ...box, withQr: false })).toEqual([]);
  });
});
