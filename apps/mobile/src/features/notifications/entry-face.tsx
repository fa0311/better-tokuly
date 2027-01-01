import type { notify } from "@tokuly/api";
import { UserRound } from "lucide-react-native";
import { View } from "react-native";
import { UserFace } from "#/components/identity";
import { useTheme } from "#/lib/theme";
import { CategoryIcon } from "./category";

/**
 * Who caused an entry, or somebody the server does not name, with the icon of what it is about in the
 * corner; that icon alone where nobody caused it.
 */
export function EntryFace({ entry }: { entry: notify.Notification }) {
  const { colors } = useTheme();
  if (!entry.actor && !entry.actorUnnamed)
    return <CategoryIcon category={entry.category} size="face" />;
  return (
    <View className="self-start">
      {entry.actor ? (
        <UserFace link={false} user={entry.actor} size="md" />
      ) : (
        <View className="size-[44px] items-center justify-center rounded-xl bg-surface-3">
          <UserRound size={22} color={colors["ink-soft"]} />
        </View>
      )}
      <View className="absolute -right-1.5 -bottom-1.5">
        <CategoryIcon category={entry.category} size="corner" />
      </View>
    </View>
  );
}
