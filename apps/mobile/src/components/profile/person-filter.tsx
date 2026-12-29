import { useQuery } from "@tanstack/react-query";
import { personQuery } from "@tokuly/core/profile";
import { router } from "expo-router";
import { X } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { UserFace, useHandleOf, useNameOf } from "#/components/identity";
import { Row } from "#/components/page";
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
    <View className="mx-4 my-3">
      <Row
        card
        testID="person-filter"
        onPress={user && (() => router.push(`/u/${user.handle}`))}
        leads={false}
        leading={<UserFace user={user} size="md" link={false} />}
        title={title(nameOf({ user }) || "…")}
        below={
          <Text numberOfLines={1} className="text-sm font-bold text-brand">
            {user ? handleOf({ user }) : " "}
          </Text>
        }
      >
        <Pressable
          testID="person-filter-clear"
          accessibilityRole="button"
          accessibilityLabel={clearLabel}
          onPress={onClear}
          className="size-11 items-center justify-center"
        >
          <X size={20} color={colors.ink} />
        </Pressable>
      </Row>
    </View>
  );
}
