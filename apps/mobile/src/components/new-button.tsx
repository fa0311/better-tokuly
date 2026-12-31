import { Stack } from "expo-router";
import { Plus } from "lucide-react-native";
import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { type HostInstance, View } from "react-native";
import { Button } from "#/components/button";
import { useFitsBesideTitle } from "#/components/header-room";
import { useTheme } from "#/lib/theme";

/**
 * The button that makes a new one of what the screen lists. It is in the screen's header on every
 * screen with one, and looks the same there; the web has the same component. A screen whose tabs
 * list different things draws the open tab's. Where its words would leave the title too little room
 * (`header-room.ts`), its icon stands alone and a screen reader says the words.
 */
export function NewButton({
  children,
  onPress,
  disabled,
  testID,
  beside,
  shown = true,
}: {
  /** What it makes, in words. */
  children: string;
  onPress(): void;
  disabled?: boolean;
  testID?: string;
  /** The header's other controls, before it. */
  beside?: ReactNode;
  /** Not on a tab that lists nothing one makes: the header keeps what a screen set until told. */
  shown?: boolean;
}) {
  return (
    <Stack.Screen
      options={{
        headerRight: () => (
          <Controls beside={beside}>
            {shown && { words: children, testID, disabled, onPress }}
          </Controls>
        ),
      }}
    />
  );
}

/** The air round the controls of the header, and between them. */
const AROUND = 20;
const BETWEEN = 4;

/** What stands at the header's end. It is in the header, not in the screen: there it knows the title it is beside. */
function Controls({
  beside,
  children: button,
}: {
  beside: ReactNode;
  children: false | { words: string; testID?: string; disabled?: boolean; onPress(): void };
}) {
  const { colors } = useTheme();
  const [others, setOthers] = useState(0);
  const [whole, setWhole] = useState(0);
  const inOthers = useRef<HostInstance>(null);
  const inWhole = useRef<HostInstance>(null);
  // Before it is drawn, so that the words are not seen going; `onLayout` tells of what changes later.
  useLayoutEffect(() => {
    inOthers.current?.measure((_x, _y, width) => setOthers(width));
    inWhole.current?.measure((_x, _y, width) => setWhole(width));
  });
  const fits = useFitsBesideTitle(AROUND + others + (others ? BETWEEN : 0) + whole);
  const icon = <Plus size={16} color={colors["on-brand"]} />;
  return (
    // A view of its own, with the button's shadow in it: what the native header holds is cut at its edge.
    <View collapsable={false} className="flex-row items-center gap-1 py-1.5 pr-3 pl-2">
      {beside && (
        <View
          ref={inOthers}
          className="flex-row items-center gap-1"
          onLayout={({ nativeEvent }) => setOthers(nativeEvent.layout.width)}
        >
          {beside}
        </View>
      )}
      {button && (
        <>
          <Button
            testID={button.testID}
            size="sm"
            icon={icon}
            iconAlone={!fits}
            disabled={button.disabled}
            onPress={button.onPress}
          >
            {button.words}
          </Button>
          {/* Never seen: the button with its words, whichever of the two stands there. */}
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            pointerEvents="none"
            className="absolute h-0 w-[4000px] flex-row overflow-hidden"
          >
            <View ref={inWhole} onLayout={({ nativeEvent }) => setWhole(nativeEvent.layout.width)}>
              <Button size="sm" icon={icon}>
                {button.words}
              </Button>
            </View>
          </View>
        </>
      )}
    </View>
  );
}
