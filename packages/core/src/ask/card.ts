import { ownAddress } from "../hosts";

/**
 * The picture people post to their stories: a question box ("ask me anything", with the link and
 * optionally its QR code) or one answered question. What it is made of is worked out here, and each
 * app draws the shapes its own way (a canvas, an SVG). The palette is the light theme's, whatever
 * theme the app is in, because the picture leaves the app.
 */
const INK = "#17122b";
const PAPER = "#ffffff";
const BRAND = "#7c5cff";
const BRAND_SOFT = "#e9e3ff";
const LIME = "#c6f24e";
const PINK = "#ff5c9d";
const SUN = "#ffd23f";
const SKY = "#4fc3ff";
export const CARD_COLORS = { ink: INK, paper: PAPER };

/** Story format: 9:16. */
export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1920;
const CENTRE = CARD_WIDTH / 2;

export interface BoxCard {
  kind: "box";
  /** The small label on the card ("質問箱"). */
  label: string;
  /** The owner's prompt line. */
  prompt: string;
  handle: string;
  /** The line above the link ("ここから質問してね！"). */
  callToAction: string;
  url: string;
  withQr: boolean;
}

export interface AnswerCard {
  kind: "answer";
  /** The label on the question ("匿名さんからの質問"). */
  label: string;
  question: string;
  answer: string;
  handle: string;
  callToAction: string;
  url: string;
}

export type ShareCard = BoxCard | AnswerCard;

/** One thing of the picture, in its own units (`CARD_WIDTH` wide), drawn in the order of the list. */
export type CardShape =
  | {
      kind: "rect";
      x: number;
      y: number;
      width: number;
      height: number;
      /** Of its corners; with `flat`, of the upper two alone. */
      radius: number;
      flat?: boolean;
      fill?: string;
      /** The width of its ink outline. */
      outline?: number;
    }
  | { kind: "circle"; x: number; y: number; radius: number; fill: string; outline: number }
  /** A line of text centred on `x`; `y` is the top of its letters, or their middle. */
  | {
      kind: "text";
      text: string;
      x: number;
      y: number;
      from: "top" | "middle";
      size: number;
      weight: number;
      color: string;
    }
  | { kind: "qr"; x: number; y: number; size: number; url: string };

/** How wide a line of text is drawn. */
export type MeasureText = (text: string, size: number, weight: number) => number;

/** How wide a bold line is, near enough to break it, where text cannot be measured before it is drawn. */
export const roughWidth: MeasureText = (text, size) =>
  Array.from(text).reduce(
    (width, char) => width + ((char.codePointAt(0) ?? 0) > 0x2e7f ? 1 : 0.62) * size,
    0,
  );

const LINE = 1.45;

