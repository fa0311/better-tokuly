import type { ReactNode } from "react";
import { useTranslation } from "#/lib/use-translation";
import { Button } from "./button";
import { Dialog } from "./dialog";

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
  /** A third answer, between the way out and the one that is confirmed. */
  instead?: { label: string; onClick(): void };
  onConfirm(): void;
  /** Extra content between the description and the buttons (a summary, a reason field). */
  children?: ReactNode;
}) {
  const { t } = useTranslation("common");
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      dismissible={!loading}
      layer={layer}
      footer={
        <>
          <Button variant="ghost" onClick={() => onOpenChange(false)} disabled={loading}>
            {cancelLabel ?? t("actions.cancel")}
          </Button>
          {instead && (
            <Button variant="ghost" onClick={instead.onClick} disabled={loading}>
              {instead.label}
            </Button>
          )}
          <Button
            variant={danger ? "danger" : "primary"}
            onClick={onConfirm}
            loading={loading}
            disabled={confirmDisabled}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      {children}
    </Dialog>
  );
}
