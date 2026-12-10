import type { feed } from "@tokuly/api";
import { File, Paths } from "expo-file-system";
import type { Ref } from "react";
// `Text` is the drawing's own text element: nothing of React Native's is in a picture.
import Svg, { Circle, Rect, Text } from "react-native-svg";
import { useTheme } from "#/lib/theme";

const WIDTH = 1080;
const HEIGHT = 1350;
/** The picture is its own artefact: ink on white whatever theme the app is in. */
const INK = "#17122b";
const PAPER = "#ffffff";

/** What the picture can be asked for: its PNG, in base64. */
export type PictureHandle = {
  toDataURL(callback: (base64: string) => void, options?: object): void;
};

export interface PictureLabels {
  /** Captions of the four number tiles. */
  activities: string;
  activeDays: string;
  bumps: string;
  newFriends: string;
}

/** A character's width in ems, near enough to break lines: full width for kana and kanji. */
const emOf = (char: string) => ((char.codePointAt(0) ?? 0) > 0x2e7f ? 1 : 0.56);

/** The marks that stay at the end of a line (行頭禁則). */
const CLOSING = ")）]］」』】、。，．！？!?…ー";

/**
 * Breaks text into lines no wider than `maxWidth`. Japanese has no spaces to break at, so it goes
 * character by character; a text longer than `maxLines` ends in an ellipsis.
 */
export function wrap(text: string, fontSize: number, maxWidth: number, maxLines: number): string[] {
  const lines: string[] = [];
  let line = "";
  let width = 0;
  const chars = Array.from(text);
  for (const [at, char] of chars.entries()) {
    const next = emOf(char) * fontSize;
    // A closing mark never starts a line: it stays with what it closes, a little over the width.
    if (width + next > maxWidth && line && !CLOSING.includes(char)) {
      if (lines.length === maxLines - 1) {
        lines.push(`${line.slice(0, -1)}…`);
        return lines;
      }
      lines.push(line);
      line = char;
      width = next;
    } else {
      line += char;
      width += next;
    }
    if (at === chars.length - 1) lines.push(line);
  }
  return lines;
}

/**
 * A recap as one picture to post anywhere: the title, four numbers and the first highlights, in
 * the app's sticker look (the web draws the same on a canvas). Drawn with `react-native-svg`,
 * which gives the drawing back as a PNG; it is on the page without being seen.
 */
export function RecapPicture({
  recap,
  labels,
  ref,
}: {
  recap: feed.Recap;
  labels: PictureLabels;
  ref: Ref<PictureHandle>;
}) {
  const { colors } = useTheme();
  const outline = { stroke: INK, strokeWidth: 8 };
  const title = wrap(recap.title, 68, 780, 2);
  const range = `${recap.startDate.replaceAll("-", "/")} – ${recap.endDate.replaceAll("-", "/")}`;
  const rangeTop = 250 + title.length * 84 + 4;
  const tilesTop = rangeTop + 80;
  const tiles = [
    { label: labels.activities, value: recap.activityCount, color: colors.lime },
    { label: labels.activeDays, value: recap.activeDayCount, color: colors.sun },
    { label: labels.bumps, value: recap.bumpCount, color: colors.sky },
    { label: labels.newFriends, value: recap.newFriendCount, color: colors.pink },
  ];
  const highlights: string[] = [];
  const breaks = new Set<number>();
  for (const highlight of recap.highlights.slice(0, 3)) {
    highlights.push(...wrap(`✦ ${highlight.text}`, 38, 780, 2));
    breaks.add(highlights.length);
  }
  let highlightTop = tilesTop + 430;
  const dots = [
    { x: 120, y: 140, r: 70, color: colors.lime },
    { x: 960, y: 210, r: 46, color: colors.sun },
    { x: 1000, y: 1180, r: 90, color: colors.pink },
    { x: 90, y: 1230, r: 54, color: colors.sky },
    { x: 540, y: 70, r: 28, color: PAPER },
  ];
  return (
    <Svg
      ref={ref as never}
      width={WIDTH / 10}
      height={HEIGHT / 10}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Rect x={0} y={0} width={WIDTH} height={HEIGHT} fill={colors.brand} />
      {dots.map((dot) => (
        <Circle key={`${dot.x}`} cx={dot.x} cy={dot.y} r={dot.r} fill={dot.color} {...outline} />
      ))}
      {/* The card, with its hard shadow. */}
      <Rect x={90} y={196} width={900} height={990} rx={72} fill={INK} {...outline} />
      <Rect x={90} y={180} width={900} height={990} rx={72} fill={PAPER} {...outline} />
      {title.map((line, at) => (
        <Text key={line} x={150} y={250 + at * 84 + 60} fontSize={68} fontWeight="900" fill={INK}>
          {line}
        </Text>
      ))}
      <Text x={150} y={rangeTop + 32} fontSize={34} fontWeight="700" fill={INK} opacity={0.65}>
        {range}
      </Text>
      {tiles.map((tile, at) => {
        const x = 150 + (at % 2) * 400;
        const top = tilesTop + Math.floor(at / 2) * 200;
        return [
          <Rect
            key={`${tile.label}:tile`}
            x={x}
            y={top}
            width={380}
            height={176}
            rx={40}
            fill={tile.color}
            {...outline}
          />,
          <Text
            key={`${tile.label}:value`}
            x={x + 32}
            y={top + 96}
            fontSize={84}
            fontWeight="900"
            fill={INK}
          >
            {tile.value.toLocaleString()}
          </Text>,
          <Text
            key={`${tile.label}:label`}
            x={x + 32}
            y={top + 146}
            fontSize={32}
            fontWeight="700"
            fill={INK}
          >
            {tile.label}
          </Text>,
        ];
      })}
      {highlights.map((line, at) => {
        const y = highlightTop + 36;
        highlightTop += breaks.has(at + 1) ? 62 : 52;
        return (
          <Text key={`${at}:${line}`} x={150} y={y} fontSize={38} fontWeight="700" fill={INK}>
            {line}
          </Text>
        );
      })}
      <Text x={150} y={1274} fontSize={56} fontWeight="900" fill={PAPER}>
        Tokuly
      </Text>
    </Svg>
  );
}

/** The picture as a PNG file of the app's cache, ready for the system's share sheet. */
export async function pictureFile(picture: PictureHandle, name: string): Promise<string> {
  const base64 = await new Promise<string>((resolve, reject) => {
    const late = setTimeout(() => reject(new Error("picture export timed out")), 15_000);
    picture.toDataURL(
      (data) => {
        clearTimeout(late);
        resolve(data);
      },
      { width: WIDTH, height: HEIGHT },
    );
  });
  const file = new File(Paths.cache, name);
  if (file.exists) file.delete();
  file.create();
  file.write(base64, { encoding: "base64" });
  return file.uri;
}
