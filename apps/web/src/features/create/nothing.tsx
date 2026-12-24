import { Link } from "@tanstack/react-router";
import { nextStep, type Subjects } from "@tokuly/core/actions";
import { type EmptyId, emptyOf } from "@tokuly/core/actions/empty";
import { Button, type ButtonProps, buttonLook } from "#/components/ui/button";
import { EmptyState } from "#/components/ui/page";
import { ActionIcon } from "#/features/engagement/action-icon";
import { type ActionRuns, linkTo } from "#/features/engagement/action-tiles";
import { cn } from "#/lib/cn";
import { namespacesOf } from "#/lib/i18n";
import { useTranslation } from "#/lib/use-translation";
import { MAKING } from "./store";

interface NothingProps {
  of: EmptyId;
  /** What the page is about, where the action is done with it; left out while the viewer may not. */
  things?: Partial<Subjects>;
  /** What this page's own forms do, for an action that is no address. */
  runs?: ActionRuns;
}

/**
 * A page or list that is empty because its reader has just started: what will be here, and the one
 * action that fills it (`EMPTY` of `@tokuly/core/actions/empty`). Drawn once the read came back
 * empty, never while it is on its way. A search or filter without a match, and somebody else's
 * empty page, are a plain `EmptyState`.
 */
export function Nothing(props: NothingProps) {
  const { emoji, title, body, button } = useNothing(props, { variant: "primary" });
  return (
    <div data-testid={`nothing-${props.of}`}>
      <EmptyState emoji={emoji} title={title} body={body} action={button} />
    </div>
  );
}

/** The same on one line, for the foot of the map: the words and the button take all of it. */
export function NothingStrip(props: NothingProps) {
  const { title, body, button } = useNothing(props, { variant: "lime", size: "sm" }, false);
  return (
    <>
      <div className="min-w-0 flex-1">
        <p className="text-sm leading-snug font-black wrap-anywhere">{title}</p>
        <p className="text-xs leading-snug text-ink-soft wrap-anywhere">{body}</p>
      </div>
      {button}
    </>
  );
}

/** Its words and its button, for a page that is no plain page (the shorts feed over its dark stage). */
export function useNothing(
  { of, things, runs }: NothingProps,
  look: Pick<ButtonProps, "variant" | "size">,
  /** On one line the words take the room. */
  icon = true,
) {
  const { emoji, title, body, fill } = emptyOf(of);
  const slot = nextStep([fill], { me: {}, start: {}, ...things }, "web");
  const { t, ready } = useTranslation(namespacesOf([title, ...(slot ? [slot.label] : [])]));
  const run = slot && ({ ...MAKING, ...runs } as ActionRuns)[slot.id];
  const face = slot && (
    <>
      {icon && <ActionIcon name={slot.icon} className="size-4" />}
      <span className="min-h-[1lh]">{t(slot.label)}</span>
    </>
  );
  // Its name is another feature's word and may come later: the button keeps its room until then.
  const hidden = ready ? undefined : "invisible";
  return {
    emoji,
    title: t(title),
    body: body && t(body),
    button: slot?.path ? (
      <Link {...linkTo(slot.path)} className={cn(buttonLook(look), hidden)}>
        {face}
      </Link>
    ) : (
      typeof run === "function" && (
        <Button {...look} className={hidden} onClick={run}>
          {face}
        </Button>
      )
    ),
  };
}
