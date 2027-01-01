import NativeSegmentedControl, {
  type SegmentedControlProps,
} from "@react-native-segmented-control/segmented-control";
import { languageDirection, normalizeLanguage } from "@tokuly/i18n/language";
import {
  type ComponentType,
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { type HostInstance, Pressable, type ScrollViewInstance, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import PagerView from "react-native-pager-view";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { CORNER_ROOM, CornerCount } from "#/components/corner-count";
import { ScrollView } from "#/components/scroll-view";
import { useStandsOnTop } from "#/components/stands-on-top";
import { useTheme } from "#/lib/theme";

export interface TabItem<T extends string> {
  value: T;
  label: string;
  /** A small count on the tab's corner, what waits in that view: it takes no room, so it moves no tab. */
  badge?: number;
  /** A mark before the label. */
  icon?: ReactNode;
  /** How much the view holds, written after the label; `undefined` while that is not known. */
  count?: string;
}

/**
 * The package's control as a component of its props. Its typings declare it
 * as a class React 19's types do not take, and leave out `testIDS` (a test ID
 * per segment) and `accessibilityHintSeperator` (between a segment's place and the count),
 * which iOS and Android both support. A segment's accessibility label is its words on both
 * (patched: the package reads the test ID out on Android).
 */
const SegmentedControl = NativeSegmentedControl as unknown as ComponentType<
  SegmentedControlProps & { testIDS?: string[]; accessibilityHintSeperator?: string }
>;

/** A segment is never narrower than this, and holds its label with this much around it. */
const SEGMENT_MIN = 56;
const SEGMENT_PADDING = 24;
const CONTROL_HEIGHT = 36;

/**
 * Room for one segment's label before it has been measured (the first frame): a Japanese
 * character runs about as wide as the 14px font size, a Latin one a little over half of it.
 */
const guessedWidth = (label: string) =>
  [...label].reduce((width, character) => width + (character > "\u2e7f" ? 14 : 8.5), 0);

const FADE = 28;

/** The rail's edge fading into the screen's background: there is more that way. */
function Fade({ side, color }: { side: "left" | "right"; color: string }) {
  const id = `tabs-fade-${side}`;
  return (
    <View
      pointerEvents="none"
      className={`absolute top-0 bottom-0 ${side === "left" ? "left-0" : "right-0"}`}
      style={{ width: FADE }}
    >
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient
            id={id}
            x1={side === "left" ? "1" : "0"}
            y1="0"
            x2={side === "left" ? "0" : "1"}
            y2="0"
          >
            <Stop offset="0" stopColor={color} stopOpacity={0} />
            <Stop offset="1" stopColor={color} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

interface TabsProps<T extends string> {
  items: TabItem<NoInfer<T>>[];
  value: T;
  onChange(value: NoInfer<T>): void;
  testID: string;
}

/**
 * The views of one screen (the web's `Tabs`): one tray, the open view raised on it. What
 * waits in a view is a count on its tab's corner. When they do not fit, the rail scrolls sideways, its edges
 * fade where there is more, and the chosen view is scrolled into sight. A tab's test ID is
 * `<testID>-<value>`.
 */
export function Tabs<T extends string>(props: TabsProps<T>) {
  // The platforms' control draws words or a picture, never both, and every word alike.
  return props.items.some((item) => item.icon || "count" in item) ? (
    <MarkedTabs {...props} />
  ) : (
    <PlainTabs {...props} />
  );
}

/** What assistive technology hears of a tab: its words, how much is in it, and what waits there. */
const nameOf = ({ label, count, badge }: TabItem<string>) =>
  [label, count, badge].filter(Boolean).join(" ");

/** As `CORNER_ROOM`, past the end: the count on the last tab's corner stands over the tray's. */
const END_ROOM = { rail: "-me-1", content: "pe-1" } as const;

/** What both kinds of tabs lie in: `width` of them, of which `open` is kept in sight. */
function Rail({
  width,
  open,
  children,
}: {
  width: number;
  open: { x: number; width: number } | undefined;
  children: ReactNode;
}) {
  const { colors } = useTheme();
  const box = useRef<HostInstance>(null);
  const onLayout = useStandsOnTop(box);
  const rail = useRef<ScrollViewInstance>(null);
  const [shown, setShown] = useState({ width: 0, x: 0 });
  const overflows = shown.width > 0 && width > shown.width + 1;
  const middle = open ? open.x + open.width / 2 : 0;

  // To the middle, as on the web, clear of both fades; when the chosen view or the room changes, not on every scroll.
  useEffect(() => {
    if (overflows) rail.current?.scrollTo({ x: Math.max(0, middle - shown.width / 2) });
  }, [middle, shown.width, overflows]);

  return (
    <View
      ref={box}
      onLayout={onLayout}
      className={`shrink grow-0 ${CORNER_ROOM.rail} ${END_ROOM.rail}`}
    >
      <ScrollView
        ref={rail}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName={`${CORNER_ROOM.content} ${END_ROOM.content}`}
        scrollEventThrottle={32}
        onLayout={(event) => {
          const measured = event.nativeEvent.layout.width;
          setShown((now) => (now.width === measured ? now : { ...now, width: measured }));
        }}
        onScroll={(event) => {
          const x = event.nativeEvent.contentOffset.x;
          setShown((now) => (now.x === x ? now : { ...now, x }));
        }}
      >
        {children}
      </ScrollView>
      {overflows && shown.x > 1 && <Fade side="left" color={colors.bg} />}
      {overflows && shown.x + shown.width < width - 1 && <Fade side="right" color={colors.bg} />}
    </View>
  );
}

/** Tabs with a mark or a count each, every one as wide as its words. */
function MarkedTabs<T extends string>({ items, value, onChange, testID }: TabsProps<T>) {
  const [width, setWidth] = useState(0);
  const [places, setPlaces] = useState<Record<string, { x: number; width: number }>>({});
  return (
    <Rail width={width} open={places[value]}>
      <View
        testID={testID}
        accessibilityRole="tablist"
        className="h-9 flex-row rounded-lg bg-surface-3 p-0.5"
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      >
        {items.map((item) => {
          const chosen = item.value === value;
          return (
            <Pressable
              key={item.value}
              testID={`${testID}-${item.value}`}
              accessibilityRole="tab"
              accessibilityLabel={nameOf(item)}
              accessibilityState={{ selected: chosen }}
              onPress={() => {
                if (!chosen) onChange(item.value);
              }}
              onLayout={({ nativeEvent: { layout } }) =>
                setPlaces((now) => ({
                  ...now,
                  [item.value]: { x: layout.x, width: layout.width },
                }))
              }
              className={`flex-row items-center gap-1.5 rounded-md px-3 active:opacity-60 ${chosen ? "bg-surface" : ""}`}
            >
              {item.icon}
              <Text
                numberOfLines={1}
                className={`text-sm font-extrabold ${chosen ? "text-ink" : "text-ink-soft"}`}
              >
                {item.label}
              </Text>
              {item.count !== undefined && (
                <Text className={`text-xs ${chosen ? "text-ink-soft" : "text-ink-faint"}`}>
                  {item.count}
                </Text>
              )}
              {item.badge ? <CornerCount count={item.badge} /> : null}
            </Pressable>
          );
        })}
      </View>
    </Rail>
  );
}

/**
 * Tabs of words, on the platform's segmented control: UISegmentedControl on iOS, the package's own
 * on Android, with the platform's accessibility. All segments are equally wide, each with room for
 * the longest label as measured.
 */
function PlainTabs<T extends string>({ items, value, onChange, testID }: TabsProps<T>) {
  const { colors } = useTheme();
  const labels = items.map((item) => item.label);
  // How wide each label is drawn, by the label: measured below in the control's own type, so a
  // long word, a narrow script or a larger system font gets the room it takes.
  const [measured, setMeasured] = useState<Record<string, number>>({});
  // Every segment is as wide as the others (the package's control, and UISegmentedControl as it
  // is configured): each gets room for the longest label.
  const segment = Math.max(
    SEGMENT_MIN,
    ...labels.map((label) => (measured[label] ?? guessedWidth(label)) + SEGMENT_PADDING),
  );
  const width = labels.length * segment;
  const selected = Math.max(
    0,
    items.findIndex((item) => item.value === value),
  );

  return (
    <Rail width={width} open={{ x: selected * segment, width: segment }}>
      {/* The labels as the chosen segment draws them, out of sight: only their widths are used. */}
      <View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        className="absolute flex-row opacity-0"
      >
        {labels.map((label) => (
          <Text
            key={label}
            numberOfLines={1}
            style={{ fontSize: 14, fontWeight: "900" }}
            onLayout={(event) => {
              const width = Math.ceil(event.nativeEvent.layout.width);
              setMeasured((now) => (now[label] === width ? now : { ...now, [label]: width }));
            }}
          >
            {label}
          </Text>
        ))}
      </View>
      <SegmentedControl
        testID={testID}
        testIDS={items.map((item) => `${testID}-${item.value}`)}
        // Read as "1 / 3" in every language, not the package's "1 out of 3".
        accessibilityHintSeperator="/"
        values={labels}
        selectedIndex={selected}
        onChange={(event) => {
          const chosen = items[event.nativeEvent.selectedSegmentIndex];
          if (chosen && chosen.value !== value) onChange(chosen.value);
        }}
        backgroundColor={colors["surface-3"]}
        tintColor={colors.surface}
        fontStyle={{ color: colors["ink-soft"], fontSize: 14, fontWeight: "800" }}
        activeFontStyle={{ color: colors.ink, fontSize: 14, fontWeight: "900" }}
        style={{ width, height: CONTROL_HEIGHT }}
      />
      {/* Over the platform's control, which draws words only: a cell for each segment. */}
      <View
        pointerEvents="none"
        className="absolute bottom-0 left-0 flex-row"
        style={{ width, height: CONTROL_HEIGHT }}
      >
        {items.map((item) => (
          <View key={item.value} className="flex-1">
            {item.badge ? (
              <CornerCount count={item.badge} accessible accessibilityLabel={nameOf(item)} />
            ) : null}
          </View>
        ))}
      </View>
    </Rail>
  );
}

export const CurrentPage = createContext(true);

/**
 * Whether the page this is drawn in is the one on screen (`TabPages`), true outside any: what
 * plays or counts as seen (a shorts feed, a read mark) waits for it.
 */
export function useIsCurrentPage(): boolean {
  return useContext(CurrentPage);
}

/**
 * The views a `Tabs` rail switches, side by side: a swipe sideways goes to the next one and
 * moves the rail, a tap on the rail slides there (`react-native-pager-view`, the platform's own
 * pager, so a list inside keeps scrolling up and down). The view on screen and its neighbours
 * are drawn, so a swipe shows what comes; one further away starts over at its top when it comes
 * back. Each page fills the space and scrolls by itself.
 */
export function TabPages<T extends string>({
  values,
  value,
  onChange,
  children,
  testID,
}: {
  values: readonly T[];
  value: NoInfer<T>;
  onChange(value: NoInfer<T>): void;
  /** One page: called for the views on screen and beside it. */
  children(value: T): ReactNode;
  testID?: string;
}) {
  const { i18n } = useTranslation("common");
  const pager = useRef<PagerView>(null);
  const index = Math.max(0, values.indexOf(value));
  // The page the pager stands on, to tell a tap on the rail (move it) from a swipe (it moved).
  const shown = useRef(index);
  useEffect(() => {
    if (shown.current === index) return;
    shown.current = index;
    pager.current?.setPage(index);
  }, [index]);
  return (
    <PagerView
      ref={pager}
      testID={testID}
      style={{ flex: 1 }}
      initialPage={index}
      layoutDirection={languageDirection(normalizeLanguage(i18n.language))}
      offscreenPageLimit={1}
      onPageSelected={(event) => {
        const position = event.nativeEvent.position;
        shown.current = position;
        const next = values[position];
        if (next !== undefined && next !== value) onChange(next);
      }}
    >
      {values.map((each, at) => (
        <View key={each} collapsable={false} style={{ flex: 1 }}>
          <CurrentPage.Provider value={at === index}>
            {Math.abs(at - index) <= 1 ? children(each) : null}
          </CurrentPage.Provider>
        </View>
      ))}
    </PagerView>
  );
}

/** How far, or how fast, a sideways drag goes before it changes the view. */
const SWIPE_DISTANCE = 72;
const SWIPE_VELOCITY = 600;

/**
 * The views a `Tabs` rail switches, inside a scrolling page (`Page`) where a pager cannot be:
 * the view follows a sideways drag and, let go far or fast enough, the next or the previous
 * one comes (the rail follows). Up and down still scroll the page; a drag that starts upwards
 * never moves the view. Full-height views use `TabPages`.
 */
export function TabSwipe<T extends string>({
  values,
  value,
  onChange,
  children,
}: {
  values: readonly T[];
  value: NoInfer<T>;
  onChange(value: NoInfer<T>): void;
  children: ReactNode;
}) {
  const { i18n } = useTranslation("common");
  const rtl = languageDirection(normalizeLanguage(i18n.language)) === "rtl";
  const index = values.indexOf(value);
  const offset = useSharedValue(0);
  // Towards the end of the rail: a drag to the left (to the right in a right-to-left language).
  const go = (forward: boolean) => {
    const next = values[index + (forward !== rtl ? 1 : -1)];
    if (next !== undefined) onChange(next);
  };
  const first = index <= 0;
  const last = index >= values.length - 1;
  const pan = Gesture.Pan()
    .activeOffsetX([-16, 16])
    .failOffsetY([-12, 12])
    .onUpdate((event) => {
      // Past the first or the last view it gives a little, as a pager does at its ends.
      const blocked = event.translationX > 0 ? (rtl ? last : first) : rtl ? first : last;
      offset.value = blocked ? event.translationX / 4 : event.translationX;
    })
    .onEnd((event) => {
      const far =
        Math.abs(event.translationX) > SWIPE_DISTANCE || Math.abs(event.velocityX) > SWIPE_VELOCITY;
      if (far) scheduleOnRN(go, event.translationX < 0);
      offset.value = withTiming(0, { duration: 180 });
    });
  const moved = useAnimatedStyle(() => ({ transform: [{ translateX: offset.value }] }));
  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={moved}>{children}</Animated.View>
    </GestureDetector>
  );
}
