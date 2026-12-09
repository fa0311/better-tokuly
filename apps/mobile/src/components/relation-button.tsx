import { Check, ChevronDown, Clock, Plus, UserPlus } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { useTheme } from "#/lib/theme";
import { ActionSheet, type SheetAction } from "./action-sheet";
import { Button } from "./button";

/**
 * What ties the viewer to a person, a channel or a community, and how:
 * becoming friends, following, subscribing, joining (the web's `RelationButton`).
 */
export type RelationKind = "friend" | "follow" | "subscribe" | "join";

/**
 * Where that tie stands: `none` (not yet), `requested` (asked, waiting for the
 * other side), `active` (friends, following, subscribed, a member) and
 * `mutual` (both ways: following someone who follows back).
 */
export type RelationState = "none" | "requested" | "active" | "mutual";

export interface RelationButtonProps {
  kind: RelationKind;
  state: RelationState;
  /**
   * The other side already reached out (they sent a friend request, they
   * follow the viewer), or, for a community, joining is asked for rather than
   * done: the `none` state then says so (承認する, フォローバック, 参加を申請).
   */
  reverse?: boolean;
  /** What a tap does. In the `active` state, opening the controls of the tie. */
  onPress?(): void;
  /** The controls of an active tie, in an `ActionSheet` the tap opens, instead of `onPress`. */
  actions?: SheetAction[];
  /** The sheet's title (whose tie it is), when `actions` are given. */
  actionsTitle?: string;
  /** Above the sheet's choices: what the current setting means. */
  actionsHeader?: ReactNode;
  loading?: boolean;
  disabled?: boolean;
  size?: "sm" | "md";
  block?: boolean;
  /**
   * Beside the page's main action (フォロー next to ともだちになる): the not-yet
   * state in the quiet look, its words and plus in the brand colour.
   */
  quiet?: boolean;
  /** An icon of the active state instead of the check (the channel's bell). */
  activeIcon?: ReactNode;
  testID?: string;
  accessibilityLabel?: string;
}

/**
 * The one button for every tie (`docs/develop/ui.md`): ともだちになる, フォロー,
 * 登録 and 参加, in one look and one set of states wherever they appear, with
 * the web's words. Not yet is the brand colour with a plus; asked is quiet
 * with a clock; a tie that holds is quiet with a check, and opens its controls
 * when it has any. The feature owns what a tap does; this owns the words and
 * the look.
 */
export function RelationButton({
  kind,
  state,
  reverse,
  onPress,
  actions,
  actionsTitle,
  actionsHeader,
  loading,
  disabled,
  size = "md",
  block,
  quiet,
  activeIcon,
  testID,
  accessibilityLabel,
}: RelationButtonProps) {
  const { t } = useTranslation("common");
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const label = relationLabel(t, kind, state, reverse);
  const iconSize = size === "sm" ? 14 : 16;
  if (state === "none") {
    const ink = quiet ? colors.brand : colors["on-brand"];
    return (
      <Button
        testID={testID}
        accessibilityLabel={accessibilityLabel}
        size={size}
        block={block}
        variant={quiet ? "secondary" : "primary"}
        tint={quiet ? "brand" : undefined}
        icon={
          kind === "friend" ? (
            <UserPlus size={iconSize} color={ink} />
          ) : (
            <Plus size={iconSize} color={ink} />
          )
        }
        loading={loading}
        disabled={disabled}
        onPress={onPress}
      >
        {label}
      </Button>
    );
  }
  const sheet = Boolean(actions?.length);
  const opens = sheet || (state !== "requested" && Boolean(onPress));
  return (
    <>
      <Button
        testID={testID}
        accessibilityLabel={accessibilityLabel}
        size={size}
        block={block}
        variant="secondary"
        icon={
          state === "requested" ? (
            <Clock size={iconSize} color={colors.ink} />
          ) : (
            (activeIcon ?? <Check size={iconSize} color={colors.ink} />)
          )
        }
        trailing={opens ? <ChevronDown size={iconSize} color={colors["ink-soft"]} /> : undefined}
        loading={loading}
        disabled={disabled || (!onPress && !sheet)}
        onPress={sheet ? () => setOpen(true) : onPress}
      >
        {label}
      </Button>
      {sheet && (
        <ActionSheet
          visible={open}
          title={actionsTitle}
          actions={actions ?? []}
          onClose={() => setOpen(false)}
        >
          {actionsHeader}
        </ActionSheet>
      )}
    </>
  );
}

/** The words of a tie in a state, for a toast or a label of one's own. */
export function relationLabel(
  t: (key: string) => string,
  kind: RelationKind,
  state: RelationState,
  reverse?: boolean,
): string {
  if (state === "none") {
    if (reverse) return t(`relation.${kind}.${kind === "join" ? "ask" : "reverse"}`);
    return t(`relation.${kind}.none`);
  }
  if (state === "mutual" && kind === "follow") return t("relation.follow.mutual");
  if (state === "requested" && (kind === "friend" || kind === "follow" || kind === "join"))
    return t(`relation.${kind}.requested`);
  return t(`relation.${kind}.active`);
}
