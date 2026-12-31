import { sendYes } from "@tokuly/core/actions";
import { type ReactNode, useRef, useState } from "react";
import { useTranslation } from "#/lib/use-translation";
import { Button, type ButtonProps } from "./button";
import { Dialog } from "./dialog";

/**
 * The foot of a dialog, or of a form in a page, with more answers than one that acts and the way out,
 * each a `block` button: a line each, in every language and width, never two on one and one under it.
 * What acts comes first, the way out last.
 */
export function StackedAnswers({ children }: { children: ReactNode }) {
  return <div className="flex w-full flex-col gap-2">{children}</div>;
}

/**
 * An answer that acts. While it is on its way (`sent`) it takes no press and keeps the focus: a button that is off
 * loses it, and the next Tab would lead a person at the keyboard to the page behind the question.
 */
function Answer({
  sent,
  waiting,
  disabled,
  onClick,
  ...look
}: Omit<ButtonProps, "loading" | "busy"> & {
  sent: boolean;
  /** One of the question's answers is on its way. */ waiting: boolean;
}) {
  return (
    <Button
      {...look}
      className="aria-disabled:opacity-50"
      busy={sent}
      aria-disabled={sent || undefined}
      disabled={waiting ? !sent : disabled}
      onClick={sent ? undefined : onClick}
    />
  );
}

/** What a yes does: `send` for what goes to the server, `onConfirm` for the rest. */
type Yes =
  | {
      /** Says a refusal itself, then rejects or resolves with `REFUSED` (`sendYes`). */ send(): Promise<unknown>;
      onConfirm?: never;
    }
  | { onConfirm(): void; send?: never };

/**
 * Asks before doing something that cannot be undone (or costs coins).
 * The caller owns `open`. What the yes sends to the server is `send`: the question stays, busy, until
 * the answer is in, closes itself once it is done and stays at a refusal (`sendYes` of `@tokuly/core/actions`). For any other yes,
 * `onConfirm` closes it, and while `loading` nothing else does.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  danger,
  loading: held,
  confirmDisabled,
  layer,
  instead,
  onConfirm,
  send,
  children,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  title: ReactNode;
  description?: ReactNode;
  confirmLabel: string;
  /** Instead of キャンセル, where the way out has a better name (つづける). */
  cancelLabel?: string;
  /** Styles the confirm button as destructive. */
  danger?: boolean;
  loading?: boolean;
  /** Keeps the confirm button from being pressed (say why in `children`). */
  confirmDisabled?: boolean;
  /** Its layer (`z-…`), as `Dialog` has it. */
  layer?: string;
  /** A third answer, between the one that is confirmed and the way out: the three stand one under the other. */
  instead?: { label: string } & (
    | { send(): Promise<unknown>; onClick?: never }
    | { onClick(): void; send?: never }
  );
  /** Extra content between the description and the buttons (a summary, a reason field). */
  children?: ReactNode;
} & Yes) {
  const { t } = useTranslation("common");
  /** Which answer is on its way. */
  const [sending, setSending] = useState<"yes" | "instead">();
  const said = useRef(false);
  const loading = Boolean(held) || sending !== undefined;
  const sends = (answer: "yes" | "instead", what: () => Promise<unknown>) =>
    void sendYes(
      {
        said,
        busy: (on) => setSending(on ? answer : undefined),
        close: () => onOpenChange(false),
      },
      what,
    );
  const yes = () => (send ? sends("yes", send) : onConfirm());
  const other = () => {
    if (instead?.send) sends("instead", instead.send);
    else instead?.onClick();
  };
  const leave = (
    <Button
      variant="ghost"
      block={Boolean(instead)}
      onClick={() => onOpenChange(false)}
      disabled={loading}
    >
      {cancelLabel ?? t("actions.cancel")}
    </Button>
  );
  const go = (
    <Answer
      variant={danger ? "danger" : "primary"}
      block={Boolean(instead)}
      onClick={yes}
      sent={Boolean(held) || sending === "yes"}
      waiting={loading}
      disabled={confirmDisabled}
    >
      {confirmLabel}
    </Answer>
  );
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      dismissible={!loading}
      layer={layer}
      footer={
        instead ? (
          <StackedAnswers>
            {go}
            <Answer
              variant="secondary"
              block
              onClick={other}
              sent={sending === "instead"}
              waiting={loading}
            >
              {instead.label}
            </Answer>
            {leave}
          </StackedAnswers>
        ) : (
          <>
            {leave}
            {go}
          </>
        )
      }
    >
      {children}
    </Dialog>
  );
}
