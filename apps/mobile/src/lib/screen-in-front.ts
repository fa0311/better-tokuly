import { NavigationContext } from "expo-router/react-navigation";
import { useContext, useLayoutEffect, useState } from "react";

/** Whether the screen this is in is the one in front (always, outside any screen). */
export function useScreenInFront(): boolean {
  const navigation = useContext(NavigationContext);
  const [inFront, setInFront] = useState(true);
  // Before anything is drawn: the navigator is not to be asked during a render.
  useLayoutEffect(() => {
    if (!navigation) return;
    const look = () => setInFront(navigation.isFocused());
    look();
    const off = [navigation.addListener("focus", look), navigation.addListener("blur", look)];
    return () => {
      for (const stop of off) stop();
    };
  }, [navigation]);
  return inFront;
}
