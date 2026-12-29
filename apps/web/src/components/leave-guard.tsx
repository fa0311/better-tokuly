import { useBlocker } from "@tanstack/react-router";
import { withForm } from "@tokuly/core/form";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { ConfirmDialog } from "#/components/ui/confirm";
import { UnsentChoices } from "#/components/unsent-choices";
import { guardsPage } from "#/lib/followed-link";
import { InOverlay } from "#/lib/overlay-history";
import { useHoldPage } from "#/lib/use-hold-page";
import { useTranslation } from "#/lib/use-translation";

export interface LeaveGuard {
  /** The question; the screen draws it. */
  question: ReactNode;
  /** Goes on with `go`, after asking when there is unsaved work (another item opened on the same page). */
  ask(go: () => void): void;
  /** Leaves without asking: what was typed is saved, or the thing it was about is gone. */
  leave(go: () => Promise<void> | void): Promise<void>;
}

/**
 * Holds an editor with unsaved work when it is about to be left (a link, back, the tab closed) and
 * asks first, as the app's `useLeaveGuard`. A change of the address that stays on the page (a tab
 * in `?tab=`) loses nothing and is let through. A save that leaves the page navigates in `leave`:
 * the form still counts as changed in the moment the answer arrives.
 *
 * In something open over the page (a dialog, a sheet) that one asks, however it is closed, and closes before the page
 * is left: here it is only told what is unsaved, so that one press gets one question.
 */
export function useLeaveGuard(unsaved: boolean): LeaveGuard {
  const { t } = useTranslation("common");
  useHoldPage(unsaved);
  const inOverlay = useContext(InOverlay);
  const latest = useRef(unsaved);
  useLayoutEffect(() => {
    latest.current = unsaved;
  });
  const leaving = useRef(false);
  const [held] = useState(() => () => latest.current && !leaving.current);
  const [shouldBlockFn] = useState(
    () =>
      ({ current, next }: { current: { pathname: string }; next: { pathname: string } }) =>
        !inOverlay && held() && next.pathname !== current.pathname,
  );
  useEffect(() => (inOverlay ? undefined : guardsPage(held)), [inOverlay, held]);
  const [leave] = useState(() => async (go: () => Promise<void> | void) => {
    leaving.current = true;
    try {
      await go();
    } finally {
      // The same screen may still be there (a new address for the same thing).
      leaving.current = false;
    }
  });
  const blocker = useBlocker({ shouldBlockFn, enableBeforeUnload: held, withResolver: true });
  /** What waits for the answer to `ask`. */
  const [waiting, setWaiting] = useState<{ go(): void } | null>(null);

  return {
    ask: (go) => (held() ? setWaiting({ go }) : go()),
    leave,
    question: (
      <>
        {inOverlay && <UnsentChoices changed={unsaved} />}
        <ConfirmDialog
          open={blocker.status === "blocked" || waiting !== null}
          onOpenChange={(open) => {
            if (open) return;
            setWaiting(null);
            blocker.reset?.();
          }}
          title={t("unsaved.title")}
          confirmLabel={t("unsaved.leave")}
          cancelLabel={t("unsaved.keep")}
          danger
          onConfirm={() => {
            setWaiting(null);
            waiting?.go();
            blocker.proceed?.();
          }}
        />
      </>
    ),
  };
}

interface Unsaved {
  hold(form: string, unsaved: boolean): void;
  leave: LeaveGuard["leave"];
}
const UnsavedContext = createContext<Unsaved | null>(null);

function useUnsavedForms(): Unsaved {
  const forms = useContext(UnsavedContext);
  if (!forms) throw new Error("a form of several is outside <UnsavedForms>");
  return forms;
}

/** Around a page of several forms, each saved by itself: leaving it asks once for all of them. */
export function UnsavedForms({ children }: { children: ReactNode }) {
  const [forms, setForms] = useState<readonly string[]>([]);
  const { leave, question } = useLeaveGuard(forms.length > 0);
  const [hold] = useState(
    () => (form: string, unsaved: boolean) => setForms((held) => withForm(held, form, unsaved)),
  );
  return (
    <UnsavedContext.Provider value={{ hold, leave }}>
      {children}
      {question}
    </UnsavedContext.Provider>
  );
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
