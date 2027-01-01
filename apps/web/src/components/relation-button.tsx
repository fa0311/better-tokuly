import {
  type RelationKind,
  type RelationState,
  relationLabel,
  relationLabels,
} from "@tokuly/core/profile";
import { Check, ChevronDown, Clock, Plus, UserPlus } from "lucide-react";
import { type ReactNode, useRef } from "react";
import { Button, type ButtonProps } from "#/components/ui/button";
import { Menu, type MenuAction } from "#/components/ui/menu";
import { cn } from "#/lib/cn";
import { focusOnOpen } from "#/lib/focus";
import { explain } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";

export interface RelationButtonProps {
  kind: RelationKind;
  state: RelationState;
  /** Whom or what the tie is with, by name: the heading of its controls on a phone. */
  about: string;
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
  /** An answer about them is on its way (`Button`). */
  sending?: boolean;
  disabled?: boolean;
  /** Why the tie cannot be made now: the button stays, dimmed, and says so when it is pressed. */
  refused?: string;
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
 * holds is quiet with a check, and opens its controls when it has any. It is
 * as wide in one state as in the others.
 * The feature owns what a tap does; this owns the words and the look.
 */
export function RelationButton({
  kind,
  about,
  state,
  reverse,
  onClick,
  actions,
  loading,
  sending,
  disabled,
  refused,
  size = "md",
  block,
  activeIcon,
  quiet,
  className,
  ...rest
}: RelationButtonProps) {
  const { t } = useTranslation("common");
  const label = relationLabel(t, kind, state, reverse);
  const labels = relationLabels(t, kind, reverse);
  // The tie turns the button into another one (a menu's): that one takes the focus the pressed one had.
  const pressedIn = useRef<RelationState>(undefined);
  const press = (act: (() => void) | undefined) =>
    act &&
    (() => {
      pressedIn.current = state;
      act();
    });
  const takesFocus = (element: HTMLButtonElement | null) => {
    if (!element || pressedIn.current === undefined || pressedIn.current === state) return;
    pressedIn.current = undefined;
    if (document.activeElement === document.body) focusOnOpen(element);
  };
  if (state === "none")
    return (
      <Button
        ref={takesFocus}
        size={size}
        block={block}
        variant={quiet ? "secondary" : "primary"}
        className={cn(quiet && "text-brand", refused && "opacity-55", className)}
        icon={NONE_ICON[kind]}
        labels={labels}
        loading={loading}
        sending={sending}
        disabled={disabled}
        aria-disabled={refused ? true : undefined}
        aria-description={refused}
        onClick={refused ? () => explain(refused) : press(onClick)}
        data-relation={state}
        {...rest}
      >
        {label}
      </Button>
    );
  const opens = Boolean(actions?.length || (state !== "requested" && onClick));
  const button = (
    <Button
      ref={takesFocus}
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
      labels={labels}
      trailing={opens && <ChevronDown className="size-4" aria-hidden />}
      loading={loading}
      sending={sending}
      disabled={disabled || (!onClick && !actions?.length)}
      aria-haspopup={opens ? (actions ? "menu" : "dialog") : undefined}
      onClick={actions ? undefined : press(onClick)}
      data-relation={state}
      {...rest}
    >
      {label}
    </Button>
  );
  if (!actions?.length) return button;
  return (
    <Menu
      title={about}
      trigger={button}
      actions={actions.map((action) => ({
        ...action,
        onSelect: () => press(action.onSelect)?.(),
      }))}
    />
  );
}

export { type RelationKind, type RelationState, relationLabel };
