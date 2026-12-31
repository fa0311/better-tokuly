import { sendYes } from "@tokuly/core/actions";
import { X } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Toaster } from "sonner";
import { cn } from "#/lib/cn";
import { Button, IconButton } from "./button";

/** A modal dialog (the platform's `<dialog>`): Escape and the close button call `onClose`. */
export function Dialog({
  open,
  onClose,
  dismissible = true,
  title,
  description,
  children,
  footer,
  wide = false,
}: {
  open: boolean;
  onClose(): void;
  /** False while nothing may close it (an answer is on its way). */
  dismissible?: boolean;
  title: string;
  description?: string;
  children?: ReactNode;
  footer?: ReactNode;
  /** For what has a picture in it. */
  wide?: boolean;
}) {
  const { t } = useTranslation("common");
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onCancel={(event) => {
        event.preventDefault();
        if (dismissible) onClose();
      }}
      aria-label={title}
      className={cn(
        "sticker m-auto rounded-card bg-surface p-0 text-ink",
        wide ? "w-[min(42rem,calc(100vw-2rem))]" : "w-[min(28rem,calc(100vw-2rem))]",
      )}
    >
      {open && (
        <div className="flex flex-col gap-4 p-5">
          <header className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-black">{title}</h2>
              {description && <p className="mt-1 text-sm text-ink-soft">{description}</p>}
            </div>
            <IconButton label={t("actions.close")} onClick={onClose} disabled={!dismissible}>
              <X />
            </IconButton>
          </header>
          {children}
          {footer && <footer className="flex justify-end gap-2">{footer}</footer>}
        </div>
      )}
      {/* The window's own toasts are under a modal dialog, dimmed and out of a screen reader's reach: they stand in the same place, and go on there once this has closed. */}
      {open && <Toaster position="bottom-center" theme="system" richColors />}
    </dialog>
  );
}

/**
 * Asks before something that cannot be taken back, as the web's and the app's: the question stays, busy, until the
 * answer to what its yes sends is in, closes itself once it is done and stays at a refusal (`sendYes` of
 * `@tokuly/core/actions`).
 */
export function ConfirmDialog({
  open,
  onClose,
  title,
  description,
  confirmLabel,
  send,
}: {
  open: boolean;
  onClose(): void;
  title: string;
  description?: string;
  confirmLabel: string;
  /** Says a refusal itself, then rejects or resolves with `REFUSED` (`sendYes`). */
  send(): Promise<unknown>;
}) {
  const { t } = useTranslation("studio");
  const [sending, setSending] = useState(false);
  const said = useRef(false);
  return (
    <Dialog
      open={open}
      onClose={onClose}
      dismissible={!sending}
      title={title}
      description={description}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={sending}>
            {t("confirm.no")}
          </Button>
          {/* On its way it takes no press (`sendYes`) and keeps the focus, which a button that is off loses. */}
          <Button
            variant="danger"
            className="aria-disabled:opacity-50"
            busy={sending}
            aria-disabled={sending || undefined}
            onClick={() => void sendYes({ said, busy: setSending, close: onClose }, send)}
          >
            {confirmLabel}
          </Button>
        </>
      }
    />
  );
}