/** The shapes of `card`, first to last. */
export function cardShapes(card: ShareCard, measure: MeasureText): CardShape[] {
  const shapes: CardShape[] = [];

  /** A sticker: filled shape, ink outline, hard shadow underneath. */
  const sticker = (
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number,
    fill: string,
    shadow: number,
  ) =>
    shapes.push(
      { kind: "rect", x, y: y + shadow, width, height, radius, fill: INK },
      { kind: "rect", x, y, width, height, radius, fill, outline: 8 },
    );
  /** One line, set smaller where it would be wider than `maxWidth`. */
  const line = (
    text: string,
    y: number,
    from: "top" | "middle",
    size: number,
    weight: number,
    maxWidth: number,
    color = INK,
  ) =>
    shapes.push({
      kind: "text",
      text,
      x: CENTRE,
      y,
      from,
      size: size * Math.min(1, maxWidth / Math.max(1, measure(text, size, weight))),
      weight,
      color,
    });
  /** A pill with centred text; returns its height. */
  const pill = (text: string, y: number, fill: string, size: number): number => {
    const width = Math.min(CARD_WIDTH - 160, measure(text, size, 900) + size * 1.6);
    const height = size * 2;
    sticker(CENTRE - width / 2, y, width, height, height / 2, fill, 10);
    line(text, y + height / 2 + size * 0.04, "middle", size, 900, width - size);
    return height;
  };
  /** Text broken into lines at the largest of `sizes` that fits `room`; the smallest is cut to it. */
  const fitted = (text: string, width: number, weight: number, sizes: number[], room: number) => {
    const at = (size: number, maxLines: number) =>
      wrapText(text, width, maxLines, (value) => measure(value, size, weight));
    const fits = (size: number) => Math.floor(room / (size * LINE));
    const size = sizes.find((one) => at(one, 99).length <= fits(one)) ?? sizes[sizes.length - 1]!;
    const lines = at(size, fits(size));
    return {
      height: lines.length * size * LINE,
      draw: (top: number) => {
        for (const [index, value] of lines.entries())
          line(value, top + index * size * LINE, "top", size, weight, width + size);
      },
    };
  };
  const footer = (top: number) => {
    let y = top;
    if (card.kind === "box" && card.withQr) {
      const size = 300;
      sticker(CENTRE - size / 2 - 24, y, size + 48, size + 48, 40, PAPER, 12);
      shapes.push({ kind: "qr", x: CENTRE - size / 2, y: y + 24, size, url: card.url });
      y += size + 48 + 56;
    }
    y += pill(card.callToAction, y, LIME, 44) + 40;
    line(
      ownAddress(card.url).replace(/^https?:\/\//, ""),
      y,
      "top",
      38,
      800,
      CARD_WIDTH - 120,
      PAPER,
    );
  };

  shapes.push({
    kind: "rect",
    x: 0,
    y: 0,
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    radius: 0,
    fill: BRAND,
  });
  // Confetti: the same on every card, so two posts of one person look like a set.
  const dots: [number, number, number, string][] = [
    [120, 210, 70, LIME],
    [940, 330, 46, SUN],
    [1010, 1180, 90, PINK],
    [70, 1420, 54, SKY],
    [860, 1730, 64, LIME],
    [230, 1800, 36, SUN],
    [520, 120, 30, PINK],
  ];
  for (const [x, y, radius, fill] of dots)
    shapes.push({ kind: "circle", x, y, radius, fill, outline: 7 });

  const cardX = 90;
  const cardWidth = CARD_WIDTH - cardX * 2;
  if (card.kind === "box") {
    const prompt = fitted(card.prompt, cardWidth - 140, 900, [92, 76, 62, 52], 520);
    const height = 230 + prompt.height + 110;
    const top = Math.max(240, (CARD_HEIGHT - height - (card.withQr ? 640 : 240) - 120) / 2);
    sticker(cardX, top, cardWidth, height, 72, PAPER, 20);
    pill(card.label, top - 48, SUN, 46);
    line("💌", top + 70, "top", 120, 900, cardWidth);
    prompt.draw(top + 230);
    pill(`@${card.handle}`, top + height - 44, BRAND_SOFT, 40);
    footer(top + height + 150);
    return shapes;
  }
  const question = fitted(card.question, cardWidth - 120, 900, [64, 54, 46, 40], 420);
  const answer = fitted(card.answer || "🖼️", cardWidth - 120, 700, [56, 48, 42, 36], 520);
  const questionHeight = 110 + question.height + 70;
  const height = questionHeight + 90 + answer.height + 110 - 8;
  const top = Math.max(220, (CARD_HEIGHT - height - 360) / 2);
  // The question on top (tinted), the answer below it, as one sticker.
  sticker(cardX, top, cardWidth, height, 72, PAPER, 20);
  shapes.push(
    {
      kind: "rect",
      x: cardX,
      y: top,
      width: cardWidth,
      height: questionHeight,
      radius: 72,
      flat: true,
      fill: BRAND_SOFT,
    },
    {
      kind: "rect",
      x: cardX,
      y: top + questionHeight - 4,
      width: cardWidth,
      height: 8,
      radius: 0,
      fill: INK,
    },
    { kind: "rect", x: cardX, y: top, width: cardWidth, height, radius: 72, outline: 8 },
  );
  pill(card.label, top - 44, SUN, 40);
  question.draw(top + 110);
  answer.draw(top + questionHeight + 90);
  pill(`@${card.handle}`, top + height - 44, LIME, 40);
  footer(top + height + 130);
  return shapes;
}

/**
 * Breaks a text into lines no wider than `maxWidth`, measuring with
 * `measure`. Latin words stay whole where they fit; everything else (Japanese
 * has no spaces) breaks between characters. At most `maxLines` lines: the
 * last one ends in an ellipsis when text is left over.
 */
export function wrapText(
  text: string,
  maxWidth: number,
  maxLines: number,
  measure: (text: string) => number,
): string[] {
  const lines: string[] = [];
  const pieces = text.replace(/\r/g, "").split("\n");
  let truncated = false;

  outer: for (const paragraph of pieces) {
    // Tokens: runs of Latin letters/digits (kept together), or single characters.
    const tokens = paragraph.match(/[A-Za-z0-9@#_'’.\-/:]+|\s+|[\s\S]/gu) ?? [];
    let line = "";
    for (const token of tokens) {
      if (measure(line + token) <= maxWidth) {
        line += token;
        continue;
      }
      // A token wider than a whole line is cut by characters.
      const units = measure(token) > maxWidth ? Array.from(token) : [token];
      for (const unit of units) {
        if (measure(line + unit) <= maxWidth || line === "") {
          line += unit;
          continue;
        }
        lines.push(line.trimEnd());
        if (lines.length === maxLines) {
          truncated = true;
          break outer;
        }
        line = unit.trimStart();
      }
    }
    lines.push(line.trimEnd());
    if (lines.length === maxLines) {
      truncated = paragraph !== pieces[pieces.length - 1];
      break;
    }
  }

  if (truncated && lines.length > 0) {
    let last = lines[lines.length - 1]!;
    while (last.length > 0 && measure(`${last}…`) > maxWidth)
      last = Array.from(last).slice(0, -1).join("");
    lines[lines.length - 1] = `${last}…`;
  }
  return lines;
}
