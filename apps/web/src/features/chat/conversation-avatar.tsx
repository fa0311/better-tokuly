import type { chat } from "@tokuly/api";
import { groupFaces, isGroup, peerOf, personId } from "@tokuly/core/chat";
import { Users } from "lucide-react";
import { Avatar } from "#/components/ui/avatar";
import { cn } from "#/lib/cn";
import { pictureUrl } from "#/lib/picture";
import { useOnline, useWho } from "./people";

const BOX = {
  sm: "size-8 rounded-[0.6rem]",
  md: "size-11 rounded-[0.85rem]",
  bar: "size-9 rounded-[0.7rem] sm:size-11 sm:rounded-[0.85rem]",
  lg: "size-16 rounded-[1.15rem]",
  xl: "size-24 rounded-[1.6rem]",
} as const;

const PIXELS = { sm: 32, md: 44, bar: 44, lg: 64, xl: 96 } as const;

/**
 * The face of a conversation: the other person (with their online dot), a
 * group's icon, else its emoji, else a collage of its first members.
 */
export function ConversationAvatar({
  conversation,
  myId,
  size = "md",
  className,
}: {
  conversation: chat.Conversation;
  myId: string;
  size?: keyof typeof BOX;
  className?: string;
}) {
  const peer = peerOf(conversation, myId);
  const online = useOnline(peer?.id);
  if (!isGroup(conversation))
    return (
      <Avatar
        user={peer}
        size={size}
        outlined
        online={online && !conversation.readOnly}
        className={className}
      />
    );

  const box = cn(
    "sticker-sm relative grid shrink-0 overflow-hidden bg-surface-2",
    BOX[size],
    className,
  );
  if (conversation.icon?.url) {
    return (
      <span
        className={box}
        style={
          conversation.icon.dominantColor
            ? { background: conversation.icon.dominantColor }
            : undefined
        }
      >
        <img
          src={pictureUrl(conversation.icon, PIXELS[size])}
          alt=""
          className="size-full object-cover"
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      </span>
    );
  }
  return (
    <span className={box}>
      <GroupFace conversation={conversation} />
    </span>
  );
}

/** What stands for a group without a picture, filling its frame: its emoji, else its members' faces. */
export function GroupFace({ conversation }: { conversation: chat.Conversation }) {
  const who = useWho(conversation.id);
  const box = "grid size-full";
  if (conversation.emoji)
    return (
      <span className={cn(box, "@container place-items-center bg-surface")}>
        <span className="text-[60cqw] leading-none" aria-hidden>
          {conversation.emoji}
        </span>
      </span>
    );
  const faces = groupFaces(conversation);
  if (faces.length === 0) {
    return (
      <span className={cn(box, "place-items-center bg-sky text-[#17122b]")}>
        <Users className="size-1/2" />
      </span>
    );
  }
  return (
    <span
      className={cn(
        box,
        "grid-cols-2 gap-px bg-ink",
        faces.length > 2 ? "grid-rows-2" : "grid-rows-1",
      )}
    >
      {faces.map((member, index) => (
        // Three faces: the first takes the whole left half.
        <span
          key={personId(member)}
          className={cn("overflow-hidden", faces.length === 3 && index === 0 && "row-span-2")}
        >
          <Avatar
            user={who(member)}
            size="xl"
            className="!block size-full [&>span]:!size-full [&>span]:!rounded-none [&>span]:!text-[0.7em]"
          />
        </span>
      ))}
    </span>
  );
}
