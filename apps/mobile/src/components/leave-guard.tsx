import { withForm } from "@tokuly/core/form";
import { usePreventRemove } from "expo-router";
import { NavigationContext, NavigationRouteContext } from "expo-router/react-navigation";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { confirm } from "#/components/confirm";
import { currentSheetHost, SheetHostScope } from "#/components/sheet";
import { SheetTexts, UnsentChoices } from "#/components/sheet-text";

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

export interface UnsavedGuard {
  /** Asks, then goes on with `go` (another item opened on the same screen). */
  ask(go: () => void): void;
  /** Leaves without asking: what was typed is saved, or the thing it was about is gone. */
  leave(go: () => void): void;
}

/** `useLeaveGuard` with the one question for changes that were not saved, as the web's. */
export function useUnsavedGuard(unsaved: boolean): UnsavedGuard {
  const { t } = useTranslation("common");
  const [left, setLeft] = useState<{ go(): void }>();
  const ask = (go: () => void) =>
    void confirm({
      title: t("unsaved.title"),
      confirmLabel: t("unsaved.leave"),
      cancelLabel: t("unsaved.keep"),
      danger: true,
      onConfirm: go,
    });
  useLeaveGuard(unsaved && !left, ask);
  // In an effect: the guard above has to be off by then.
  useEffect(() => left?.go(), [left]);
  return { ask, leave: (go) => setLeft({ go }) };
}

/**
 * Asks over what was attached to words that are kept as a draft themselves, wherever they are written: the
 * open sheet asks before it closes, a screen before it is left.
 */
export function AsksOverAttached({ attached }: { attached: boolean }) {
  const inSheet = useContext(SheetTexts) !== null;
  useUnsavedGuard(attached && !inSheet);
  return <UnsentChoices changed={attached} />;
}

interface Unsaved {
  hold(form: string, unsaved: boolean): void;
  leave: UnsavedGuard["leave"];
}
const UnsavedContext = createContext<Unsaved | null>(null);

function useUnsavedForms(): Unsaved {
  const forms = useContext(UnsavedContext);
  if (!forms) throw new Error("a form of several is outside <UnsavedForms>");
  return forms;
}

/** Around a screen of several forms, each saved by itself: leaving it asks once for all of them. */
export function UnsavedForms({ children }: { children: ReactNode }) {
  const [forms, setForms] = useState<readonly string[]>([]);
  const { leave } = useUnsavedGuard(forms.length > 0);
  const [hold] = useState(
    () => (form: string, unsaved: boolean) => setForms((held) => withForm(held, form, unsaved)),
  );
  return <UnsavedContext.Provider value={{ hold, leave }}>{children}</UnsavedContext.Provider>;
}

/** One form of an `UnsavedForms`: whether it holds what was not saved. */
export function useUnsavedForm(unsaved: boolean): void {
  const form = useId();
  const { hold } = useUnsavedForms();
  useLayoutEffect(() => {
    if (!unsaved) return;
    hold(form, true);
    return () => hold(form, false);
  }, [form, hold, unsaved]);
}

/** `leave` of the guard of the `UnsavedForms` around. */
export const useLeaveForms = () => useUnsavedForms().leave;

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
