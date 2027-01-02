import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { type HostInstance, View } from "react-native";
import { Button } from "#/components/button";
import { useFitsBesideTitle } from "#/components/header-room";

/** The air round the controls of the header, by what stands at the screen's edge, and between them. */
const AROUND_PILL = 20;
const AROUND_ICON = 12;
const BETWEEN = 4;

/** The button of a header that has words: where they would leave the title too little room, its icon stands alone. */
export interface WordedButton {
  words: string;
  icon: ReactNode;
  testID?: string;
  disabled?: boolean;
  onPress(): void;
}

/**
 * What stands at the header's end: a button with words, and the icons (`IconButton`) before and after it. It is in
 * the header, not in the screen (`headerRight`): there it knows the title it is beside (`header-room.ts`).
 */
export function HeaderControls({
  before,
  after,
  children: button,
}: {
  before?: ReactNode;
  after?: ReactNode;
  children: false | WordedButton;
}) {
  const [widthBefore, setWidthBefore] = useState(0);
  const [widthAfter, setWidthAfter] = useState(0);
  const [whole, setWhole] = useState(0);
  const inWhole = useRef<HostInstance>(null);
  // Before it is drawn, so that the words are not seen going; `onLayout` tells of what changes later.
  useLayoutEffect(() => {
    inWhole.current?.measure((_x, _y, width) => setWhole(width));
  });
  const around = after ? AROUND_ICON : AROUND_PILL;
  const beside = (width: number) => (width ? width + BETWEEN : 0);
  const fits = useFitsBesideTitle(around + beside(widthBefore) + whole + beside(widthAfter));
  return (
    // A view of its own, with the button's shadow in it: what the native header holds is cut at its edge.
    <View
      collapsable={false}
      className={`flex-row items-center gap-1 py-1.5 pl-2 ${after ? "pr-1" : "pr-3"}`}
    >
      {before && <Icons onWidth={setWidthBefore}>{before}</Icons>}
      {button && (
        <>
          <Button
            testID={button.testID}
            size="sm"
            icon={button.icon}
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
              <Button size="sm" icon={button.icon}>
                {button.words}
              </Button>
            </View>
          </View>
        </>
      )}
      {after && <Icons onWidth={setWidthAfter}>{after}</Icons>}
    </View>
  );
}

/** The icons on one side of the button, which say how wide they are. */
function Icons({ onWidth, children }: { onWidth(width: number): void; children: ReactNode }) {
  const row = useRef<HostInstance>(null);
  useLayoutEffect(() => {
    row.current?.measure((_x, _y, width) => onWidth(width));
  });
  return (
    <View
      ref={row}
      className="flex-row items-center gap-1"
      onLayout={({ nativeEvent }) => onWidth(nativeEvent.layout.width)}
    >
      {children}
    </View>
  );
}
