import type { ActionId, Offers, Slot } from "@tokuly/core/actions";
import { type Href, router } from "expo-router";
import { Ellipsis, type LucideIcon } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { toast } from "#/components/toast";
import { hrefOf } from "#/features/navigation/destinations";
import { useFormatDistance } from "#/features/settings/preferences";
import { sticker, useTheme } from "#/lib/theme";
import { ACTION_ICONS } from "./action-icons";

/** What an action without an address does here. */
export type ActionRuns = Partial<Record<ActionId, () => void>>;

/**
 * What `offers` of `@tokuly/core/actions` gives a card, as the web's `ActionTiles`: four tiles a
 * row, the last one 「もっと見る」 when there are more than fit. A dimmed tile stays where it is and
 * says why when it is pressed.
 */
export function ActionTiles({
  offers: { front, more },
  about,
  runs,
}: {
  offers: Offers;
  /** What they are done with, the heading of 「もっと見る」. */
  about: string;
  runs: ActionRuns;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const formatDistance = useFormatDistance();
  const [open, setOpen] = useState(false);

  const reasonOf = ({ dimmed }: Slot) =>
    dimmed && t(dimmed.key, { distance: formatDistance(dimmed.distanceMeters ?? 0) });
  const press = (slot: Slot) => {
    const reason = reasonOf(slot);
    if (reason) toast(reason);
    else if (slot.path) router.push(hrefOf(slot.path) as Href);
    else runs[slot.id]?.();
  };

  const tiles = [
    ...front.map((slot) => ({
      id: slot.id as string,
      label: t(slot.label),
      Icon: ACTION_ICONS[slot.icon],
      reason: reasonOf(slot),
      onPress: () => press(slot),
    })),
    ...(more.length > 0
      ? [
          {
            id: "more",
            label: t("common:actions.more"),
            Icon: Ellipsis,
            reason: undefined,
            onPress: () => setOpen(true),
          },
        ]
      : []),
  ];
  return (
    <View className="gap-2" testID="action-tiles">
      {rowsOf(tiles).map((row) => (
        <View key={row[0]?.id} className="flex-row gap-2">
          {row.map((tile) => (
            // The column is the box around the tile: a tile's own border and padding would widen it.
            <View key={tile.id} className="flex-1">
              <Tile {...tile} first={tile.id === tiles[0]?.id} />
            </View>
          ))}
          {/* The last row keeps the columns of the one above. */}
          {Array.from({ length: COLUMNS - row.length }, (_, index) => (
            <View key={`empty-${index + row.length}`} className="flex-1" />
          ))}
        </View>
      ))}
      <ActionSheet
        visible={open}
        title={about}
        onClose={() => setOpen(false)}
        actions={more.map((slot) => {
          const Icon = ACTION_ICONS[slot.icon];
          return {
            key: slot.id,
            label: t(slot.label),
            icon: <Icon size={20} color={colors.ink} />,
            onPress: () => press(slot),
          };
        })}
      />
    </View>
  );
}

const COLUMNS = 4;

const rowsOf = <T,>(items: readonly T[]): T[][] =>
  Array.from({ length: Math.ceil(items.length / COLUMNS) }, (_, row) =>
    items.slice(row * COLUMNS, (row + 1) * COLUMNS),
  );

function Tile({
  id,
  label,
  Icon,
  reason,
  first,
  onPress,
}: {
  id: string;
  label: string;
  Icon: LucideIcon;
  /** Why it is refused right now: said to a screen reader, and when it is pressed. */
  reason: string | undefined;
  first: boolean;
  onPress(): void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      testID={`action-${id}`}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={reason}
      onPress={onPress}
      className={`h-16 items-center justify-center gap-1 rounded-control px-1 active:opacity-70 ${first ? "bg-brand" : "bg-surface"} ${reason ? "opacity-55" : ""}`}
      style={sticker(colors, "sm")}
    >
      <Icon size={20} color={first ? colors["on-brand"] : colors.ink} />
      <Text
        numberOfLines={1}
        className={`text-[11px] font-black ${first ? "text-on-brand" : "text-ink"}`}
      >
        {label}
      </Text>
    </Pressable>
  );
}
