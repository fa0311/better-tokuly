import type { common } from "@tokuly/api";
import { X } from "lucide-react";
import { InlineFriendPicker } from "#/components/friend-picker";
import { nameOf, UserName } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Nothing } from "#/features/create/nothing";
import { useTranslation } from "#/lib/use-translation";

/**
 * Picks several friends: a search, the friends as rows to tick, and the
 * chosen ones as chips on top. `excludeIds` are left out (people who are in
 * the group already).
 */
export function FriendPicker({
  selected,
  onChange,
  excludeIds = [],
  limit,
  onCandidates,
  unavailable,
}: {
  selected: common.UserSummary[];
  onChange(selected: common.UserSummary[]): void;
  excludeIds?: string[];
  /** At most this many can be chosen. */
  limit?: number;
  /** Told the IDs of the friends listed, whenever they change. */
  onCandidates?(ids: string[]): void;
  /** Friends listed but not to be chosen, and why. */
  unavailable?: { ids: ReadonlySet<string>; reason: string };
}) {
  const { t } = useTranslation("chat");
  const isSelected = (user: common.UserSummary) => selected.some((chosen) => chosen.id === user.id);
  const full = limit !== undefined && selected.length >= limit;
  const toggle = (user: common.UserSummary) => {
    if (isSelected(user)) onChange(selected.filter((chosen) => chosen.id !== user.id));
    else if (!full) onChange([...selected, user]);
  };

  return (
    <div className="flex flex-col gap-3">
      {selected.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label={t("picker.selected")}>
          {selected.map((user) => (
            <li key={user.id}>
              <button
                type="button"
                onClick={() => toggle(user)}
                className="flex h-8 items-center gap-1.5 rounded-full bg-brand-soft pr-2 pl-1 text-sm font-bold"
                aria-label={t("picker.remove", { name: nameOf({ user }) })}
              >
                <Avatar user={user} size="xs" />
                <span className="max-w-28 truncate">
                  <UserName user={user} link={false} />
                </span>
                <X className="size-3.5 text-ink-soft" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <InlineFriendPicker
        selected={selected.map((user) => user.id)}
        onChange={(_, user) => toggle(user)}
        search={t("picker.search")}
        empty={<Nothing of="groupPeople" />}
        noMatch={t("picker.noMatch")}
        exclude={excludeIds}
        limit={limit}
        unavailable={(user) => (unavailable?.ids.has(user.id) ? unavailable.reason : undefined)}
        onListed={onCandidates}
        className="-mx-2"
      />
    </div>
  );
}
