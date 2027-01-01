import { type notify, toMillis } from "@tokuly/api";
import { ageOrDay } from "@tokuly/core/format";
import { MailCheck, Trash2 } from "lucide-react";
import type { MouseEvent } from "react";
import { Chip } from "#/components/ui/card";
import { Row } from "#/components/ui/row";
import { SwipeableRow } from "#/components/ui/swipeable-row";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { EntryText } from "./entry-text";
import { NotificationFace } from "./notification-face";
import { resolveTargetPath } from "./target";

/** One inbox entry: tap to open, swipe left or use the menu to delete. */
export function NotificationRow({
  entry,
  now,
  onOpen,
  onRead,
  onDelete,
}: {
  entry: notify.Notification;
  now: number;
  /** Mark read and go to the entry's target. */
  onOpen(): void;
  onRead(): void;
  onDelete(): void;
}) {
  const { t, i18n } = useTranslation("notifications");
  const target = resolveTargetPath(entry.path);
  const more = entry.groupCount - 1;

  // A real link where the entry leads into the app, so it can also be opened in a new tab.
  const openInPlace = (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) {
      onRead();
      return;
    }
    event.preventDefault();
    onOpen();
  };

  return (
    <li data-unread={entry.read ? undefined : ""}>
      <SwipeableRow
        className="rounded-2xl"
        right={{
          key: "delete",
          label: t("row.delete"),
          icon: <Trash2 className="size-5" />,
          tone: "danger",
          onPress: onDelete,
        }}
      >
        <Row
          href={target?.type === "internal" ? target.href : undefined}
          onClick={target?.type === "internal" ? openInPlace : onOpen}
          leads={false}
          className={cn(
            entry.read ? "bg-surface" : "bg-brand-soft",
            entry.urgent && !entry.read && "ring-2 ring-coral ring-inset",
          )}
          leading={<NotificationFace entry={entry} />}
          name={entry.title}
          twoLines
          title={
            // The dot stands before the words, beside all their lines: in them it can be left alone on one.
            <span className={cn(!entry.read && "relative block ps-4 font-black")}>
              {!entry.read && (
                <span className="absolute start-0 top-1.5 size-2.5 rounded-full bg-pink">
                  <span className="sr-only">{t("row.unread")}</span>
                </span>
              )}
              <EntryText entry={entry} text={entry.title} />
            </span>
          }
          note={
            entry.body && (
              <span className={cn("leading-snug", !entry.read && "text-ink")}>
                <EntryText entry={entry} text={entry.body} />
              </span>
            )
          }
          below={
            <span className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs font-bold text-ink-faint">
              <time dateTime={new Date(toMillis(entry.occurredAt)).toISOString()}>
                {ageOrDay(i18n, toMillis(entry.occurredAt), now)}
              </time>
              {more > 0 && (
                <Chip className="h-5 bg-surface px-2 text-[11px]">
                  {t("row.grouped", { count: more })}
                </Chip>
              )}
              {entry.urgent && (
                <Chip className="h-5 bg-coral px-2 text-[11px] text-[#17122b]">
                  {t("row.urgent")}
                </Chip>
              )}
            </span>
          }
          trailing={
            entry.imageUrl && (
              <img
                src={entry.imageUrl}
                alt=""
                loading="lazy"
                decoding="async"
                className="size-14 shrink-0 rounded-xl border-2 border-line object-cover"
              />
            )
          }
          menu={[
            ...(entry.read
              ? []
              : [{ label: t("row.markRead"), icon: <MailCheck />, onSelect: onRead }]),
            { label: t("row.delete"), icon: <Trash2 />, danger: true, onSelect: onDelete },
          ]}
        />
      </SwipeableRow>
    </li>
  );
}
