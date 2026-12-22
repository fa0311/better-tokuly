import { NavigationContext } from "expo-router/react-navigation";
import { useContext, useSyncExternalStore } from "react";

const nothing = () => () => {};

/** Whether the screen this is in is the one in front (always, outside any screen). */
export function useScreenInFront(): boolean {
  const navigation = useContext(NavigationContext);
  return useSyncExternalStore(
    navigation
      ? (changed) => {
          const off = [
            navigation.addListener("focus", changed),
            navigation.addListener("blur", changed),
          ];
          return () => {
            for (const stop of off) stop();
          };
        }
      : nothing,
    () => navigation?.isFocused() ?? true,
  );
}
