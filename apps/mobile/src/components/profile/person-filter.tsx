import { useQuery } from "@tanstack/react-query";
import { personQuery } from "@tokuly/core/profile";
import { router } from "expo-router";
import { X } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { UserFace, useHandleOf, useNameOf } from "#/components/identity";
import { profileClient } from "#/lib/api";
import { useTheme } from "#/lib/theme";

/**
 * Whose things a list shows while its address narrows it to one person (`/emoji?author=<id>`,
 * `/communities?member=<id>`: where the cards of a profile lead), with the way back to everything.
 */
export function PersonFilter({
  userId,
  title,
  clearLabel,
  onClear,
}: {
  userId: string;
  title(name: string): string;
  clearLabel: string;
  onClear(): void;
}) {
  const handleOf = useHandleOf();
  const nameOf = useNameOf();
  const { colors } = useTheme();
  const user = useQuery(personQuery(profileClient, userId)).data?.profile?.user;
  return (
    <View
      testID="person-filter"
      className="mx-4 my-3 flex-row items-center gap-3 rounded-card bg-surface p-3"
    >
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={user && nameOf({ user })}
        disabled={!user}
        onPress={() => user && router.push(`/u/${user.handle}`)}
        className="min-w-0 flex-1 flex-row items-center gap-3 active:opacity-70"
      >
        <UserFace user={user} size="md" />
        <View className="min-w-0 flex-1">
          <Text numberOfLines={1} className="text-base font-black text-ink">
            {title(nameOf({ user }) || "…")}
          </Text>
          <Text numberOfLines={1} className="text-sm font-bold text-brand">
            {user ? handleOf({ user }) : " "}
          </Text>
        </View>
      </Pressable>
      <Pressable
        testID="person-filter-clear"
        accessibilityRole="button"
        accessibilityLabel={clearLabel}
        onPress={onClear}
        className="size-11 items-center justify-center"
      >
        <X size={20} color={colors.ink} />
      </Pressable>
    </View>
  );
}
