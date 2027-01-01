import { endOf } from "@tokuly/core/toast";
import { useIsFocused } from "expo-router";
import { HeaderHeightContext } from "expo-router/react-navigation";
import { type ReactNode, useContext, useEffect, useId, useRef, useState } from "react";
import { type HostInstance, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  BAR,
  type Frame,
  InFrame,
  type Part,
  UnderHeader,
  useTops,
} from "#/components/stands-on-top";

/**
 * One screen of a navigator, its native header included: says how far down it has controls (`stands-on-top.tsx`),
 * and to what is in it whether it is under a header.
 */
export function ScreenTop({
  underHeader,
  children,
}: {
  /** The screen's options say so (`headerShown`). */
  underHeader: boolean;
  children: ReactNode;
}) {
  const id = useId();
  const box = useRef<HostInstance>(null);
  const focused = useIsFocused();
  const header = useContext(HeaderHeightContext) ?? 0;
  const { top } = useSafeAreaInsets();
  const width = useRef(0);
  const now = useRef({ focused, header, start: 0 });
  now.current = { focused, header, start: Math.max(header, top + BAR) };
  const [frame] = useState<Frame>(() => {
    const held: Frame["parts"] = new Map();
    const sticking: Frame["sticking"] = new Map();
    const feet: Frame["feet"] = new Set();
    const bars: Frame["bars"] = new Map();
    const players: Frame["players"] = new Set();
    const measure = () => {
      const { focused, header, start } = now.current;
      const around = box.current;
      if (!around || !focused) return;
      const parts: Part[] = [];
      // Within the screen, not in the window: where it stands once a screen that slides in has.
      for (const [ref, { beside, comes, scrolled }] of held)
        ref.current?.measureLayout(around, (x, y, _width, height) => {
          const top = header + y - (scrolled?.current ?? 0);
          if (height > 0)
            parts.push({
              top,
              bottom: top + height,
              side: beside ? width.current - x : undefined,
              comes,
            });
        });
      for (const [line, { scroller, under }] of sticking)
        line.current?.measureLayout(around, (_x, _y, _width, height) =>
          scroller.current?.getNativeScrollRef()?.measureLayout(around, (_x, y) => {
            const top = header + y + under;
            parts.push({ top, bottom: top + height });
          }),
        );
      let foot: number | undefined;
      for (const ref of feet)
        ref.current?.measureLayout(around, (x) => {
          foot = x;
        });
      const end = endOf(start, parts);
      const lasting = endOf(
        start,
        parts.filter((part) => !part.comes),
      );
      const side = Math.max(0, ...parts.map((part) => part.side ?? 0));
      const bar = Math.max(0, ...bars.values());
      const plays = players.size > 0;
      const before = useTops.getState().tops[id];
      if (
        before?.end !== end ||
        before.lasting !== lasting ||
        before.side !== side ||
        before.foot !== foot ||
        before.bar !== bar ||
        before.plays !== plays
      )
        useTops.setState(({ tops }) => ({
          tops: { ...tops, [id]: { end, lasting, side, foot, bar, plays } },
        }));
    };
    return { parts: held, sticking, feet, bars, players, measure };
  });
  useEffect(() => {
    if (!focused) return;
    frame.measure();
    return () => useTops.setState(({ tops: { [id]: _gone, ...tops } }) => ({ tops }));
  }, [id, frame, focused, header, top]);
  return (
    <InFrame.Provider value={frame}>
      <View
        ref={box}
        collapsable={false}
        style={{ flex: 1 }}
        onLayout={({ nativeEvent }) => {
          width.current = nativeEvent.layout.width;
          frame.measure();
        }}
      >
        <UnderHeader.Provider value={underHeader}>{children}</UnderHeader.Provider>
      </View>
    </InFrame.Provider>
  );
}
