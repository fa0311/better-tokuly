import { useEffect, useId } from "react";
import { Platform, Text, View } from "react-native";
import { create } from "zustand";
import { sticker, useTheme } from "#/lib/theme";

/**
 * What went wrong while a sheet is open, said in the sheet. Android draws a sheet in a window of
 * its own above everything else, toasts too: an error said only up there is dimmed, or behind the
 * sheet. iOS shows its toasts over sheets, and needs none of this.
 */

/** As long as a toast stays (`Toaster`). */
const STAYS_MS = 4000;

const useErrors = create<{
  /** The sheets open now, the one in front last. */
  open: string[];
  said: { sheet: string; message: string } | null;
}>(() => ({ open: [], said: null }));

/** Says `message` in the sheet in front, when one is open (`toast.error` calls it). */
export function sayInSheet(message: string): void {
  const sheet = useErrors.getState().open.at(-1);
  if (sheet) useErrors.setState({ said: { sheet, message } });
}

/** The error's place in a sheet: over its top edge, so that nothing under a finger moves. */
export function SheetError({ visible }: { visible: boolean }) {
  return Platform.OS === "android" && visible ? <Place /> : null;
}

function Place() {
  const { colors } = useTheme();
  const sheet = useId();
  useEffect(() => {
    useErrors.setState(({ open }) => ({ open: [...open, sheet] }));
    return () =>
      useErrors.setState(({ open, said }) => ({
        open: open.filter((other) => other !== sheet),
        said: said?.sheet === sheet ? null : said,
      }));
  }, [sheet]);
  const said = useErrors((state) => (state.said?.sheet === sheet ? state.said : null));
  useEffect(() => {
    if (!said) return;
    const over = setTimeout(
      () => useErrors.setState((state) => (state.said === said ? { said: null } : state)),
      STAYS_MS,
    );
    return () => clearTimeout(over);
  }, [said]);
  if (!said) return null;
  return (
    <View pointerEvents="none" className="absolute inset-x-3 top-1 z-10">
      <Text
        testID="sheet-error"
        accessibilityLiveRegion="polite"
        className="rounded-2xl bg-surface px-4 py-3 text-center text-sm font-black text-danger"
        style={sticker(colors, "sm")}
      >
        {said.message}
      </Text>
    </View>
  );
}
