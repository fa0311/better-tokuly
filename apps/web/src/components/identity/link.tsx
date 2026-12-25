import { Link } from "@tanstack/react-router";
import type { IdentityProps } from "@tokuly/core/identity";
import type { ReactNode } from "react";
import { useIdentity } from "./held";

export interface UserLinkProps extends IdentityProps {
  children: ReactNode;
  className?: string;
  tabIndex?: number;
  "aria-hidden"?: boolean;
  "aria-label"?: string;
  "data-testid"?: string;
  /** Runs before the page opens: a sheet or viewer the link is in closes first. */
  onClick?(): void;
}

/**
 * `children` as a link to the page of who is shown: `/u/$handle` for a person, `/c/$handle` for a
 * channel. A deleted account, or nobody, has no page: then the children are plain.
 */
export function UserLink({ user, channel, author, children, className, ...rest }: UserLinkProps) {
  const identity = useIdentity({ user, channel, author });
  if (!identity || identity.deleted || !identity.handle)
    return (
      <span className={className} aria-hidden={rest["aria-hidden"]}>
        {children}
      </span>
    );
  return identity.kind === "channel" ? (
    <Link to="/c/$handle" params={{ handle: identity.handle }} className={className} {...rest}>
      {children}
    </Link>
  ) : (
    <Link to="/u/$handle" params={{ handle: identity.handle }} className={className} {...rest}>
      {children}
    </Link>
  );
}
