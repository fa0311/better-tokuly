import type { Subject } from "@tokuly/core/engagement";
import type { ReactNode } from "react";
import { Sheet } from "#/components/sheet";
import { CommentThread } from "./thread";

/**
 * The comments of any subject in a sheet over what is on screen (a short, a
 * video, a stream): the same `CommentThread` a page shows, read only while
 * the sheet is open.
 */
export function CommentsSheet({
  subject,
  visible,
  onClose,
  renderText,
}: {
  subject: Subject;
  visible: boolean;
  onClose(): void;
  renderText?(text: string): ReactNode;
}) {
  return (
    <Sheet visible={visible} onClose={onClose} testID="comments-sheet">
      <CommentThread
        subject={subject}
        enabled={visible}
        renderText={renderText}
        onLeave={onClose}
        layout="sheet"
      />
    </Sheet>
  );
}
