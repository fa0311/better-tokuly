import { Dialog } from "#/components/ui/dialog";
import { useEngagement } from "#/features/engagement";
import { useTranslation } from "#/lib/use-translation";
import { CommentThread, type CommentThreadProps } from "./thread";

export interface CommentsSheetProps extends Omit<CommentThreadProps, "variant" | "className"> {
  open: boolean;
  onOpenChange(open: boolean): void;
}

/**
 * The comments of any subject in a sheet over what is on screen (a short,
 * a live stream, a clip): the same `CommentThread` a page shows inline,
 * titled with its count. The thread is read only while the sheet is open.
 *
 *   <CommentsSheet subject={subject} open={open} onOpenChange={setOpen} />
 */
export function CommentsSheet({ open, onOpenChange, ...thread }: CommentsSheetProps) {
  const { t, i18n } = useTranslation("comments");
  const { data } = useEngagement(open ? thread.subject : undefined);
  const count = data?.commentCount ?? 0;
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={
        <>
          {t("title")}
          {count > 0 && (
            <span
              className="ml-2 text-base font-bold text-ink-soft tabular-nums"
              data-testid="comment-count"
            >
              {t("count", { count, formatted: count.toLocaleString(i18n.language) })}
            </span>
          )}
        </>
      }
      className="max-sm:h-[80dvh]"
    >
      <div data-testid="comments-sheet">
        {open && <CommentThread {...thread} variant="sheet" />}
      </div>
    </Dialog>
  );
}
