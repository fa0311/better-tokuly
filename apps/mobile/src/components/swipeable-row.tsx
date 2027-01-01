import type { ReactNode } from "react";
import { useRef } from "react";
import { Text, View } from "react-native";
import Swipeable, {
  type SwipeableMethods,
  SwipeDirection,
} from "react-native-gesture-handler/ReanimatedSwipeable";
import { useHaptics } from "#/features/settings/preferences";
import { type ColorName, INK_ON_BRIGHT, useTheme } from "#/lib/theme";

export interface SwipeAction {
  key: string;
  label: string;
  /** Drawn in the colour that stands on the fill. */
  icon?(ink: string): ReactNode;
  /** The colour behind it: `danger` for what removes, `brand` for the rest. */
  tone?: "brand" | "danger" | "ink";
  onPress(): void;
}

/** The fill and what stands on it. */
const LOOK: Record<NonNullable<SwipeAction["tone"]>, { fill: ColorName; ink: ColorName | null }> = {
  brand: { fill: "brand", ink: "on-brand" },
  danger: { fill: "danger", ink: null },
  ink: { fill: "ink-soft", ink: "surface" },
};

/** How far a row is swiped before letting go takes its action. */
const THRESHOLD = 88;

/**
 * A row whose one frequent action is a swipe away (mark read, archive, delete), as the web's
 * rows offer it in their menu: swiped far enough and let go, the action runs and the row comes
 * back (a removed row then leaves its list). `left` is revealed by a swipe to the right, `right`
 * by a swipe to the left. The same actions are the row's accessibility actions, and every
 * screen keeps them in the row's menu too: a swipe is never the only way.
 */
export function SwipeableRow({
  left,
  right,
  children,
  testID,
}: {
  left?: SwipeAction;
  right?: SwipeAction;
  children: ReactNode;
  testID?: string;
}) {
  const row = useRef<SwipeableMethods>(null);
  const vibrate = useHaptics();
  const actions = [left, right].filter((action): action is SwipeAction => action !== undefined);
  const run = (action: SwipeAction | undefined) => {
    row.current?.close();
    if (!action) return;
    vibrate("light");
    action.onPress();
  };
  return (
    <Swipeable
      ref={row}
      friction={1.5}
      leftThreshold={THRESHOLD}
      rightThreshold={THRESHOLD}
      overshootLeft={false}
      overshootRight={false}
      renderLeftActions={left ? () => <Behind action={left} side="left" /> : undefined}
      renderRightActions={right ? () => <Behind action={right} side="right" /> : undefined}
      // The direction is the row's movement: moving right shows the left panel.
      onSwipeableOpen={(direction) => run(direction === SwipeDirection.RIGHT ? left : right)}
    >
      {/* The page's colour behind the row, or a card's round corners let the actions through. */}
      <View
        testID={testID}
        className="bg-bg"
        accessibilityActions={actions.map((action) => ({ name: action.key, label: action.label }))}
        onAccessibilityAction={(event) =>
          run(actions.find((action) => action.key === event.nativeEvent.actionName))
        }
      >
        {children}
      </View>
    </Swipeable>
  );
}

/** What shows under the row as it moves: the action's colour, icon and name, on the side it comes from. */
function Behind({ action, side }: { action: SwipeAction; side: "left" | "right" }) {
  const { colors } = useTheme();
  const { fill, ink: named } = LOOK[action.tone ?? "brand"];
  const ink = named ? colors[named] : INK_ON_BRIGHT;
  return (
    <View
      className={`flex-1 flex-row items-center gap-2 px-6 ${side === "left" ? "justify-start" : "justify-end"}`}
      style={{ backgroundColor: colors[fill] }}
    >
      {action.icon?.(ink)}
      <Text className="font-black" style={{ color: ink }}>
        {action.label}
      </Text>
    </View>
  );
}
