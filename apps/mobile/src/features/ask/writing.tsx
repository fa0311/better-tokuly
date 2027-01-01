import { type ComponentProps, type ReactNode, useContext, useRef } from "react";
import { View } from "react-native";
import { FillsDown } from "#/components/held";
import { KeyboardFormWithBar } from "#/components/keyboard";
import { type Part, Reveal } from "#/components/reveal";
import { SafeAreaView } from "#/components/safe-area";

/**
 * A page on which something is written to somebody or about a question: what goes with the words and what sends them
 * (`WritingBar`) stand at its foot and ride on the keyboard, however high what is over the field is. Without a `bar`
 * there is nothing to write.
 */
export function WritingPage({
  testID,
  bar,
  refreshControl,
  children,
}: {
  testID: string;
  bar: ReactNode;
  refreshControl?: ComponentProps<typeof KeyboardFormWithBar>["refreshControl"];
  children: ReactNode;
}) {
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      <KeyboardFormWithBar
        testID={testID}
        contentContainerClassName="gap-4 px-4 pt-4 pb-6"
        refreshControl={refreshControl}
        bar={bar}
      >
        <FillsDown>{children}</FillsDown>
      </KeyboardFormWithBar>
    </SafeAreaView>
  );
}

/** A field of a `WritingPage` and what is to be read before it is sent: while it is typed in, all of it is over the bar. */
export function ReadWhileWriting({ children }: { children: ReactNode }) {
  const reveal = useContext(Reveal);
  const all = useRef<Part>(null);
  return (
    <View
      ref={all}
      collapsable={false}
      onFocus={() => all.current && reveal(all.current)}
      className="gap-3"
    >
      {children}
    </View>
  );
}

/** How wide one and two tiles of `Attached` are. */
const TILES = { one: "w-[84px]", two: "w-[175px]" } as const;

/** The pictures and the stamp of what is written, and beside them its choice and its button. */
export function WritingBar({
  attached,
  tiles = "one",
  children,
}: {
  attached?: ReactNode;
  tiles?: keyof typeof TILES;
  children: ReactNode;
}) {
  return (
    // Drawn by hand: the tools of what is written and its button, on the keyboard.
    <View className="flex-row items-center gap-3 border-t border-line bg-surface px-4 py-2">
      {attached && <View className={TILES[tiles]}>{attached}</View>}
      <View className="min-w-0 flex-1 gap-2">{children}</View>
    </View>
  );
}
