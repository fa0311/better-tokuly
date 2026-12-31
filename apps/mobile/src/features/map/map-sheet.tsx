import { useIsFocused } from "expo-router";
import { X } from "lucide-react-native";
import {
  createContext,
  type RefObject,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { type HostInstance, Keyboard, Text, View } from "react-native";
import { Gesture, GestureDetector, type GestureType } from "react-native-gesture-handler";
import Animated, {
  scrollTo,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedStyle,
  useScrollOffset,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { Heading } from "#/components/block";
import { IconButton } from "#/components/icon-button";
import { BackMark } from "#/components/screen-header";
import { AnimatedScrollView, LEAST_ROOM } from "#/components/scroll-view";
import { useStandsOnBottom } from "#/components/stands-on-bottom";
import { sticker, useTheme } from "#/lib/theme";

/** How long a sheet takes to its next height once it is let go. */
const SETTLE = { duration: 220 };
/** A flick goes on for this long (in seconds) before the height nearest to it is taken. */
const FLICK = 0.12;
/** A sheet hardly taller than its lower height has one height only. */
const WORTH_LOWERING = 48;
const CONTENT = { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 16 };

type HoldGesture = ReturnType<typeof Gesture.LongPress>;
type GestureRef = RefObject<GestureType | undefined>;
const SheetGestures = createContext<{ drag: GestureRef; scroll: GestureRef } | null>(null);

/**
 * For a gesture on something in the sheet that a moving finger must not end: the sheet is not
 * dragged by that finger until `gesture` has failed. What scrolls still does, as under any finger.
 */
export function useOverSheet(gesture: HoldGesture): HoldGesture {
  const sheet = useContext(SheetGestures);
  return sheet
    ? gesture.blocksExternalGesture(sheet.drag).simultaneousWithExternalGesture(sheet.scroll)
    : gesture;
}

/**
 * The card over the map. On a phone (`peek`) it is dragged, by its top or by its content where that
 * is at its start: between its full height, at which it opens, and a lower one that shows the map,
 * and further down to close it. Beside the map on a wide window it stands still.
 */
export function MapSheet({
  title,
  subtitle,
  leading,
  maxHeight,
  peek,
  tall = false,
  tabs,
  view,
  startsAt = 0,
  startsLow = false,
  onScroll,
  onRest,
  onBack,
  onClose,
  children,
}: {
  title: string;
  subtitle?: React.ReactNode;
  leading?: React.ReactNode;
  maxHeight: number;
  /** How much of it stays in sight at the lower height. Without it the card is not dragged. */
  peek?: number;
  /**
   * As tall as it may be, whatever is in it: for one whose content arrives late, so that nothing
   * above it moves when it does.
   */
  tall?: boolean;
  /** Between the header and what scrolls: the tabs of a sheet that has several views. */
  tabs?: React.ReactNode;
  /** Which of its views it shows: another one starts at its own top. */
  view?: string;
  /** How far down it opens. */
  startsAt?: number;
  /** It opens at its lower height: it was left there. */
  startsLow?: boolean;
  onScroll(y: number): void;
  /** Where a drag let it rest: at its lower height or not. */
  onRest?(low: boolean): void;
  onBack?(): void;
  /** Its ✕, and dragging it down. */
  onClose(): void;
  children: React.ReactNode;
}) {
  const { colors } = useTheme();
  const { t } = useTranslation("common");
  // Only where it opens: given again, it would scroll there again.
  const [from] = useState(() => ({ x: 0, y: startsAt }));

  const content = useAnimatedRef<Animated.ScrollView>();
  const scrolled = useScrollOffset(content);
  const shown = useRef(view);
  useLayoutEffect(() => {
    if (shown.current === view) return;
    shown.current = view;
    content.current?.scrollTo({ y: 0, animated: false });
  }, [content, view]);
  const height = useSharedValue(0);
  const top = useSharedValue(0);
  /** How far below its full height it is; out of sight until its height is known, where it opens lower. */
  const lowered = useSharedValue(startsLow ? maxHeight : 0);
  const resting = useSharedValue<"full" | "peek">(startsLow ? "peek" : "full");
  useAnimatedReaction(
    () => resting.value,
    (now, before) => {
      if (before !== null && now !== before && onRest) scheduleOnRN(onRest, now === "peek");
    },
  );
  /** The drag under way: whether it holds the sheet's top, and where the sheet and the finger were. */
  const drag = useSharedValue<{ byTop: boolean; sheet: number; finger: number } | null>(null);

  const lowerBy = (tallness: number) => {
    "worklet";
    const by = tallness - (peek ?? tallness);
    return by < WORTH_LOWERING ? 0 : by;
  };

  const dragRef = useRef<GestureType>(undefined);
  const scrollRef = useRef<GestureType>(undefined);
  const gestures = useMemo(() => ({ drag: dragRef, scroll: scrollRef }), []);
  // The list goes on scrolling under a finger that has left it, over the sheet's top or the map.
  const scrolling = Gesture.Native().withRef(scrollRef).shouldCancelWhenOutside(false);
  const pan = Gesture.Pan()
    .withRef(dragRef)
    .withTestId("map-sheet-drag")
    .enabled(peek !== undefined)
    .activeOffsetY([-8, 8])
    .failOffsetX([-16, 16])
    .simultaneousWithExternalGesture(scrolling)
    .onStart((event) => {
      drag.value = {
        byTop: event.y - event.translationY < top.value,
        sheet: lowered.value,
        finger: event.translationY,
      };
    })
    .onUpdate(({ translationY }) => {
      if (!drag.value) return;
      const { byTop, sheet, finger } = drag.value;
      const next = sheet + translationY - finger;
      // At its full height the content scrolls, until it is back at its start.
      if (next <= 0 || (!byTop && lowered.value === 0 && scrolled.value > 0)) {
        lowered.value = 0;
        drag.value = { byTop, sheet: 0, finger: translationY };
        return;
      }
      lowered.value = Math.min(next, height.value);
      if (!byTop) scrollTo(content, 0, 0, false);
    })
    .onFinalize(({ velocityY }) => {
      if (!drag.value) return;
      drag.value = null;
      if (lowered.value === 0) {
        resting.value = "full";
        return;
      }
      const lower = lowerBy(height.value);
      const aim = lowered.value + velocityY * FLICK;
      if (aim > (lower + height.value) / 2) {
        lowered.value = withTiming(height.value, SETTLE, (arrived) => {
          if (arrived) scheduleOnRN(onClose);
        });
        return;
      }
      resting.value = aim > lower / 2 && lower > 0 ? "peek" : "full";
      lowered.value = withTiming(resting.value === "peek" ? lower : 0, SETTLE);
    });

  // What is typed into is in sight.
  useEffect(() => {
    const typing = Keyboard.addListener("keyboardDidShow", () => {
      resting.value = "full";
      lowered.value = withTiming(0, SETTLE);
    });
    return () => typing.remove();
  }, [lowered, resting]);

  const card = useRef<HostInstance>(null);
  // Beside the map it leaves the toasts their room.
  const stands = useStandsOnBottom(card, useIsFocused() && peek !== undefined);
  const moved = useAnimatedStyle(() => ({ transform: [{ translateY: lowered.value }] }));
  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        ref={card}
        className="shrink rounded-[32px] bg-surface/95"
        style={[LEAST_ROOM, sticker(colors), tall ? { height: maxHeight } : { maxHeight }, moved]}
        testID="map-sheet"
        onLayout={({ nativeEvent: { layout } }) => {
          height.value = layout.height;
          stands();
          if (resting.value === "peek") lowered.value = lowerBy(layout.height);
        }}
      >
        <View
          onLayout={({ nativeEvent: { layout } }) => {
            top.value = layout.height;
          }}
        >
          {peek !== undefined && (
            <View
              testID="map-sheet-grabber"
              className="absolute top-2 h-1.5 w-10 self-center rounded-full bg-surface-3"
            />
          )}
          {/* Drawn by hand: the head of the map's sheet, with its way back and its cross. */}
          <View
            className={`min-h-14 flex-row items-center gap-1 px-3 ${peek === undefined ? "pt-2" : "pt-4"}`}
          >
            {onBack && (
              <IconButton
                testID="map-sheet-back"
                label={t("actions.back")}
                icon={<BackMark size={20} />}
                onPress={onBack}
              />
            )}
            {leading}
            <View className="min-w-0 flex-1 px-2">
              <Heading>{title}</Heading>
              {subtitle && <Text className="text-xs font-bold text-ink-soft">{subtitle}</Text>}
            </View>
            <IconButton
              testID="map-sheet-close"
              label={t("actions.close")}
              icon={<X size={20} color={colors.ink} />}
              onPress={onClose}
            />
          </View>
          {tabs && <View className="px-4 pt-1 pb-2">{tabs}</View>}
        </View>
        <GestureDetector gesture={scrolling}>
          <AnimatedScrollView
            ref={content}
            className="shrink"
            contentContainerStyle={CONTENT}
            contentOffset={from}
            onScroll={({ nativeEvent: { contentOffset } }) => onScroll(contentOffset.y)}
            keyboardDismissMode="on-drag"
          >
            <SheetGestures.Provider value={gestures}>{children}</SheetGestures.Provider>
          </AnimatedScrollView>
        </GestureDetector>
      </Animated.View>
    </GestureDetector>
  );
}
