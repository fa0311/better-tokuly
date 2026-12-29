import { usePreventRemove } from "expo-router";
import { NavigationContext, NavigationRouteContext } from "expo-router/react-navigation";
import { type ReactNode, useState } from "react";
import { currentSheetHost, SheetHostScope } from "#/components/sheet";

/**
 * Holds a screen with unsaved work when it is about to be left (the back button, the gesture, a
 * link) and asks first: `ask` shows the question and calls `leave` on a yes, which goes on with
 * what was held back. Dispatching the held action again by hand would only be held back again.
 */
export function useLeaveGuard(unsaved: boolean, ask: (leave: () => void) => void): void {
  const [leaving, setLeaving] = useState(false);
  usePreventRemove(unsaved && !leaving, ({ repeat }) =>
    ask(() => {
      setLeaving(true);
      repeat();
    }),
  );
}

/**
 * Around a sheet of the screen's own that is what `ask` shows, where the question has more answers than
 * `confirm()`'s two. A link opens its page over the form, and the next one may close both: the question
 * is then about a screen that is not in front, where a sheet of that screen is put away, and drawn in a
 * modal nobody sees. Asked here it is of no screen, as `confirm()`'s is, and drawn over whatever is in
 * front when it is `asked`.
 */
export function LeaveQuestion({ asked, children }: { asked: boolean; children: ReactNode }) {
  // Kept while it closes: a sheet that changes its host is another sheet.
  const [over, setOver] = useState({ asked, host: currentSheetHost() });
  if (over.asked !== asked) setOver({ asked, host: asked ? currentSheetHost() : over.host });
  return (
    <SheetHostScope value={over.host}>
      <NavigationContext.Provider value={undefined}>
        <NavigationRouteContext.Provider value={undefined}>
          {children}
        </NavigationRouteContext.Provider>
      </NavigationContext.Provider>
    </SheetHostScope>
  );
}
