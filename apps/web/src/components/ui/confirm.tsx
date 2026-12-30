import type { ReactNode } from "react";
import { useTranslation } from "#/lib/use-translation";
import { Button } from "./button";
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
 * Asks before doing something that cannot be undone (or costs coins).
 * The caller owns `open` and closes it when `onConfirm` has finished; while `loading`, nothing
 * else closes it.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel,
  danger,
  loading,
  confirmDisabled,
  layer,
  instead,
  onConfirm,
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
  instead?: { label: string; onClick(): void };
  onConfirm(): void;
  /** Extra content between the description and the buttons (a summary, a reason field). */
  children?: ReactNode;
}) {
  const { t } = useTranslation("common");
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
    <Button
      variant={danger ? "danger" : "primary"}
      block={Boolean(instead)}
      onClick={onConfirm}
      loading={loading}
      disabled={confirmDisabled}
    >
      {confirmLabel}
    </Button>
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
            <Button variant="secondary" block onClick={instead.onClick} disabled={loading}>
              {instead.label}
            </Button>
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
