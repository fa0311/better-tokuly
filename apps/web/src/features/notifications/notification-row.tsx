import { type notify, toMillis } from "@tokuly/api";
import { notificationPath } from "@tokuly/core/notifications";
import { MailCheck, MoreHorizontal, Trash2 } from "lucide-react";
import type { MouseEvent, ReactNode } from "react";
import { Button } from "#/components/ui/button";
import { Chip } from "#/components/ui/card";
import { Menu } from "#/components/ui/menu";
import { SwipeableRow } from "#/components/ui/swipeable-row";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { EntryText } from "./entry-text";
import { NotificationFace } from "./notification-face";
import { resolveTargetPath } from "./target";
import { formatWhen } from "./when";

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
  const { t } = useTranslation("notifications");
  const target = resolveTargetPath(notificationPath(entry.kind, entry.path));
  const more = entry.groupCount - 1;

  const body: ReactNode = (
    <>
      <NotificationFace entry={entry} />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          {!entry.read && (
            <span className="size-2.5 shrink-0 rounded-full bg-pink">
              <span className="sr-only">{t("row.unread")}</span>
            </span>
          )}
          <span className={cn("min-w-0 truncate", entry.read ? "font-bold" : "font-black")}>
            <EntryText entry={entry} text={entry.title} />
          </span>
        </span>
        {entry.body && (
          <span
            className={cn(
              "mt-0.5 line-clamp-2 text-sm leading-snug",
              entry.read ? "text-ink-soft" : "text-ink",
            )}
          >
            <EntryText entry={entry} text={entry.body} />
          </span>
        )}
        <span className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs font-bold text-ink-faint">
          <time dateTime={new Date(toMillis(entry.occurredAt)).toISOString()}>
            {formatWhen(toMillis(entry.occurredAt), now)}
          </time>
          {more > 0 && (
            <Chip className="h-5 bg-surface px-2 text-[11px]">
              {t("row.grouped", { count: more })}
            </Chip>
          )}
          {entry.urgent && (
            <Chip className="h-5 bg-coral px-2 text-[11px] text-white">{t("row.urgent")}</Chip>
          )}
        </span>
      </span>
      {entry.imageUrl && (
        <img
          src={entry.imageUrl}
          alt=""
          loading="lazy"
          decoding="async"
          className="size-14 shrink-0 rounded-xl border-2 border-line object-cover"
        />
      )}
    </>
  );
  const action = "flex min-w-0 flex-1 items-start gap-3 rounded-xl p-1.5 text-left";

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
        <div
          className={cn(
            "relative flex items-start gap-1 rounded-2xl p-1.5",
            entry.read ? "bg-surface" : "bg-brand-soft",
            entry.urgent && !entry.read && "ring-2 ring-coral ring-inset",
          )}
        >
          {target?.type === "internal" ? (
            <a href={target.href} onClick={openInPlace} className={action} draggable={false}>
              {body}
            </a>
          ) : (
            <button type="button" onClick={onOpen} className={action}>
              {body}
            </button>
          )}
          <Menu
            title={t("row.menu")}
            trigger={
              <Button
                variant="ghost"
                size="icon-sm"
                className="mt-1 shrink-0 text-ink-soft"
                aria-label={t("row.menu")}
              >
                <MoreHorizontal className="size-5" />
              </Button>
            }
            actions={[
              ...(entry.read
                ? []
                : [{ label: t("row.markRead"), icon: <MailCheck />, onSelect: onRead }]),
              { label: t("row.delete"), icon: <Trash2 />, danger: true, onSelect: onDelete },
            ]}
          />
        </div>
      </SwipeableRow>
    </li>
  );
}
