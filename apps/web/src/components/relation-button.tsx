import { Check, ChevronDown, Clock, Plus, UserPlus } from "lucide-react";
import type { ReactNode } from "react";
import { Button, type ButtonProps } from "#/components/ui/button";
import { Menu, type MenuAction } from "#/components/ui/menu";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";

/**
 * What ties the viewer to a person, a channel or a community, and how:
 * becoming friends, following, subscribing, joining.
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
  onClick?(): void;
  /** The controls of an active tie, as a menu under the button, instead of `onClick`. */
  actions?: MenuAction[];
  loading?: boolean;
  disabled?: boolean;
  size?: Extract<ButtonProps["size"], "sm" | "md">;
  block?: boolean;
  /**
   * Beside the page's main action (フォロー next to ともだちになる): the not-yet
   * state in the quiet look, its words and plus in the brand colour.
   */
  quiet?: boolean;
  /** An icon of the active state instead of the check (the channel's bell). */
  activeIcon?: ReactNode;
  className?: string;
  "aria-label"?: string;
  "data-testid"?: string;
}

const NONE_ICON: Record<RelationKind, ReactNode> = {
  friend: <UserPlus className="size-4" />,
  follow: <Plus className="size-4" />,
  subscribe: <Plus className="size-4" />,
  join: <Plus className="size-4" />,
};

/**
 * The one button for every tie (`docs/develop/ui.md`, "People and other named
 * things"): ともだちになる, フォロー, 登録 and 参加, in one look and one set of
 * states wherever they appear (a profile, a row, a card, a search hit). Not
 * yet is the brand colour with a plus; asked is quiet with a clock; a tie that
 * holds is quiet with a check, and opens its controls when it has any.
 * The feature owns what a tap does; this owns the words and the look.
 */
export function RelationButton({
  kind,
  state,
  reverse,
  onClick,
  actions,
  loading,
  disabled,
  size = "md",
  block,
  activeIcon,
  quiet,
  className,
  ...rest
}: RelationButtonProps) {
  const { t } = useTranslation("common");
  const label = relationLabel(t, kind, state, reverse);
  if (state === "none")
    return (
      <Button
        size={size}
        block={block}
        variant={quiet ? "secondary" : "primary"}
        className={cn(quiet && "text-brand", className)}
        icon={NONE_ICON[kind]}
        loading={loading}
        disabled={disabled}
        onClick={onClick}
        data-relation={state}
        {...rest}
      >
        {label}
      </Button>
    );
  const opens = Boolean(actions?.length || (state !== "requested" && onClick));
  const button = (
    <Button
      size={size}
      block={block}
      variant="secondary"
      className={className}
      icon={
        state === "requested" ? (
          <Clock className="size-4" />
        ) : (
          (activeIcon ?? <Check className="size-4" />)
        )
      }
      loading={loading}
      disabled={disabled || (!onClick && !actions?.length)}
      aria-haspopup={opens ? (actions ? "menu" : "dialog") : undefined}
      onClick={actions ? undefined : onClick}
      data-relation={state}
      {...rest}
    >
      {label}
      {opens && <ChevronDown className="size-4" aria-hidden />}
    </Button>
  );
  return actions?.length ? <Menu trigger={button} actions={actions} /> : button;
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
