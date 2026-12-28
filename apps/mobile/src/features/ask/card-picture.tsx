import {
  CARD_COLORS,
  CARD_HEIGHT,
  CARD_WIDTH,
  type CardShape,
  cardShapes,
  roughWidth,
  type ShareCard,
} from "@tokuly/core/ask";
import QRCode from "qrcode";
import type { Ref } from "react";
import Svg, { Circle, Path, Rect, Text } from "react-native-svg";
import type { PictureHandle } from "#/components/picture-file";

/** Where the line stands that letters stand on, from the top and from the middle of them, in ems. */
const BASELINE = { top: 0.86, middle: 0.36 };

const flatTop = (x: number, y: number, width: number, height: number, r: number) =>
  `M${x} ${y + height}V${y + r}a${r} ${r} 0 0 1 ${r} ${-r}h${width - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}V${y + height}z`;

function qrPath(shape: Extract<CardShape, { kind: "qr" }>): string {
  const { modules } = QRCode.create(shape.url);
  // One cell of white around it, as the web's.
  const cell = shape.size / (modules.size + 2);
  let path = "";
  for (let row = 0; row < modules.size; row++)
    for (let column = 0; column < modules.size; column++)
      if (modules.get(row, column))
        path += `M${shape.x + (column + 1) * cell} ${shape.y + (row + 1) * cell}h${cell}v${cell}h${-cell}z`;
  return path;
}

function Shape({ shape }: { shape: CardShape }) {
  if (shape.kind === "text")
    return (
      <Text
        x={shape.x}
        y={shape.y + shape.size * BASELINE[shape.from]}
        fontSize={shape.size}
        fontWeight={String(shape.weight)}
        textAnchor="middle"
        fill={shape.color}
      >
        {shape.text}
      </Text>
    );
  if (shape.kind === "qr") return <Path d={qrPath(shape)} fill={CARD_COLORS.ink} />;
  const paint = {
    fill: shape.fill ?? "none",
    stroke: shape.outline ? CARD_COLORS.ink : undefined,
    strokeWidth: shape.outline,
  };
  if (shape.kind === "circle")
    return <Circle cx={shape.x} cy={shape.y} r={shape.radius} {...paint} />;
  const { x, y, width, height, radius, flat } = shape;
  return flat ? (
    <Path d={flatTop(x, y, width, height, radius)} {...paint} />
  ) : (
    <Rect x={x} y={y} width={width} height={height} rx={radius} {...paint} />
  );
}

/** The picture of a question box or an answer, `width` points wide: the web's, drawn as an SVG that gives itself back as a PNG. */
export function CardPicture({
  card,
  width,
  label,
  ref,
}: {
  card: ShareCard;
  width: number;
  label: string;
  ref: Ref<PictureHandle>;
}) {
  return (
    <Svg
      ref={ref as never}
      width={width}
      height={(width * CARD_HEIGHT) / CARD_WIDTH}
      viewBox={`0 0 ${CARD_WIDTH} ${CARD_HEIGHT}`}
      accessible
      accessibilityRole="image"
      accessibilityLabel={label}
      testID="ask-card"
    >
      {cardShapes(card, roughWidth).map((shape, at) => (
        <Shape key={`${shape.kind}:${at}`} shape={shape} />
      ))}
    </Svg>
  );
}
