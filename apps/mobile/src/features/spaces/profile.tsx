import { router } from "expo-router";
import { Mic } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text } from "react-native";
import { usePlace } from "#/components/held";
import { useNameOf } from "#/components/identity";
import { INK_ON_BRIGHT } from "#/lib/theme";
import type { ProfileSection, ProfileSectionProps } from "#/seams/profile";
import { useFriendsInRooms } from "./data";
import { inHangout, venueHref } from "./venue";

/** Under a friend's bio: the room they are in right now, as a way to drop in. */
function InRoomNow({ user, isSelf, isFriend }: ProfileSectionProps) {
  const nameOf = useNameOf();
  const { t } = useTranslation("spaces");
  // Only friends can be shown in a room; nobody else is asked about.
  const asked = !isSelf && isFriend;
  const inRooms = useFriendsInRooms(asked);
  // Unread is quiet: where a friend is right now is said beside the profile, which is whole without it.
  const place = usePlace(inRooms);
  const friend =
    asked && place === "here" && inRooms.data?.find((entry) => entry.user?.id === user.id);
  if (!friend) return null;
  return (
    <Pressable
      testID="profile-in-room"
      accessibilityRole="link"
      accessibilityLabel={t("presence.label", {
        name: nameOf({ user: friend.user }),
        title: friend.place.title,
      })}
      onPress={() => router.push(venueHref(friend))}
      className="min-h-11 max-w-full flex-row items-center gap-1.5 self-start rounded-full bg-lime px-4 active:opacity-70"
    >
      {inHangout(friend) ? (
        <Text>{friend.place.emoji || "🛋️"}</Text>
      ) : (
        <Mic size={16} color={INK_ON_BRIGHT} />
      )}
      <Text
        numberOfLines={1}
        className="shrink text-sm font-black"
        style={{ color: INK_ON_BRIGHT }}
      >
        {friend.place.title}
      </Text>
    </Pressable>
  );
}

export default [
  { id: "spaces", slot: "status", order: 40, Component: InRoomNow },
] satisfies ProfileSection[];
