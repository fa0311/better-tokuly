import { formatNumber } from "@tokuly/core/format";
import { Dialog } from "#/components/ui/dialog";
import { useEngagement } from "#/features/engagement";
import { useTranslation } from "#/lib/use-translation";
import type { SheetPlace } from "#/lib/visit";
import { useOpensForAddress } from "./address";
import { useLinkedComment } from "./linked";
import { CommentThread, type CommentThreadProps } from "./thread";

export interface CommentsSheetProps extends Omit<CommentThreadProps, "variant" | "className"> {
  open: boolean;
  onOpenChange(open: boolean): void;
  /** Where it was read when the page was left from it (`useVisitSheet`). */
  place?: SheetPlace;
}

/**
 * The comments of any subject in a sheet over what is on screen (a short,
 * a live stream, a clip): the same `CommentThread` a page shows inline,
 * titled with its count. The thread is read only while the sheet is open. On a
 * page whose address leads to one of the subject's comments (`?comment=<id>`)
 * it opens by itself, at that comment.
 *
 *   <CommentsSheet subject={subject} open={open} onOpenChange={setOpen} />
 */
export function CommentsSheet({ open: asked, onOpenChange, place, ...thread }: CommentsSheetProps) {
  const linked = useLinkedComment(thread.subject);
  const address = useOpensForAddress(linked.root !== undefined);
  const open = asked || address.opens;
  const { t, i18n } = useTranslation("comments");
  const { data } = useEngagement(open ? thread.subject : undefined);
  const count = data?.commentCount ?? 0;
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) address.close();
        onOpenChange(next);
      }}
      title={
        <>
          {t("title")}
          {count > 0 && (
            <span
              className="ml-2 text-base font-bold text-ink-soft tabular-nums"
              data-testid="comment-count"
            >
              {t("count", { count, formatted: formatNumber(i18n.language, count) })}
            </span>
          )}
        </>
      }
      // Of one height from its first frame to its last comment: the box typed in stays where it is.
      className="h-[80dvh] sm:h-[min(40rem,calc(100dvh-4rem))]"
      place={place}
    >
      <div data-testid="comments-sheet">
        {open && <CommentThread {...thread} variant="sheet" />}
      </div>
    </Dialog>
  );
}
