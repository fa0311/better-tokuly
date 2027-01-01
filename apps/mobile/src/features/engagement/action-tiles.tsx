import type { ActionId, Offers, Slot } from "@tokuly/core/actions";
import { Ellipsis, type LucideIcon } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { FitText } from "#/components/fit-text";
import { hrefOf } from "#/features/navigation/destinations";
import { openHref } from "#/features/navigation/tabs-under";
import { useFormatDistance } from "#/features/settings/preferences";
import { explain } from "#/lib/say";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { ACTION_ICONS } from "./action-icons";

/** What an action without an address does here; a list is a choice first (the answers to a plan). */
export type ActionRuns = Partial<Record<ActionId, (() => void) | SheetAction[]>>;

/** Why a slot is refused right now, in words. */
export function useReason(): (slot: Slot) => string | undefined {
  const { t } = useTranslation();
  const formatDistance = useFormatDistance();
  return ({ dimmed }) =>
    dimmed && t(dimmed.key, { distance: formatDistance(dimmed.distanceMeters ?? 0) });
}

/**
 * Pressing slots: `press` says why not, leads to the screen, or does the app's own thing; `sheet`
 * shows a slot's choices, headed by what they are `about`. Render it once.
 */
function usePress(runs: ActionRuns, about?: string) {
  const { t } = useTranslation();
  const reasonOf = useReason();
  const [choosing, setChoosing] = useState<Slot>();
  const [open, setOpen] = useState(false);
  const press = (slot: Slot) => {
    const reason = reasonOf(slot);
    const run = runs[slot.id];
    if (reason) explain(reason);
    else if (slot.path) openHref(hrefOf(slot.path));
    else if (Array.isArray(run)) {
      setChoosing(slot);
      setOpen(true);
    } else run?.();
  };
  const choices = choosing && runs[choosing.id];
  return {
    reasonOf,
    press,
    sheet: Array.isArray(choices) && (
      <ActionSheet
        visible={open}
        title={choosing && t(choosing.label)}
        description={about}
        onClose={() => setOpen(false)}
        actions={choices}
      />
    ),
  };
}

/** What is behind a "more", as the entries of an `ActionSheet`; a list of choices stands in it open. */
export function useSlotActions(slots: readonly Slot[], runs: ActionRuns): SheetAction[] {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const reasonOf = useReason();
  return slots.flatMap((slot): SheetAction[] => {
    const Icon = ACTION_ICONS[slot.icon];
    const destructive = slot.id === "report" || slot.id === "delete";
    const refused = reasonOf(slot);
    const run = runs[slot.id];
    if (!refused && Array.isArray(run)) return run;
    return [
      {
        key: slot.id,
        label: t(slot.label),
        icon: <Icon size={20} color={destructive ? colors["word-danger"] : colors.ink} />,
        destructive,
        refused,
        checked: slot.on,
        onPress: () => {
          if (refused) explain(refused);
          else if (slot.path) openHref(hrefOf(slot.path));
          else if (typeof run === "function") run();
        },
      },
    ];
  });
}

/**
 * What stands in front on a surface with room for icons only (the bar of a conversation, a row of
 * a list, beside a profile's main action): a round button each, named for a screen reader.
 * Refused for now, a button stays where it is, dimmed, and says why.
 */
