import type { notify } from "@tokuly/api";
import { drawn } from "@tokuly/core/icons";
import {
  CATEGORY_FILLS,
  CATEGORY_ICON_SHAPES,
  categoryLook,
} from "@tokuly/core/notifications/looks";
import { FILL_CLASS, ON_FILL } from "@tokuly/core/tokens/tints";
import { createLucideIcon, UserRound } from "lucide-react-native";
import { View } from "react-native";
import { UserFace } from "#/components/identity";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";

const ICONS = drawn(createLucideIcon, CATEGORY_ICON_SHAPES);

const SIZES = {
  /** In the corner of a face. */
  corner: { box: "h-5 w-5 rounded-full border-2 border-surface", icon: 12 },
  /** In the place of a face, and of its size (`UserFace` md), so the words of all rows line up. */
  face: { box: "h-11 w-11 rounded-xl", icon: 20 },
};

/** The icon of what an entry is about, as the web's `CategoryIcon`. */
function CategoryIcon({ category, size }: { category: string; size: keyof typeof SIZES }) {
  const { colors } = useTheme();
  const look = categoryLook(category);
  const fill = CATEGORY_FILLS[look];
  const on = ON_FILL[fill];
  const Icon = ICONS[look];
  return (
    <View
      testID={`category-icon-${look}`}
      className={`items-center justify-center ${SIZES[size].box} ${FILL_CLASS[fill]}`}
    >
      <Icon
        size={SIZES[size].icon}
        color={on === "white" ? on : on === "ink-on-bright" ? INK_ON_BRIGHT : colors[on]}
      />
    </View>
  );
}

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
        <View className="h-11 w-11 items-center justify-center rounded-xl bg-surface-3">
          <UserRound size={22} color={colors["ink-soft"]} />
        </View>
      )}
      <View className="absolute -right-1.5 -bottom-1.5">
        <CategoryIcon category={entry.category} size="corner" />
      </View>
    </View>
  );
}
