import { Link } from "@tanstack/react-router";
import { spaces } from "@tokuly/api";
import type { FriendInRoom } from "@tokuly/core/spaces";
import { Mic } from "lucide-react";
import { useNameOf } from "#/components/identity";
import { Held } from "#/components/ui/held";
import { EmojiText } from "#/features/emoji";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { useFriendsInRooms } from "./api";

const inHangout = ({ place }: FriendInRoom) => place.kind === spaces.TogetherKind.HANGOUT;

/** Where a friend's room or hangout is in the app. */
function VenueLink({
  friend,
  className,
  children,
  label,
}: {
  friend: FriendInRoom;
  className?: string;
  children: React.ReactNode;
  label?: string;
}) {
  return inHangout(friend) ? (
    <Link
      to="/spaces/hangouts/$hangoutId"
      params={{ hangoutId: friend.place.id }}
      className={className}
      aria-label={label}
    >
      {children}
    </Link>
  ) : (
    <Link
      to="/spaces/$spaceId"
      params={{ spaceId: friend.place.id }}
      className={className}
      aria-label={label}
    >
      {children}
    </Link>
  );
}

export interface HangoutPresenceProps {
  /** The friend in question. */
  userId: string;
  className?: string;
}

/**
 * Says where a friend is right now, for a row of a friend list or a map
 * marker: "🛋️ いつメン" for a hangout, "🎙 title" for a room, each leading
 * there. Renders nothing while the friend is in no room the viewer could
 * enter (or keeps their online status to themselves).
 */
export function HangoutPresence({ userId, className }: HangoutPresenceProps) {
  const nameOf = useNameOf();
  const { t } = useTranslation("spaces");
  // Unread is quiet: where a friend is right now is said beside the page, which is whole without it.
  const inRooms = useFriendsInRooms();
  if (inRooms.isLoading) return <Held />;
  const friend = inRooms.data?.find((entry) => entry.user?.id === userId);
  if (!friend) return null;
  return (
    <VenueLink
      friend={friend}
      label={t("presence.label", {
        name: nameOf({ user: friend.user }),
        title: friend.place.title,
      })}
      className={cn(
        "inline-flex h-6 max-w-full items-center gap-1 rounded-full bg-lime px-2.5 text-xs font-black text-[#17122b]",
        className,
      )}
    >
      {inHangout(friend) ? (
        <span aria-hidden>{friend.place.emoji || "🛋️"}</span>
      ) : (
        <Mic className="size-3.5 shrink-0" />
      )}
      <span className="truncate" data-testid="hangout-presence">
        <EmojiText text={friend.place.title} />
      </span>
    </VenueLink>
  );
}
