import { type Decided, type DecidedList, decidedList } from "@tokuly/core/decided";
import { NavigationContext, NavigationRouteContext } from "expo-router/react-navigation";
import { Check } from "lucide-react-native";
import { type ReactNode, useContext, useEffect, useState } from "react";
import { View } from "react-native";
import { FitText } from "#/components/fit-text";
import { useIsCurrentPage } from "#/components/tabs";
import { useTheme } from "#/lib/theme";

/** Calls `left` when the person goes to another tab of the app, not when a page comes over this one. */
function useTabLeft(left: () => void): void {
  const navigation = useContext(NavigationContext);
  const key = useContext(NavigationRouteContext)?.key;
  useEffect(
    () =>
      navigation?.addListener("blur", () => {
        // The state does not say what kind of navigator it is of (`type` is not there in a state a link made); only
        // a tab's navigation can jump to another tab.
        const { routes, index } = navigation.getState();
        if ("jumpTo" in navigation && routes[index]?.key !== key) left();
      }),
    [navigation, key, left],
  );
}

/**
 * A list whose rows leave it once they are decided (a request, an invitation), as the web's. The next row would come
 * under the finger that has just decided, so a decided one stays where it is and says what was decided
 * (`DecisionPlace`), until the list is opened again: a page that comes over it leaves it as it is, another page of its
 * `TabPages` or another tab ends it. `list` names what is listed (a filter, a search): another one begins without
 * them. `keyOf` names a row as it waits now: one that is handed in again is another.
 */
export function useDecided<T>(
  now: readonly T[],
  keyOf: (row: T) => string,
  list = "",
): DecidedList<T> {
  const [last, setLast] = useState<Decided<T>>();
  const [forget] = useState(() => () => setLast(undefined));
  const seen = useIsCurrentPage();
  useEffect(() => {
    if (!seen) forget();
  }, [seen, forget]);
  useTabLeft(forget);
  return decidedList({ now, keyOf, list }, last, setLast);
}

/** Around what decides on a row: once it is decided (`said`), the words stand there, in the same room. */
export function DecisionPlace({
  said,
  className = "",
  color,
  children,
}: {
  said: string | undefined;
  /** Of the place; what it pads is around the words too. */
  className?: string;
  /** Of the words, on a ground that is no paper. */
  color?: string;
  children: ReactNode;
}) {
  const { colors } = useTheme();
  const decided = said !== undefined;
  return (
    <View className={className}>
      <View>
        <View
          style={decided && { opacity: 0 }}
          pointerEvents={decided ? "none" : "auto"}
          accessibilityElementsHidden={decided}
          importantForAccessibility={decided ? "no-hide-descendants" : "auto"}
        >
          {children}
        </View>
        {decided && (
          <View
            testID="decided"
            // A second tap where the button was does nothing, and does not open the row either.
            onStartShouldSetResponder={() => true}
            className="absolute inset-0 flex-row items-center gap-1.5"
          >
            <Check size={16} color={color ?? colors["ink-soft"]} />
            <View className="min-w-0 flex-1">
              <FitText
                size={14}
                smallest={11}
                lines={2}
                className="text-sm font-bold text-ink-soft"
                style={color ? { color } : undefined}
              >
                {said}
              </FitText>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}
