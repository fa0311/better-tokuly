import { common, video } from "@tokuly/api";
import { draftKey } from "@tokuly/core/drafts";
import { formatDate } from "@tokuly/core/format";
import { PARTY_MESSAGE_MAX, partyChatEntries, partyPerson } from "@tokuly/core/video";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { RoleChip } from "#/components/identity";
import {
  copyLine,
  LineMenus,
  MessageComposer,
  MessageLine,
  useComposerField,
} from "#/components/message";
import { Avatar } from "#/components/ui/avatar";
import { EmojiText } from "#/features/emoji";
import { ReportDialog } from "#/features/engagement";
import { SentStamp, StampImage, StampSheet } from "#/features/stamps";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { useRoomUnderHead } from "#/lib/under-bar";
import { useTranslation } from "#/lib/use-translation";
import type { PartyRoom } from "./use-party";

const { PartyRole } = video;

/** A member's face: their avatar, or — for a guest — their initial on a tint of their own. */
export function MemberAvatar({
  member,
  size = "sm",
}: {
  member: video.PartyMember;
  size?: "xs" | "sm" | "md";
}) {
  return <Avatar user={partyPerson(member)} size={size} />;
}

/**
 * The party's chat: messages and stamps as they arrive, with a quiet line
 * when someone comes or goes. It keeps to the newest message unless the
 * reader has scrolled up to look at older ones.
 */
export function PartyChat({
  room,
  canStamp,
}: {
  room: PartyRoom /** Stamps need an account; guests write text only. */;
  canStamp: boolean;
}) {
  const { t, i18n } = useTranslation("video");
  const { self } = room.state;
  const list = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);
  const field = useComposerField({ draft: draftKey.party(room.state.party.id) });
  const [sending, setSending] = useState(false);
  const [reporting, setReporting] = useState<video.PartyMessage | null>(null);
  const [openStamp, setOpenStamp] = useState<string>();

  const entries = partyChatEntries(room.state);

  const count = entries.length;
  // follow the newest entry whenever one is added.
  useEffect(() => {
    const box = list.current;
    if (box && pinned.current) box.scrollTop = box.scrollHeight;
  }, [count]);

  const send = async (message: { text?: string; stampId?: string }) => {
    setSending(true);
    try {
      await room.seat.sendMessage(message);
      if (message.text) field.put("");
      pinned.current = true;
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "video" }));
    } finally {
      setSending(false);
    }
  };
  const under = useRoomUnderHead();
  const text = field.text.trim();
  const time = (atMs: number) => formatDate(i18n.language, atMs, "time");

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        ref={list}
        role="log"
        aria-label={t("party.chat.title")}
        data-testid="party-chat"
        className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 pb-3"
        style={{ paddingTop: 12 + under }}
        onScroll={(event) => {
          const box = event.currentTarget;
          pinned.current = box.scrollHeight - box.scrollTop - box.clientHeight < 48;
        }}
      >
        <LineMenus
          holds={(id) =>
            entries.some((entry) => entry.kind !== "notice" && entry.message.id === id)
          }
        >
          {entries.length === 0 && (
            <p className="m-auto max-w-56 text-center text-sm leading-relaxed text-ink-faint">
              {t("party.chat.empty")}
            </p>
          )}
          {entries.map((entry) => {
            if (entry.kind === "notice") {
              return (
                <p key={entry.notice.id} className="text-center text-xs font-bold text-ink-faint">
                  {t(`party.chat.${entry.notice.kind}`, { name: entry.notice.name })}
                </p>
              );
            }
            const { message } = entry;
            const sender = message.sender;
            const mine = sender?.id === self.id;
            return (
              <MessageLine
                key={message.id}
                look="bubble"
                own={mine}
                data-testid="party-message"
                face={sender && <MemberAvatar member={sender} />}
                name={<span className="truncate">{sender?.name}</span>}
                badges={sender?.role === PartyRole.HOST && <RoleChip personRole="host" />}
                time={time(entry.atMs)}
                actions={[
                  ...copyLine(message.text),
                  // Party messages are not kept as reportable subjects: the report is about who wrote it, quoting it.
                  ...(!mine && sender?.user
                    ? [{ key: "report" as const, onSelect: () => setReporting(message) }]
                    : []),
                ]}
                menuId={message.id}
                menuTitle={sender?.name ?? ""}
                menuDescription={message.text.slice(0, 80)}
              >
                {message.text && (
                  <p
                    className={cn(
                      "rounded-2xl px-3 py-1.5 text-[15px] leading-relaxed break-words whitespace-pre-wrap",
                      mine ? "bg-brand text-on-brand" : "bg-surface-2",
                    )}
                  >
                    <EmojiText text={message.text} />
                  </p>
                )}
                {message.stamp &&
                  // A guest has no account to keep a stamp with: it is a picture to them.
                  (canStamp ? (
                    <SentStamp stamp={message.stamp} size={96} onOpen={setOpenStamp} />
                  ) : (
                    <StampImage stamp={message.stamp} size={96} />
                  ))}
              </MessageLine>
            );
          })}
        </LineMenus>
      </div>
      <MessageComposer
        field={field}
        label={t("party.chat.placeholder")}
        sendLabel={t("party.chat.send")}
        max={PARTY_MESSAGE_MAX}
        inputMax={PARTY_MESSAGE_MAX}
        singleLine
        stamp={canStamp ? { onPick: (stamp) => void send({ stampId: stamp.id }) } : undefined}
        canSend={text !== ""}
        sending={sending}
        onSend={() => void send({ text })}
      />
      {canStamp && <StampSheet stampId={openStamp} onClose={() => setOpenStamp(undefined)} />}
      {reporting?.sender?.user && (
        <ReportDialog
          subject={{ type: common.SubjectType.USER, id: reporting.sender.user.id }}
          open
          onOpenChange={(open) => !open && setReporting(null)}
          label={`${reporting.sender.name}: ${reporting.text || t("party.chat.stamp")}`}
        />
      )}
    </div>
  );
}
