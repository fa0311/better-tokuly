import {
  CARD_COLORS,
  CARD_HEIGHT,
  CARD_WIDTH,
  type CardShape,
  cardShapes,
  type ShareCard,
} from "@tokuly/core/ask";
import QRCode from "qrcode";

const FONT = '"M PLUS Rounded 1c", ui-rounded, "Hiragino Maru Gothic ProN", system-ui, sans-serif';
const font = (weight: number, size: number) => `${weight} ${size}px ${FONT}`;

async function draw(context: CanvasRenderingContext2D, shape: CardShape): Promise<void> {
  if (shape.kind === "text") {
    context.font = font(shape.weight, shape.size);
    context.fillStyle = shape.color;
    context.textAlign = "center";
    context.textBaseline = shape.from;
    context.fillText(shape.text, shape.x, shape.y);
    return;
  }
  if (shape.kind === "qr") {
    const code = document.createElement("canvas");
    await QRCode.toCanvas(code, shape.url, {
      margin: 1,
      width: shape.size,
      color: { dark: CARD_COLORS.ink, light: CARD_COLORS.paper },
    });
    context.drawImage(code, shape.x, shape.y, shape.size, shape.size);
    return;
  }
  context.beginPath();
  if (shape.kind === "circle") context.arc(shape.x, shape.y, shape.radius, 0, Math.PI * 2);
  else {
    const { x, y, width, height, radius, flat } = shape;
    context.roundRect(x, y, width, height, flat ? [radius, radius, 0, 0] : radius);
  }
  if (shape.fill) {
    context.fillStyle = shape.fill;
    context.fill();
  }
  if (shape.outline) {
    context.lineWidth = shape.outline;
    context.strokeStyle = CARD_COLORS.ink;
    context.stroke();
  }
}

/** Renders a card (`@tokuly/core/ask`) to a PNG. */
export async function renderCard(card: ShareCard): Promise<Blob> {
  // The rounded font arrives in unicode-range pieces; ask for the ones this text needs. Drawing works without them too.
  const text = Object.values(card).join("");
  await Promise.all(
    [900, 800, 700].map((weight) => document.fonts.load(font(weight, 48), text)),
  ).catch(() => {});
  const canvas = document.createElement("canvas");
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("canvas unavailable");
  const shapes = cardShapes(card, (value, size, weight) => {
    context.font = font(weight, size);
    return context.measureText(value).width;
  });
  for (const shape of shapes) await draw(context, shape);
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("canvas export failed"))),
      "image/png",
    ),
  );
}
