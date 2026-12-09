import { identityOf } from "@tokuly/core/identity";
import { Avatar, type AvatarProps } from "#/components/ui/avatar";
import { cn } from "#/lib/cn";
import { UserLink } from "./link";
import { nameOf } from "./name";

export interface UserFaceProps extends AvatarProps {
  /** Links to the page of who is shown (default). `false` inside a row that is one control. */
  link?: boolean;
  /**
   * The name next to it already links to the same page: the face stays a target for the pointer
   * but leaves the keyboard and screen readers to the name.
   */
  besideName?: boolean;
}

/** The face of a person or a channel, a link to its page unless `link={false}`. */
export function UserFace({
  link = true,
  besideName,
  className,
  user,
  channel,
  author,
  ...avatar
}: UserFaceProps) {
  const who = { user, channel, author };
  const identity = identityOf(who);
  if (!link || !identity || identity.deleted || !identity.handle)
    return <Avatar {...who} className={className} {...avatar} />;
  return (
    <UserLink
      {...who}
      className={cn("inline-block shrink-0 rounded-[0.6rem]", className)}
      {...(besideName ? { tabIndex: -1, "aria-hidden": true } : { "aria-label": nameOf(who) })}
    >
      <Avatar {...who} {...avatar} />
    </UserLink>
  );
}
