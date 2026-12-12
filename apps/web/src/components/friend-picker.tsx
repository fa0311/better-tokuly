import { useQuery } from "@tanstack/react-query";
import { type common, social } from "@tokuly/api";
import { Check, Search } from "lucide-react";
import { useState } from "react";
import { UserRow } from "#/components/identity";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { TextField } from "#/components/ui/field";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { api } from "#/lib/api";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";

/** Every friend of the caller, for the pickers (one cache for every area's picker). */
export function useAllFriends(enabled = true) {
  return useQuery({
    queryKey: ["social", "friends", "all"],
    queryFn: async () => {
      const friends: social.Friend[] = [];
      let cursor = "";
      do {
        const page = await api()
          .service(social.FriendService)
          .listFriends({ page: { limit: 100, cursor } });
        friends.push(...page.friends);
        cursor = page.page?.nextCursor ?? "";
      } while (cursor);
      return friends;
    },
    staleTime: 60_000,
    enabled,
  });
}

/** The round tick at the end of a picker's row. */
function Tick({ checked }: { checked: boolean }) {
  return (
    <span
      className={cn(
        "grid size-7 shrink-0 place-items-center rounded-full border-2",
        checked ? "border-ink bg-lime text-[#17122b]" : "border-line",
      )}
    >
      {checked && <Check className="size-4" strokeWidth={3} />}
    </span>
  );
}

/**
 * People as rows to tick, the one look of every friend picker. With `single`, a tap chooses
 * and no tick is shown.
 */
export function FriendChecklist({
  users,
  selected,
  onToggle,
  single,
  className,
}: {
  users: common.UserSummary[];
  selected: readonly string[];
  onToggle(user: common.UserSummary): void;
  single?: boolean;
  className?: string;
}) {
  return (
    <ul className={cn("flex flex-col gap-1", className)}>
      {users.map((user) => {
        const checked = selected.includes(user.id);
        return (
          <li key={user.id}>
            <UserRow
              user={user}
              outlined
              checked={single ? undefined : checked}
              onClick={() => onToggle(user)}
              className={cn(checked && "bg-brand-soft")}
            >
              {!single && <Tick checked={checked} />}
            </UserRow>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Ticks friends in place, in a form; `empty` is said when the person has no friends yet.
 */
export function InlineFriendPicker({
  selected,
  onChange,
  empty,
}: {
  selected: string[];
  onChange(userIds: string[]): void;
  empty: string;
}) {
  const friends = useAllFriends();
  const people = (friends.data ?? []).flatMap((friend) => (friend.user ? [friend.user] : []));
  if (friends.isPending) return <Skeleton className="h-14" />;
  if (people.length === 0)
    return <p className="rounded-2xl bg-surface-2 px-4 py-3 text-sm text-ink-soft">{empty}</p>;
  return (
    <FriendChecklist
      className="max-h-64 overflow-y-auto"
      users={people}
      selected={selected}
      onToggle={(user) =>
        onChange(
          selected.includes(user.id)
            ? selected.filter((id) => id !== user.id)
            : [...selected, user.id],
        )
      }
    />
  );
}

export interface FriendPickerProps {
  open: boolean;
  onOpenChange(open: boolean): void;
  title: string;
  description?: string;
  /** Who is ticked when the sheet opens. */
  initial?: string[];
  /** Friends left out of the list (already members, already invited). */
  exclude?: string[];
  /** Choose exactly one person: tapping a row confirms. */
  single?: boolean;
  confirmLabel?: string;
  loading?: boolean;
  onConfirm(users: common.UserSummary[]): void;
}

/** A sheet for choosing among the person's friends: search, tick, confirm. */
export function FriendPicker({
  open,
  onOpenChange,
  title,
  description,
  initial,
  exclude,
  single,
  confirmLabel,
  loading,
  onConfirm,
}: FriendPickerProps) {
  const { t } = useTranslation("friends");
  const friends = useAllFriends(open);
  const [selected, setSelected] = useState<string[]>(initial ?? []);
  const [query, setQuery] = useState("");
  // Each opening starts from what the caller says is chosen.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setSelected(initial ?? []);
      setQuery("");
    }
  }

  const excluded = new Set(exclude ?? []);
  const users = (friends.data ?? []).flatMap((friend) =>
    friend.user && !excluded.has(friend.user.id) ? [friend.user] : [],
  );
  const needle = query.trim().replace(/^@/, "").toLowerCase();
  const shown = needle
    ? users.filter(
        (user) =>
          user.displayName.toLowerCase().includes(needle) ||
          user.handle.toLowerCase().includes(needle),
      )
    : users;
  const toggle = (user: common.UserSummary) => {
    if (single) return onConfirm([user]);
    setSelected((current) =>
      current.includes(user.id) ? current.filter((id) => id !== user.id) : [...current, user.id],
    );
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      footer={
        single ? undefined : (
          <Button
            block
            loading={loading}
            disabled={friends.isPending || users.length === 0}
            onClick={() => onConfirm(users.filter((user) => selected.includes(user.id)))}
          >
            {confirmLabel ?? t("picker.confirm")}
            {selected.length > 0 && (
              <span className="rounded-full bg-on-brand/25 px-2 text-sm">{selected.length}</span>
            )}
          </Button>
        )
      }
    >
      {friends.isPending ? (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-14" />
          <Skeleton className="h-14" />
          <Skeleton className="h-14" />
        </div>
      ) : users.length === 0 ? (
        <EmptyState emoji="🫥" title={t("picker.empty")} body={t("picker.emptyBody")} />
      ) : (
        <>
          {users.length > 6 && (
            <TextField
              className="mb-3"
              aria-label={t("search.placeholder")}
              placeholder={t("search.placeholder")}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              trailing={<Search className="mr-2 size-5 text-ink-faint" />}
            />
          )}
          <FriendChecklist users={shown} selected={selected} onToggle={toggle} single={single} />
          {shown.length === 0 && (
            <p className="py-8 text-center text-sm font-bold text-ink-faint">{t("search.empty")}</p>
          )}
        </>
      )}
    </Dialog>
  );
}
