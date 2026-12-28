import type { IdentityProps } from "@tokuly/core/identity";
import type { ReactNode } from "react";
import { EmojiText } from "#/features/emoji";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { useIdentity } from "./held";
import { UserLink } from "./link";
import { BotMark, VerifiedMark } from "./marks";

export interface UserNameProps extends IdentityProps {
  /** What the viewer calls them, in place of their name. */
  nickname?: string;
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
export function UserName({
  nickname,
  link = true,
  onOpen,
  className,
  textClassName,
  ...who
}: UserNameProps) {
  const { t } = useTranslation("common");
  const identity = useIdentity(who);
  if (!identity || identity.deleted)
    return (
      <span className={cn("min-w-0 truncate text-ink-faint", className)} data-testid="user-name">
        {t("identity.deleted")}
      </span>
    );
  const parts = (
    <>
      <span className={cn("min-w-0 truncate", textClassName)}>
        <EmojiText text={nickname || identity.name} />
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
  const identity = useIdentity(who);
  if (!identity || identity.deleted || !identity.handle) return null;
  return (
    <span className={cn("min-w-0 truncate", className)}>
      @{identity.handle}
      {suffix ? <> · {suffix}</> : null}
    </span>
  );
}
