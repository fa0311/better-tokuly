import { TurboModuleRegistry } from "react-native";
import type { HomeWidgets } from "./home-widget";

export type { HomeWidgets } from "./home-widget";

/** `null` in a build from before the library was added, which has no widget either. */
export const homeWidgets: HomeWidgets | null = TurboModuleRegistry.get("AndroidWidget")
  ? (require("react-native-android-widget") as HomeWidgets)
  : null;
