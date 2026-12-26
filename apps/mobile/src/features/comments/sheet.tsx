import { Sheet } from "#/components/sheet";
import { useLinkedComment } from "./linked";
import { Thread, type ThreadProps } from "./thread";

export interface CommentsSheetProps extends Omit<ThreadProps, "layout" | "linked" | "onLeave"> {
  visible: boolean;
  onClose(): void;
}

/**
 * The comments of any subject in a sheet over what is on screen (a short, a
 * video, a stream): the same thread a page shows, read only while the sheet
 * is open. It opens by itself, at that comment, on a screen whose address
 * leads to one of the subject's comments (`?comment=<id>`): a screen does
 * nothing for it but mount the sheet.
 */
export function CommentsSheet({ visible, onClose, ...thread }: CommentsSheetProps) {
  const { taken, linked, dismiss } = useLinkedComment(thread.subject);
  const close = () => {
    dismiss();
    onClose();
  };
  return (
    <Sheet visible={visible || Boolean(taken)} onClose={close} testID="comments-sheet">
      <Thread {...thread} linked={linked} onLeave={close} layout="sheet" />
    </Sheet>
  );
}
