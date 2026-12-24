import { nextStep, type Subjects } from "@tokuly/core/actions";
import { type EmptyId, emptyOf } from "@tokuly/core/actions/empty";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button, type ButtonProps } from "#/components/button";
import { EmptyState } from "#/components/page";
import { ACTION_ICONS } from "#/features/engagement/action-icons";
import type { ActionRuns } from "#/features/engagement/action-tiles";
import { hrefOf } from "#/features/navigation/destinations";
import { openHref } from "#/features/navigation/tabs-under";
import { useTheme } from "#/lib/theme";
import { MAKING } from "./store";

interface NothingProps {
  of: EmptyId;
  /** What the page is about, where the action is done with it; left out while the viewer may not. */
  things?: Partial<Subjects>;
  /** What this page's own forms do, instead of the address where there is one. */
  runs?: ActionRuns;
}

/**
 * A page or list that is empty because its reader has just started, as on the web: what will be
 * here, and the one action that fills it (`EMPTY` of `@tokuly/core/actions/empty`). Drawn once the
 * read came back empty, never while it is on its way. A search or filter without a match, and
 * somebody else's empty page, are a plain `EmptyState`.
 */
export function Nothing(props: NothingProps) {
  const { emoji, title, body, button } = useNothing(props, { variant: "primary" });
  return (
    <View testID={`nothing-${props.of}`}>
      <EmptyState emoji={emoji} title={title} body={body} action={button} />
    </View>
  );
}

/** The same on one line, for the foot of the map: the words and the button take all of it. */
export function NothingStrip(props: NothingProps) {
  const { title, body, button } = useNothing(props, { variant: "lime", size: "sm" }, false);
  return (
    <View testID={`nothing-${props.of}`} className="flex-row items-center gap-2">
      <View className="min-w-0 flex-1">
        <Text className="text-sm font-black text-ink">{title}</Text>
        {body && <Text className="text-xs text-ink-soft">{body}</Text>}
      </View>
      {button}
    </View>
  );
}

function useNothing(
  { of, things, runs }: NothingProps,
  look: Pick<ButtonProps, "variant" | "size">,
  /** On one line the words take the room. */
  withIcon = true,
) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { emoji, title, body, fill } = emptyOf(of);
  const slot = nextStep([fill], { me: {}, start: {}, ...things }, "app");
  const own = slot && runs?.[slot.id];
  const run =
    typeof own === "function" ? own : slot && (MAKING as Record<string, () => void>)[slot.id];
  const path = slot?.path;
  const press = typeof own !== "function" && path ? () => openHref(hrefOf(path)) : run;
  const Icon = slot && ACTION_ICONS[slot.icon];
  return {
    emoji,
    title: t(title),
    body: body && t(body),
    button: slot && Icon && press && (
      <Button
        {...look}
        testID={`fill-${slot.id}`}
        icon={withIcon ? <Icon size={16} color={colors["on-brand"]} /> : undefined}
        onPress={press}
      >
        {t(slot.label)}
      </Button>
    ),
  };
}
