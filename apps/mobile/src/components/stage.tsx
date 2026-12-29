import { type ReactNode, useContext } from "react";
import { View } from "react-native";
import { AccountThemes, StageTheme } from "#/lib/theme";
import { type Bars, SystemBars } from "./system-bars";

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
  const dark = useContext(AccountThemes).dark;
  return (
    <StageTheme.Provider value={dark}>
      <View testID={testID} className="flex-1 bg-black" style={dark.variables}>
        {bars !== "none" && <SystemBars on="dark" bars={bars} />}
        {children}
      </View>
    </StageTheme.Provider>
  );
}
