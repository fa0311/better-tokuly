import { Link } from "@tanstack/react-router";
import type { common } from "@tokuly/api";
import { UserHandle, useHeldAccount, VerifiedMark } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";

/**
 * A person in a table cell or fact sheet: avatar, name and handle, linking to
 * their page in the console. `fallback` is shown when there is nobody
 * (automatic actions, erased accounts). In a table a long name gives way, so that the other columns have room.
 */
export function UserCell({
  user: given,
  fallback,
  link = true,
  className,
}: {
  user?: common.UserSummary;
  fallback?: string;
  link?: boolean;
  className?: string;
}) {
  const { t } = useTranslation("admin");
  const user = useHeldAccount(given);
  // One line in a table, where it makes its column wide; in a card it goes on in the next line.
  if (!user)
    return <span className="text-ink-faint in-[td]:whitespace-nowrap">{fallback ?? "—"}</span>;
  const body = (
    <>
      <Avatar user={user} size="xs" />
      <span className="min-w-0">
        <span className="flex items-center gap-1">
          <span className="truncate font-bold">
            {user.deleted ? t("common.deletedUser") : user.displayName || user.handle}
          </span>
          {user.verified && <VerifiedMark />}
        </span>
        <UserHandle user={user} className="block text-xs text-ink-soft" />
      </span>
    </>
  );
  const classes = cn(
    "inline-flex max-w-full min-w-0 items-center gap-2 align-middle in-[td]:max-w-52",
    className,
  );
  return link && !user.deleted ? (
    <Link
      to="/admin/users/$userId"
      params={{ userId: user.id }}
      className={cn(classes, "rounded-lg hover:underline")}
    >
      {body}
    </Link>
  ) : (
    <span className={classes}>{body}</span>
  );
}
