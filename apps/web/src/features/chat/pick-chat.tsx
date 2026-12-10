import { type ReactNode, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { errorMessage } from "./errors";
import { type Target, TargetPicker, useResolveTargets } from "./target-picker";

/**
 * Picks the one chat something goes on in (what another app shared): the conversations and
 * friends of `TargetPicker`. `onPicked` gets the conversation, opened first where the two
 * never talked.
 */
export function PickChat({
  open,
  onOpenChange,
  title,
  confirmLabel,
  onPicked,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  title: ReactNode;
  confirmLabel: string;
  onPicked(conversationId: string): void;
}) {
  const resolve = useResolveTargets();
  const [targets, setTargets] = useState<Target[]>([]);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!open) setTargets([]);
  }, [open]);

  const pick = async () => {
    setBusy(true);
    try {
      const [conversationId] = await resolve(targets);
      if (conversationId) onPicked(conversationId);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      className="sm:h-[min(42rem,calc(100dvh-4rem))]"
      footer={
        <Button onClick={() => void pick()} loading={busy} disabled={targets.length !== 1}>
          {confirmLabel}
        </Button>
      }
    >
      <TargetPicker selected={targets} onChange={setTargets} limit={1} />
    </Dialog>
  );
}