export function ActionButtons({
  slots,
  runs,
  look = "bar",
  hidden,
  joins,
}: {
  slots: readonly Slot[];
  runs: ActionRuns;
  /** `raised`: on the page beside other buttons, not in a bar. */
  look?: "bar" | "raised";
  /** Whether they are offered is not known yet: their room is kept. */
  hidden?: boolean;
  /** What is under way already, so that its button joins it: lit, under this name. */
  joins?: Partial<Record<ActionId, string | undefined>>;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { reasonOf, press, sheet } = usePress(runs);
  const buttons = slots.map((slot) => {
    const Icon = ACTION_ICONS[slot.icon];
    const reason = reasonOf(slot);
    const joining = joins?.[slot.id];
    return (
      <Pressable
        key={slot.id}
        testID={`action-${slot.id}`}
        accessibilityRole="button"
        accessibilityLabel={joining ?? t(slot.label)}
        accessibilityHint={reason}
        accessibilityElementsHidden={hidden}
        importantForAccessibility={hidden ? "no-hide-descendants" : "auto"}
        disabled={hidden}
        onPress={() => press(slot)}
        className={`size-11 items-center justify-center rounded-full active:opacity-70 ${look === "raised" ? "bg-surface" : ""} ${hidden ? "opacity-0" : reason ? "opacity-55" : ""}`}
        style={look === "raised" ? sticker(colors, "sm") : undefined}
      >
        <Icon
          size={look === "raised" ? 20 : 22}
          color={joining ? colors["word-success"] : colors.ink}
        />
      </Pressable>
    );
  });
  return (
    <>
      {buttons}
      {sheet}
    </>
  );
}

/** An action as a button with its name: the first one of a page about something, or one to answer with. */
export function ActionMain({
  slot,
  runs,
  variant = "primary",
}: {
  slot: Slot;
  runs: ActionRuns;
  variant?: "primary" | "secondary";
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { press, sheet } = usePress(runs);
  const Icon = ACTION_ICONS[slot.icon];
  return (
    <View className={slot.dimmed ? "opacity-55" : undefined}>
      <Button
        testID={`main-${slot.id}`}
        block
        variant={variant}
        icon={<Icon size={16} color={variant === "primary" ? colors["on-brand"] : colors.ink} />}
        onPress={() => press(slot)}
      >
        {t(slot.label)}
      </Button>
      {sheet}
    </View>
  );
}

/**
 * What `offers` of `@tokuly/core/actions` gives a card, as the web's `ActionTiles`: four tiles a
 * row, the last one 「もっと見る」 when there are more than fit. One that is on (a saved
 * place) is filled. A dimmed tile stays where it is and says why when it is pressed.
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
  const [open, setOpen] = useState(false);
  const { reasonOf, press, sheet } = usePress(runs, about);

  const tiles = [
    ...front.map((slot) => ({
      id: slot.id as string,
      label: t(slot.label),
      Icon: ACTION_ICONS[slot.icon],
      reason: reasonOf(slot),
      on: slot.on,
      onPress: () => press(slot),
    })),
    ...(more.length > 0
      ? [
          {
            id: "more",
            label: t("common:actions.more"),
            Icon: Ellipsis,
            reason: undefined,
            on: undefined,
            onPress: () => setOpen(true),
          },
        ]
      : []),
  ];
  return (
    <View className="min-h-16 gap-2" testID="action-tiles">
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
        actions={useSlotActions(more, runs)}
      />
      {sheet}
    </View>
  );
}

/**
 * The same slots at the foot of one line of a list, as the web's `ActionRow`: the first as a button
 * with its name, the rest behind 「もっと見る」.
 */
export function ActionRow({
  offers: { front, more },
  about,
  runs,
  testID,
}: {
  offers: Offers;
  about: string;
  runs: ActionRuns;
  testID?: string;
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const { reasonOf, press, sheet } = usePress(runs, about);
  return (
    <View testID={testID ?? "action-row"} className="min-h-11 flex-row items-center gap-2">
      {front.map((slot) => {
        const Icon = ACTION_ICONS[slot.icon];
        const reason = reasonOf(slot);
        return (
          <Pressable
            key={slot.id}
            testID={`action-${slot.id}`}
            accessibilityRole="button"
            accessibilityLabel={t(slot.label)}
            accessibilityHint={reason}
            onPress={() => press(slot)}
            className={`min-h-11 shrink flex-row items-center gap-1.5 rounded-full border-2 border-line bg-surface px-4 active:bg-surface-2 ${reason ? "opacity-55" : ""}`}
          >
            <Icon size={16} color={colors.ink} />
            <Text numberOfLines={1} className="shrink text-sm font-black text-ink">
              {t(slot.label)}
            </Text>
          </Pressable>
        );
      })}
      {more.length > 0 && (
        <>
          <View className="flex-1" />
          <Pressable
            testID="action-more"
            accessibilityRole="button"
            accessibilityLabel={t("common:actions.more")}
            onPress={() => setOpen(true)}
            className="size-11 items-center justify-center rounded-full border-2 border-line bg-surface active:bg-surface-2"
          >
            <Ellipsis size={20} color={colors.ink} />
          </Pressable>
        </>
      )}
      <ActionSheet
        visible={open}
        title={about}
        onClose={() => setOpen(false)}
        actions={useSlotActions(more, runs)}
      />
      {sheet}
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
  on,
  first,
  onPress,
}: {
  id: string;
  label: string;
  Icon: LucideIcon;
  /** Why it is refused right now: said to a screen reader, and when it is pressed. */
  reason: string | undefined;
  /** For one that is switched on and off: whether it is on. */
  on: boolean | undefined;
  first: boolean;
  onPress(): void;
}) {
  const { colors } = useTheme();
  const look = on
    ? { box: "bg-lime", text: "text-[#17122b]", icon: INK_ON_BRIGHT }
    : first
      ? { box: "bg-brand", text: "text-on-brand", icon: colors["on-brand"] }
      : { box: "bg-surface", text: "text-ink", icon: colors.ink };
  return (
    <Pressable
      testID={`action-${id}`}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={reason}
      accessibilityState={on === undefined ? undefined : { selected: on }}
      onPress={onPress}
      className={`min-h-16 grow items-center justify-center gap-1 rounded-control px-1 py-1.5 active:opacity-70 ${look.box} ${reason ? "opacity-55" : ""}`}
      style={sticker(colors, "sm")}
    >
      <Icon size={20} color={look.icon} />
      <FitText wraps size={11} smallest={9} className={`text-center font-black ${look.text}`}>
        {label}
      </FitText>
    </Pressable>
  );
}
