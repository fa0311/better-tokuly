import { useQuery } from "@tanstack/react-query";
import { personQuery } from "@tokuly/core/profile";
import { X } from "lucide-react";
import { UserLink, useHandleOf, useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Row } from "#/components/ui/row";
import { profileClient } from "#/lib/api";

/**
 * Whose things a list shows while its address narrows it to one person (`/emoji?author=<id>`,
 * `/communities?member=<id>`: where the cards of a profile lead), with the way back to everything.
 */
export function PersonFilter({
  userId,
  title,
  clearLabel,
  onClear,
}: {
  userId: string;
  title(name: string): string;
  clearLabel: string;
  onClear(): void;
}) {
  const handleOf = useHandleOf();
  const nameOf = useNameOf();
  const user = useQuery(personQuery(profileClient, userId)).data?.profile?.user;
  return (
    <Row
      card
      data-testid="person-filter"
      leading={<Avatar user={user} size="md" />}
      title={title(nameOf({ user }) || "…")}
      below={
        // The line keeps its height until the handle is there.
        <span className="min-h-5 truncate text-sm font-bold">
          {user && (
            <UserLink user={user} className="text-brand">
              {handleOf({ user })}
            </UserLink>
          )}
        </span>
      }
    >
      <button
        type="button"
        onClick={onClear}
        aria-label={clearLabel}
        title={clearLabel}
        className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-surface-2"
      >
        <X className="size-5" />
      </button>
    </Row>
  );
}
