import { useBlocker } from "@tanstack/react-router";
import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { ConfirmDialog } from "#/components/ui/confirm";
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
 */
export function useLeaveGuard(unsaved: boolean): LeaveGuard {
  const { t } = useTranslation("common");
  useHoldPage(unsaved);
  const latest = useRef(unsaved);
  useLayoutEffect(() => {
    latest.current = unsaved;
  });
  const leaving = useRef(false);
  const [held] = useState(() => () => latest.current && !leaving.current);
  const [shouldBlockFn] = useState(
    () =>
      ({ current, next }: { current: { pathname: string }; next: { pathname: string } }) =>
        held() && next.pathname !== current.pathname,
  );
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
    ),
  };
}
