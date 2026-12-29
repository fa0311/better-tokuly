import { NavigationContext } from "expo-router/react-navigation";
import { useContext, useLayoutEffect, useState } from "react";

/** Whether the screen this is in is the one in front (always, outside any screen). */
export function useScreenInFront(): boolean {
  const navigation = useContext(NavigationContext);
  const [inFront, setInFront] = useState(true);
  // Before anything is drawn: the navigator is not to be asked during a render.
  useLayoutEffect(() => {
    if (!navigation) return;
    setInFront(navigation.isFocused());
    // The event itself is the answer: what `isFocused()` says while it is told hangs on the order of the
    // router's effects, which is another one under Jest than on a phone.
    const off = [
      navigation.addListener("focus", () => setInFront(true)),
      navigation.addListener("blur", () => setInFront(false)),
    ];
    return () => {
      for (const stop of off) stop();
    };
  }, [navigation]);
  return inFront;
}
