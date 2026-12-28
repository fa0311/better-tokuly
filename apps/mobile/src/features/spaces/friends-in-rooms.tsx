import { spaces } from "@tokuly/api";
import type { FriendInRoom } from "@tokuly/core/spaces";
import { type Href, router } from "expo-router";
import { Mic } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useHeld } from "#/components/held";
import { UserFace, UserName, useNameOf } from "#/components/identity";
import { INK_ON_BRIGHT } from "#/lib/theme";
import { useFriendsInRooms } from "./data";

export const inHangout = ({ place }: FriendInRoom) => place.kind === spaces.TogetherKind.HANGOUT;

/** Where the room or hangout a friend is in opens. */
export const venueHref = (friend: FriendInRoom): Href =>
  inHangout(friend) ? `/spaces/hangouts/${friend.place.id}` : `/spaces/${friend.place.id}`;

/** Every friend in a room or hangout right now, as a row of faces to drop in on (the web's `FriendsInRoomsStrip`). */
export function FriendsInRoomsStrip() {
  const nameOf = useNameOf();
  const { t } = useTranslation("spaces");
  const inRooms = useFriendsInRooms();
  useHeld(inRooms);
  const friends = inRooms.data ?? [];
  if (friends.length === 0) return null;
  return (
    <View testID="friends-in-rooms" className="gap-3 pb-6">
      <Text className="text-lg font-black text-ink">{t("presence.title")}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-4">
        <View className="flex-row gap-3 px-4">
          {friends.map((friend) => (
            <Pressable
              key={`${friend.user?.id}:${friend.place.id}`}
              accessibilityRole="link"
              accessibilityLabel={t("presence.label", {
                name: nameOf({ user: friend.user }),
                title: friend.place.title,
              })}
              onPress={() => router.push(venueHref(friend))}
              className="w-20 items-center gap-1 active:opacity-70"
            >
              <View>
                <UserFace link={false} user={friend.user} size="lg" outlined />
                <View className="absolute -right-1.5 -bottom-1.5 size-7 items-center justify-center rounded-full border-2 border-ink bg-lime">
                  {inHangout(friend) ? (
                    <Text className="text-sm">{friend.place.emoji || "🛋️"}</Text>
                  ) : (
                    <Mic size={14} color={INK_ON_BRIGHT} />
                  )}
                </View>
              </View>
              <UserName link={false} user={friend.user} size="xs" className="font-bold text-ink" />
              <Text numberOfLines={1} className="text-[11px] font-bold text-ink-faint">
                {friend.place.title}
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}
