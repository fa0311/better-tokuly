import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { type HostInstance, Text, type TextProps, View } from "react-native";
import { toast } from "#/components/toast";
import { keptWhole, phrasesOf } from "#/lib/phrases";

/** The size a text is written in that is `words` wide at `size` and has `room`, never under `smallest`. */
export function fittingSize(words: number, room: number, size: number, smallest: number): number {
  if (words + 0.5 <= room) return size;
  // Letters are not exactly as much narrower as they are smaller: a little less, so that the last one fits.
  const fits = Math.floor(((size * room) / words) * 0.99 * 2) / 2;
  return Math.max(fits, smallest);
}

/** Each part of `text` that is whole on a line, on a line of its own: together they are as wide as the longest. */
const oneUnderAnother = (text: string) =>
  phrasesOf(text)
    .map((part) => part.trim())
    .join("\n");

/**
 * A text on one line that is written smaller where its room is too narrow, and never under
 * `smallest`: one too long for that too takes up to `lines` lines, then ends in "…".
 *
 * A number has a `short` form ("9876.5億"), which stands there when its digits are too long for the smallest
 * size: they are never broken. A long press and a screen reader say it whole.
 *
 * The app's one way to fit a text to its room. React Native's `adjustsFontSizeToFit` knows no smallest
 * size on Android, and cuts without "…" (`lint/no-bare-fit.grit`).
 */
export function FitText({
  children,
  size,
  smallest,
  lines = 1,
  wraps = false,
  sayWhole = false,
  short = children,
  draw = (text) => text,
  className,
  style,
  maxFontSizeMultiplier,
  ...props
}: Omit<TextProps, "children" | "numberOfLines" | "onLongPress"> & {
  children: string;
  /** Its size where it fits: the one its `className` gives it, if that names one. */
  size: number;
  smallest: number;
  /** How many lines it may take at its smallest. */
  lines?: number;
  /**
   * A label: it has two lines from the start, broken between words or Japanese phrases as on the web, and is written
   * smaller only so that the longest of them is whole.
   */
  wraps?: boolean;
  /** A long press says it whole, where it may have been cut. */
  sayWhole?: boolean;
  /** Of a number: how it is written where its digits do not fit, which are never broken. */
  short?: string;
  /** What stands for some of its words (a name's emoji), at the size they are written in. Not for a label that `wraps`. */
  draw?(text: string, size: number): ReactNode;
}): ReactNode {
  const inRoom = useRef<HostInstance>(null);
  const inFull = useRef<HostInstance>(null);
  const inShort = useRef<HostInstance>(null);
  const inFitted = useRef<HostInstance>(null);
  const [words, setWords] = useState(0);
  const [shortWords, setShortWords] = useState(0);
  const [room, setRoom] = useState(Number.POSITIVE_INFINITY);
  // Before it is drawn, so that it is never seen in two sizes; `onLayout` tells of what changes later.
  useLayoutEffect(() => {
    inRoom.current?.measure((_x, _y, width) => setRoom(width));
    inFull.current?.measure((_x, _y, width) => setWords(width));
    inShort.current?.measure((_x, _y, width) => setShortWords(width));
  }, [children, short, size]);
  const shortened = short !== children && (words * smallest) / size > room + 0.5;
  // A word or phrase too long for the smallest size too is broken in any: then the label stays as large as the others.
  const hopeless = wraps && (words * smallest) / size > room + 0.5;
  const guess = hopeless ? size : fittingSize(shortened ? shortWords : words, room, size, smallest);
  // Letters are laid out in whole pixels where the screen has few: smaller, they may be as wide as before. So it is
  // measured again as it is written, and goes down until it fits.
  const [down, setDown] = useState({ from: guess, by: 0 });
  const by = down.from === guess ? down.by : 0;
  const fontSize = guess < size ? Math.max(guess - by, smallest) : guess;
  const judge = (width: number) => {
    if (width + 0.5 > room && fontSize > smallest) setDown({ from: guess, by: by + 0.5 });
  };
  useLayoutEffect(() => {
    inFitted.current?.measure((_x, _y, width) => judge(width));
  });
  const drawn = wraps && !hopeless ? keptWhole(children) : children;
  const least = !wraps && fontSize === smallest && smallest < size;
  const measured = {
    numberOfLines: 1,
    maxFontSizeMultiplier,
    className,
    style: [style, { fontSize: size }],
  };
  return (
    <View className="max-w-full">
      {/* Never seen: the text at its full size, as wide as its place lets it be, and with all the width it wants. */}
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
        className="h-0 overflow-hidden"
      >
        {/* With a pixel to spare: widths are told in whole ones, and a text a part of one too wide is cut. */}
        <View
          ref={inRoom}
          className="pr-px"
          onLayout={({ nativeEvent }) => setRoom(nativeEvent.layout.width)}
        >
          <Text {...measured}>{draw(children, size)}</Text>
        </View>
        <View className="absolute w-[4000px] flex-row">
          <Text
            {...measured}
            ref={inFull}
            {...(wraps && { numberOfLines: undefined })}
            onLayout={({ nativeEvent }) => setWords(nativeEvent.layout.width)}
          >
            {wraps ? oneUnderAnother(children) : draw(children, size)}
          </Text>
        </View>
        {short !== children && (
          <View className="absolute w-[4000px] flex-row">
            <Text
              {...measured}
              ref={inShort}
              onLayout={({ nativeEvent }) => setShortWords(nativeEvent.layout.width)}
            >
              {short}
            </Text>
          </View>
        )}
        {guess < size && (
          <View className="absolute w-[4000px] flex-row">
            <Text
              {...measured}
              ref={inFitted}
              {...(wraps && { numberOfLines: undefined })}
              style={[style, { fontSize }]}
              onLayout={({ nativeEvent }) => judge(nativeEvent.layout.width)}
            >
              {wraps ? oneUnderAnother(children) : draw(shortened ? short : children, fontSize)}
            </Text>
          </View>
        )}
      </View>
      <Text
        {...props}
        numberOfLines={wraps ? 2 : least ? lines : 1}
        maxFontSizeMultiplier={maxFontSizeMultiplier}
        accessibilityLabel={shortened || drawn !== children ? children : undefined}
        onLongPress={shortened || (least && sayWhole) ? () => void toast(children) : undefined}
        className={className}
        style={[style, { fontSize }, least && lines > 1 && { lineHeight: fontSize * 1.25 }]}
      >
        {draw(shortened ? short : drawn, fontSize)}
      </Text>
    </View>
  );
}
