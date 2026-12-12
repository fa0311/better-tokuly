import { useQuery } from "@tanstack/react-query";
import { type common, social } from "@tokuly/api";
import { friendQueries } from "@tokuly/core/friends";
import { Check, Search } from "lucide-react";
import { useEffect, useState } from "react";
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
 * and no tick is shown. Once `limit` people are ticked the other rows are greyed out; a row
 * `unavailable` names a reason for is greyed out and says it in place of the handle.
 */
export function FriendChecklist({
  users,
  selected,
  onToggle,
  single,
  limit,
  unavailable,
  className,
}: {
  users: common.UserSummary[];
  selected: readonly string[];
  onToggle(user: common.UserSummary): void;
  single?: boolean;
  limit?: number;
  unavailable?(user: common.UserSummary): string | undefined;
  className?: string;
}) {
  const full = limit !== undefined && selected.length >= limit;
  return (
    <ul className={cn("flex flex-col gap-1", className)}>
      {users.map((user) => {
        const checked = selected.includes(user.id);
        const why = checked ? undefined : unavailable?.(user);
        return (
          <li key={user.id}>
            <UserRow
              user={user}
              outlined
              checked={single ? undefined : checked}
              disabled={(!checked && full) || why !== undefined}
              hideHandle={why !== undefined}
              detail={why}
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

/** The caller's friends matching `query`, searched on the server (first page). */
function useFriendSearch(query: string, enabled: boolean) {
  return useQuery({
    ...friendQueries.list(() => api().service(social.FriendService), query),
    enabled,
  });
}

/**
 * Ticks friends in place, in a form; `empty` is said when the person has no friends yet.
 * With `search` (the field's placeholder), a search field asks the server, for lists too long
 * to load whole; `noMatch` is said when it finds nobody.
 */
export function InlineFriendPicker({
  selected,
  onChange,
  empty,
  search,
  noMatch,
  exclude,
  limit,
  onFull,
  unavailable,
  onListed,
  className = "max-h-64 overflow-y-auto",
}: {
  selected: string[];
  /** The new choice, and the person whose row was tapped. */
  onChange(userIds: string[], user: common.UserSummary): void;
  empty: string;
  search?: string;
  noMatch?: string;
  /** Friends left out of the list (already members). */
  exclude?: readonly string[];
  /** At most this many can be chosen. */
  limit?: number;
  /** Told when a row is tapped while `limit` are chosen; without it those rows are greyed out. */
  onFull?(): void;
  unavailable?(user: common.UserSummary): string | undefined;
  /** Told the IDs of the friends listed, whenever they change. */
  onListed?(userIds: string[]): void;
  className?: string;
}) {
  const [query, setQuery] = useState("");
  const all = useAllFriends(search === undefined);
  const found = useFriendSearch(query.trim().replace(/^@/, ""), search !== undefined);
  const friends = search === undefined ? all : found;
  const list = search === undefined ? all.data : found.data?.friends;
  const excluded = new Set(exclude ?? []);
  const people = (list ?? []).flatMap((friend) =>
    friend.user && !excluded.has(friend.user.id) ? [friend.user] : [],
  );
  const listed = people.map((user) => user.id).join(",");
  useEffect(() => {
    onListed?.(listed ? listed.split(",") : []);
  }, [listed, onListed]);
  const toggle = (user: common.UserSummary) => {
    if (selected.includes(user.id))
      return onChange(
        selected.filter((id) => id !== user.id),
        user,
      );
    if (limit !== undefined && selected.length >= limit) return onFull?.();
    onChange([...selected, user.id], user);
  };
  const searching = query.trim() !== "";

  const rows = friends.isPending ? (
    <Skeleton className="h-14" />
  ) : people.length === 0 ? (
    <p className="rounded-2xl bg-surface-2 px-4 py-3 text-sm text-ink-soft">
      {searching ? (noMatch ?? empty) : empty}
    </p>
  ) : (
    <FriendChecklist
      className={className}
      users={people}
      selected={selected}
      onToggle={toggle}
      limit={onFull ? undefined : limit}
      unavailable={unavailable}
    />
  );
  if (search === undefined) return rows;
  return (
    <div className="flex flex-col gap-2">
      <TextField
        aria-label={search}
        placeholder={search}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        trailing={<Search className="mr-2 size-5 text-ink-faint" />}
      />
      {rows}
    </div>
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
