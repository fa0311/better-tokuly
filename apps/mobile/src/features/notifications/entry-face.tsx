import type { notify } from "@tokuly/api";
import { UserRound } from "lucide-react-native";
import { Text, View } from "react-native";
import { UserFace } from "#/components/identity";
import { useTheme } from "#/lib/theme";

/** Who caused an entry, somebody the server does not name, or a bell. */
export function EntryFace({ entry }: { entry: notify.Notification }) {
  const { colors } = useTheme();
  if (entry.actor) return <UserFace link={false} user={entry.actor} size="md" />;
  return (
    // The face's own size (`UserFace` md), so the text column lines up with the rows that have one.
    <View
      style={{ width: 44, height: 44 }}
      className="items-center justify-center rounded-xl bg-surface-3"
    >
      {entry.actorUnnamed ? (
        <UserRound size={22} color={colors["ink-soft"]} />
      ) : (
        <Text className="text-xl">🔔</Text>
      )}
    </View>
  );
}
