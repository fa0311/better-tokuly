import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { type common, social } from "@tokuly/api";
import type { EmptyId } from "@tokuly/core/actions/empty";
import {
  findPeople,
  friendsToPick,
  othersFound,
  type PeopleSource,
  type PickablePerson,
  peoplePages,
  peopleQuery,
  pickedAfter,
} from "@tokuly/core/friends";
import { Check, Plus, X } from "lucide-react";
import { type ReactNode, useRef, useState } from "react";
import { toast } from "sonner";
import { useDebounce } from "use-debounce";
import { UserName, UserRow, useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { useRailEdges } from "#/components/ui/scroller";
import { SearchField } from "#/components/ui/search-field";
import { Nothing } from "#/features/create/nothing";
import { TieTags } from "#/features/friends/parts";
import { api, profileClient } from "#/lib/api";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";

const FRIENDS = friendsToPick(() => api().service(social.FriendService));

/** Who may be picked, and how many: the same for the picker in a form, in a sheet and behind a field. */
export interface PeopleChoice {
  /** Whose rows: the viewer's friends (default), everybody (friends first, others as a name is typed), or a list of its own. */
  from?: "friends" | "everybody" | PeopleSource;
  /** One person: a tap picks, and picking them again lets them go. */
  single?: boolean;
  /** As many as may be picked; a tap past it says so. */
  limit?: number;
  /** Who is in already (members, invited): listed as such, not to be picked again. */
  taken?: readonly string[];
  /** Leaves out whom this is not for (somebody who takes no message). */
  offers?(person: PickablePerson): boolean;
  /** Among everybody, the viewer too. */
  withMe?: boolean;
  /** What is said while there is nobody to pick yet. */
  empty?: EmptyId;
}

export interface PeoplePickerProps extends PeopleChoice {
  picked: readonly common.UserSummary[];
  onChange(picked: common.UserSummary[]): void;
  /** Between the search and the people while nothing is typed (other things to start). */
  above?: ReactNode;
  /** A pick is on its way: no other is taken. */
  busy?: boolean;
  /** Classes of the list: a height it scrolls in, inside a form. */
  className?: string;
}

/**
 * Picks people, the one way everywhere: a search, who is picked as chips, and people as rows to tick.
 * In a form it stands as it is; `PeoplePickerDialog` is its sheet and `PeopleField` a field that opens it.
 */
export function PeoplePicker({
  picked,
  onChange,
  from = "friends",
  single,
  limit,
  taken = [],
  offers = () => true,
  withMe,
  empty = "invitePeople",
  above,
  busy,
  className,
}: PeoplePickerProps) {
  const { t } = useTranslation("friends");
  const myId = useMe()?.user?.id;
  const [typed, setTyped] = useState("");
  const [query] = useDebounce(peopleQuery(typed), 250);
  const everybody = from === "everybody";
  const pages = useInfiniteQuery(peoplePages(typeof from === "string" ? FRIENDS : from, query));
  const search = findPeople(profileClient, query);
  const found = useQuery({ ...search, enabled: everybody && search.enabled });

  const listed = pages.data?.pages.flatMap((page) => page.people) ?? [];
  const people = listed.filter(offers);
  const others = everybody ? othersFound(found.data, listed, myId, withMe).filter(offers) : [];

  const tap = (user: common.UserSummary) => {
    const next = pickedAfter(picked, user, { single, limit });
    if (next) onChange(next);
    else toast(t("picker.full", { count: limit }));
  };
  const row = ({ user, nickname, online, friend, follower, taken: already }: PickablePerson) => {
    const isIn = already || taken.includes(user.id);
    const checked = isIn || picked.some(({ id }) => id === user.id);
    const full = !single && !checked && limit !== undefined && picked.length >= limit;
    return (
      <li key={user.id}>
        <UserRow
          user={user}
          outlined
          online={online}
          nickname={nickname}
          note={typeof from !== "string" && <TieTags friend={friend} follower={follower} />}
          checked={checked}
          disabled={isIn}
          sending={busy}
          onClick={() => tap(user)}
          data-testid="pick-person"
          className={cn(checked && !isIn && "bg-brand-soft", full && "opacity-60")}
        >
          {isIn ? (
            <span className="shrink-0 text-xs font-bold text-ink-soft">{t("picker.taken")}</span>
          ) : (
            (!single || checked) && <Tick checked={checked} />
          )}
        </UserRow>
      </li>
    );
  };

  return (
    <div className="flex flex-col gap-3">
      <SearchField
        placeholder={t("search.placeholder")}
        value={typed}
        onChange={setTyped}
        // In a form, Enter would send it.
        onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
      />
      {!single && <PickedChips picked={picked} onRemove={tap} />}
      {!query && above}
      <div className={cn("-mx-2", className)}>
        {notRead(pages) ? (
          <NotRead
            query={pages}
            compact
            loading={
              <div className="flex flex-col gap-2 px-2">
                <Skeleton className="h-14" />
                <Skeleton className="h-14" />
                <Skeleton className="h-14" />
              </div>
            }
          />
        ) : (
          <>
            {everybody && people.length > 0 && <PickerHeading>{t("tabs.friends")}</PickerHeading>}
            <ul>{people.map(row)}</ul>
            <LoadMore query={pages} />
            {everybody && query !== "" && (
              <>
                {others.length > 0 && <PickerHeading>{t("picker.others")}</PickerHeading>}
                <ul>{others.map(row)}</ul>
                {found.isLoadingError && <NotRead query={found} compact />}
              </>
            )}
            {people.length + others.length === 0 &&
              (query
                ? !(everybody && (found.isFetching || notRead(found))) && (
                    <p className="py-8 text-center text-sm font-bold text-ink-faint">
                      {t("search.empty")}
                    </p>
                  )
                : // With people of whom none can be picked, "nobody yet" would be wrong.
                  listed.length === 0 && <Nothing of={empty} />)}
          </>
        )}
      </div>
    </div>
  );
}

const PickerHeading = ({ children }: { children: ReactNode }) => (
  <Heading level={4} className="px-3 pt-2 pb-1">
    {children}
  </Heading>
);

/** The round tick at the end of a row that can be picked. */
export function Tick({ checked }: { checked: boolean }) {
  return (
    <span
      className={cn(
        "grid size-7 shrink-0 place-items-center rounded-full border-2",
        checked ? "border-ink bg-lime text-[#17122b]" : "border-ink-faint",
      )}
    >
      {checked && <Check className="size-4" strokeWidth={3} />}
    </span>
  );
}

/** Who is picked, on one line of one height whoever comes and goes, so that no row moves under a finger. */
function PickedChips({
  picked,
  onRemove,
}: {
  picked: readonly common.UserSummary[];
  onRemove(user: common.UserSummary): void;
}) {
  const { t } = useTranslation("friends");
  const rail = useRef<HTMLUListElement>(null);
  useRailEdges(rail, picked.map(({ id }) => id).join());
  return (
    <div className="flex h-11 items-center">
      {picked.length === 0 ? (
        <p className="px-1 text-sm text-ink-faint">{t("picker.nobody")}</p>
      ) : (
        <ul
          ref={rail}
          aria-label={t("picker.picked")}
          className="rail-fade scrollbar-none -mx-1 flex min-w-0 gap-1.5 overflow-x-auto px-1"
        >
          {picked.map((user) => (
            <li key={user.id} className="shrink-0">
              <PersonChip user={user} onRemove={() => onRemove(user)} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Somebody picked: a tap lets them go. `label` names the tap where it does more (「招待を取り消す」). */
export function PersonChip({
  user,
  onRemove,
  label,
}: {
  user: common.UserSummary;
  onRemove(): void;
  label?: string;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("friends");
  return (
    <button
      type="button"
      onClick={onRemove}
      aria-label={label ?? t("picker.remove", { name: nameOf({ user }) })}
      data-testid="picked-person"
      className="flex h-11 max-w-full items-center gap-1.5 rounded-full bg-brand-soft pr-3 pl-2 text-sm font-bold"
    >
      <Avatar user={user} size="xs" />
      <span className="max-w-28 truncate">
        <UserName user={user} link={false} />
      </span>
      <X className="size-4 shrink-0 text-ink-soft" />
    </button>
  );
}

export interface PeoplePickerDialogProps extends PeopleChoice {
  open: boolean;
  onOpenChange(open: boolean): void;
  title: string;
  description?: string;
  /** Who is picked when the sheet opens. */
  initial?: readonly common.UserSummary[];
  confirmLabel?: string;
  loading?: boolean;
  onConfirm(users: common.UserSummary[]): void;
}

/** The picker in a sheet of its own: its button hands over who is picked; with `single` the tap does. */
export function PeoplePickerDialog({
  open,
  onOpenChange,
  title,
  description,
  initial = [],
  confirmLabel,
  loading,
  onConfirm,
  ...choice
}: PeoplePickerDialogProps) {
  const { t } = useTranslation("friends");
  const [picked, setPicked] = useState<readonly common.UserSummary[]>(initial);
  // Each opening starts from what the caller says is picked.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setPicked(initial);
  }
  const { single } = choice;
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      className="h-[85dvh] sm:h-[min(40rem,calc(100dvh-4rem))]"
      footer={
        single ? undefined : (
          <Button
            block
            loading={loading}
            // Nobody to hand over, and nobody was let go.
            disabled={picked.length === 0 && initial.length === 0}
            onClick={() => onConfirm([...picked])}
          >
            {confirmLabel ?? t("picker.confirm")}
            {picked.length > 0 && (
              <span className="rounded-full bg-brand-strong px-2 text-sm">{picked.length}</span>
            )}
          </Button>
        )
      }
    >
      {open && (
        <PeoplePicker
          {...choice}
          picked={picked}
          busy={loading}
          onChange={(next) => (single ? onConfirm(next) : setPicked(next))}
        />
      )}
    </Dialog>
  );
}

/** The people picked in a form, as chips, and the button that opens the picker to change them. */
export function PeopleField({
  picked,
  onChange,
  label,
  addLabel,
  title,
  ...choice
}: PeopleChoice & {
  picked: readonly common.UserSummary[];
  onChange(picked: common.UserSummary[]): void;
  label?: string;
  addLabel?: string;
  /** The picker's title. */
  title: string;
}) {
  const { t } = useTranslation("friends");
  const [picking, setPicking] = useState(false);
  return (
    <fieldset className="flex min-w-0 flex-col gap-1.5">
      {label && <legend className="px-1 pb-1.5 text-sm font-bold text-ink-soft">{label}</legend>}
      <div className="flex flex-wrap items-center gap-2">
        {picked.map((user) => (
          <PersonChip
            key={user.id}
            user={user}
            onRemove={() => onChange(picked.filter(({ id }) => id !== user.id))}
          />
        ))}
        <button
          type="button"
          onClick={() => setPicking(true)}
          className="inline-flex h-11 items-center gap-1.5 rounded-full border-2 border-dashed border-ink-faint px-4 text-sm font-bold text-ink-soft hover:border-ink hover:text-ink"
        >
          <Plus className="size-4" />
          {addLabel ?? t("picker.choose")}
        </button>
      </div>
      <PeoplePickerDialog
        {...choice}
        open={picking}
        onOpenChange={setPicking}
        title={title}
        initial={picked}
        onConfirm={(users) => {
          onChange(users);
          setPicking(false);
        }}
      />
    </fieldset>
  );
}
