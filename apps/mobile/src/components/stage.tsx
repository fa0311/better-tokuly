import type { ReactNode } from "react";
import { View } from "react-native";
import { StageTheme, useAccountThemes } from "#/lib/theme";
import { type Bars, SystemBars } from "./system-bars";

/** The options of a screen that is a stage: it is black before anything of it is drawn, and while it fades in. */
export const STAGE_SCREEN = { contentStyle: { backgroundColor: "#000000" } } as const;

/**
 * A black stage for video (the shorts feed): everything on it, the empty
 * state and its button included, takes the dark theme, so white controls
 * never end up on the light paper. `bars`: which of the system's bars lie on it (`bottom` under a
 * header, `none` between one and the tabs).
 */
export function DarkStage({
  children,
  testID,
  bars = "both",
}: {
  children: ReactNode;
  testID?: string;
  bars?: Bars | "none";
}) {
  const dark = useAccountThemes().dark;
  return (
    <StageTheme.Provider value={dark}>
      <View testID={testID} className="flex-1 bg-black" style={dark.variables}>
        {bars !== "none" && <SystemBars on="dark" bars={bars} />}
        {children}
      </View>
    </StageTheme.Provider>
  );
}
