import { Link } from "@tanstack/react-router";
import { spaces } from "@tokuly/api";
import type { FriendInRoom } from "@tokuly/core/spaces";
import { Mic } from "lucide-react";
import { UserName, useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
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

/**
 * Every friend who is in a room or hangout right now, as a row of faces to
 * drop in on. Renders nothing while nobody is.
 */
export function FriendsInRoomsStrip({ className }: { className?: string }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("spaces");
  // Unread is quiet: where a friend is right now is said beside the page, which is whole without it.
  const inRooms = useFriendsInRooms();
  if (inRooms.isLoading) return <Held />;
  const friends = inRooms.data ?? [];
  if (friends.length === 0) return null;
  return (
    <section className={className} aria-label={t("presence.title")} data-testid="friends-in-rooms">
      <h2 className="mb-2 text-lg font-black">{t("presence.title")}</h2>
      <ul className="scrollbar-none -mx-4 flex gap-3 overflow-x-auto px-4 pb-1">
        {friends.map((friend) => (
          <li key={`${friend.user?.id}:${friend.place.id}`} className="shrink-0">
            <VenueLink
              friend={friend}
              className="flex w-20 flex-col items-center gap-1 text-center"
              label={t("presence.label", {
                name: nameOf({ user: friend.user }),
                title: friend.place.title,
              })}
            >
              <span className="relative">
                <Avatar user={friend.user} size="lg" outlined className="rounded-[1.25rem]" />
                <span className="absolute -right-1.5 -bottom-1.5 grid size-7 place-items-center rounded-full border-2 border-ink bg-lime text-sm leading-none text-[#17122b]">
                  {inHangout(friend) ? friend.place.emoji || "🛋️" : <Mic className="size-3.5" />}
                </span>
              </span>
              <span className="w-full truncate text-xs font-bold">
                <UserName user={friend.user} link={false} />
              </span>
              <span className="w-full truncate text-[11px] font-bold text-ink-faint">
                <EmojiText text={friend.place.title} />
              </span>
            </VenueLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
