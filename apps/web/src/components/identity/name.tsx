import { type IdentityProps, identityOf } from "@tokuly/core/identity";
import type { ReactNode } from "react";
import { EmojiText } from "#/features/emoji";
import { cn } from "#/lib/cn";
import i18n from "#/lib/i18n";
import { useTranslation } from "#/lib/use-translation";
import { UserLink } from "./link";
import { BotMark, VerifiedMark } from "./marks";

/**
 * The name as plain text, for where a component cannot go: a sentence, an `aria-label`, a toast. A
 * deleted account is named as one. On screen, a name is `UserName`.
 */
export function nameOf(who: IdentityProps | undefined): string {
  const identity = who && identityOf(who);
  if (!identity) return "";
  if (identity.deleted) return i18n.t("identity.deleted", { ns: "common" });
  return identity.name;
}

/**
 * `@handle` as plain text, for where a component cannot go (a subtitle string, a label); empty for a
 * deleted account or one without a handle. On screen in a row, the handle is `UserHandle`.
 */
export function handleOf(who: IdentityProps | undefined): string {
  const identity = who && identityOf(who);
  if (!identity || identity.deleted || !identity.handle) return "";
  return `@${identity.handle}`;
}

export interface UserNameProps extends IdentityProps {
  /** Links to the page of who is shown (default). `false` inside a row that is one control. */
  link?: boolean;
  /** Runs before the page opens: the dialog or viewer the name is in closes first. */
  onOpen?(): void;
  className?: string;
  /** Classes of the name itself, without the marks (a colour by role). */
  textClassName?: string;
}

/**
 * The name of a person or a channel: its custom emoji drawn, then the verified mark, then the bot
 * mark; a link to its page unless `link={false}`. A deleted account is plain text with the deleted
 * look.
 */
export function UserName({ link = true, onOpen, className, textClassName, ...who }: UserNameProps) {
  const { t } = useTranslation("common");
  const identity = identityOf(who);
  if (!identity || identity.deleted)
    return (
      <span className={cn("min-w-0 truncate text-ink-faint", className)} data-testid="user-name">
        {t("identity.deleted")}
      </span>
    );
  const parts = (
    <>
      <span className={cn("min-w-0 truncate", textClassName)}>
        <EmojiText text={identity.name} />
      </span>
      {identity.verified && <VerifiedMark />}
      {identity.bot && <BotMark />}
    </>
  );
  const classes = cn("inline-flex min-w-0 max-w-full items-center gap-1", className);
  return link ? (
    <UserLink
      {...who}
      onClick={onOpen}
      className={cn(classes, "underline-offset-2 hover:underline")}
      data-testid="user-name"
    >
      {parts}
    </UserLink>
  ) : (
    <span className={classes} data-testid="user-name">
      {parts}
    </span>
  );
}

/** `@handle`, plain text, with `suffix` after a dot (「3日前」); nothing for a deleted account. */
export function UserHandle({
  className,
  suffix,
  ...who
}: IdentityProps & { className?: string; suffix?: ReactNode }) {
  const identity = identityOf(who);
  if (!identity || identity.deleted || !identity.handle) return null;
  return (
    <span className={cn("min-w-0 truncate", className)}>
      @{identity.handle}
      {suffix ? <> · {suffix}</> : null}
    </span>
  );
}
