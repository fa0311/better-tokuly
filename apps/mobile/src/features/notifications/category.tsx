import { drawn } from "@tokuly/core/icons";
import {
  CATEGORY_FILLS,
  CATEGORY_ICON_SHAPES,
  categoryLook,
} from "@tokuly/core/notifications/looks";
import { FILL_CLASS, ON_FILL } from "@tokuly/core/tokens/tints";
import { createLucideIcon } from "lucide-react-native";
import { View } from "react-native";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";

const ICONS = drawn(createLucideIcon, CATEGORY_ICON_SHAPES);

const SIZES = {
  /** In the corner of a face. */
  corner: { box: "h-5 w-5 rounded-full border-2 border-surface", icon: 12 },
  /** Before a tab's word. */
  tab: { box: "h-5 w-5 rounded-md", icon: 12 },
  /** Before a row's words. */
  row: { box: "h-8 w-8 rounded-[10px]", icon: 16 },
  /** In the place of a face, and of its size (`UserFace` md), so the words of all rows line up. */
  face: { box: "size-[44px] rounded-xl", icon: 20 },
};

/** The icon of a category of notifications, as the web's `CategoryIcon`. */
export function CategoryIcon({ category, size }: { category: string; size: keyof typeof SIZES }) {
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
