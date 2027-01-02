import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import type { common } from "@tokuly/api";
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
import { Check, Plus, X } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { useDebounce } from "use-debounce";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { UserFace, UserName, UserRow, useNameOf } from "#/components/identity";
import { LoadMore } from "#/components/load-more";
import { NotRead, notRead } from "#/components/page";
import { ScrollView } from "#/components/scroll-view";
import { SearchField } from "#/components/search-field";
import { Sheet } from "#/components/sheet";
import { toast } from "#/components/toast";
import { Nothing } from "#/features/create/nothing";
import { friendClient } from "#/features/friends/data";
import { useMe } from "#/features/session/store";
import { profileClient } from "#/lib/api";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";

const FRIENDS = friendsToPick(friendClient);

/** Who may be picked, and how many, as the web's `PeopleChoice`. */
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
  /** Names the parts: `<testID>-<handle>` a person, `<testID>-search`, `<testID>-picked-<handle>` a chip. */
  testID: string;
  picked: readonly common.UserSummary[];
  onChange(picked: common.UserSummary[]): void;
  /** Before the people while nothing is typed (other things to start). */
  above?: ReactNode;
  /** A pick is on its way: no other is taken. */
  busy?: boolean;
}

/**
 * The parts of the people picker, for a page that scrolls as a whole and keeps the `head` (the search,
 * and who is picked as chips) in sight over the `rows`. Everywhere else: `PeoplePicker`.
 */
export function usePeoplePicker({
  testID,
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
}: PeoplePickerProps): { head: ReactNode; rows: ReactNode } {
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
    const ties = typeof from === "string" ? [] : [friend && "friend", follower && "follower"];
    return (
      <View key={user.id} style={full ? { opacity: 0.6 } : undefined}>
        <UserRow
          testID={`${testID}-${user.handle}`}
          user={user}
          outlined
          size="sm"
          online={online}
          nickname={nickname}
          note={
            ties.flatMap((tie) => (tie ? t(`circles:tie.${tie}`) : [])).join(" · ") || undefined
          }
          choice={single ? "radio" : "checkbox"}
          selected={checked}
          disabled={isIn || busy}
          onPress={() => tap(user)}
        >
          {isIn ? (
            <Text className="text-xs font-bold text-ink-soft">{t("picker.taken")}</Text>
          ) : (
            (!single || checked) && <Tick checked={checked} />
          )}
        </UserRow>
      </View>
    );
  };

  return {
    head: (
      <View className="gap-2">
        <SearchField
          testID={`${testID}-search`}
          value={typed}
          onChange={setTyped}
          placeholder={t("search.placeholder")}
        />
        {!single && <PickedChips testID={testID} picked={picked} onRemove={tap} />}
      </View>
    ),
    rows: (
      <>
        {!query && above}
        {notRead(pages) ? (
          <NotRead query={pages} compact namespace="friends" />
        ) : (
          <>
            {everybody && people.length > 0 && <PickerHeading>{t("tabs.friends")}</PickerHeading>}
            {people.map(row)}
            <LoadMore query={pages} button />
            {everybody && query !== "" && (
              <>
                {others.length > 0 && <PickerHeading>{t("picker.others")}</PickerHeading>}
                {others.map(row)}
                {found.isLoadingError && <NotRead query={found} compact namespace="friends" />}
              </>
            )}
            {people.length + others.length === 0 &&
              (query
                ? !(everybody && (found.isFetching || found.isLoadingError)) && (
                    <Text className="py-8 text-center text-sm font-bold text-ink-faint">
                      {t("search.empty")}
                    </Text>
                  )
                : // With people of whom none can be picked, "nobody yet" would be wrong.
                  listed.length === 0 && <Nothing of={empty} />)}
          </>
        )}
      </>
    ),
  };
}

/**
 * Picks people, the one way everywhere, as on the web: a search, who is picked as chips, and people as
 * rows to tick. `PeoplePickerSheet` is its sheet and `PeopleField` a field that opens it.
 */
export function PeoplePicker({
  className = "",
  ...props
}: PeoplePickerProps & {
  /** Classes of the list, which scrolls: the height it has. */
  className?: string;
}) {
  const { head, rows } = usePeoplePicker(props);
  return (
    <>
      {head}
      <ScrollView nestedScrollEnabled className={className}>
        {rows}
      </ScrollView>
    </>
  );
}

function PickerHeading({ children }: { children: string }) {
  return (
    <View className="px-3 pt-2 pb-1">
      <Heading level={4}>{children}</Heading>
    </View>
  );
}

/** The round tick at the end of a row that can be picked. */
export function Tick({ checked }: { checked: boolean }) {
  return (
    <View
      className={`size-7 items-center justify-center rounded-full border-2 ${
        checked ? "border-ink bg-lime" : "border-ink-faint"
      }`}
    >
      {checked && <Check size={16} strokeWidth={3} color={INK_ON_BRIGHT} />}
    </View>
  );
}

/** Who is picked, on one line of one height whoever comes and goes, so that no row moves under a finger. */
function PickedChips({
  testID,
  picked,
  onRemove,
}: {
  testID: string;
  picked: readonly common.UserSummary[];
  onRemove(user: common.UserSummary): void;
}) {
  const { t } = useTranslation("friends");
  return (
    <View className="h-11 justify-center">
      {picked.length === 0 ? (
        <Text numberOfLines={1} className="px-1 text-sm text-ink-faint">
          {t("picker.nobody")}
        </Text>
      ) : (
        <ScrollView
          horizontal
          accessibilityLabel={t("picker.picked")}
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="gap-1.5"
        >
          {picked.map((user) => (
            <PersonChip
              key={user.id}
              testID={`${testID}-picked-${user.handle}`}
              user={user}
              onRemove={() => onRemove(user)}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

/** Somebody picked: a tap lets them go. `label` names the tap where it does more (「招待を取り消す」). */
export function PersonChip({
  user,
  onRemove,
  label,
  testID,
}: {
  user: common.UserSummary;
  onRemove(): void;
  label?: string;
  testID?: string;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("friends");
  const { colors } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label ?? t("picker.remove", { name: nameOf({ user }) })}
      onPress={onRemove}
      className="h-11 max-w-full flex-row items-center gap-1.5 rounded-full bg-brand-soft pr-3 pl-2 active:opacity-70"
    >
      <UserFace user={user} size="xs" link={false} />
      <View className="max-w-28 shrink">
        <UserName user={user} link={false} size="sm" />
      </View>
      <X size={16} color={colors["ink-soft"]} />
    </Pressable>
  );
}

export interface PeoplePickerSheetProps extends PeopleChoice {
  visible: boolean;
  onClose(): void;
  /** As `PeoplePicker`'s; the button is `<testID>-confirm`. */
  testID: string;
  title: string;
  description?: string;
  /** Who is picked when the sheet opens. */
  initial?: readonly common.UserSummary[];
  confirmLabel?: string;
  loading?: boolean;
  onConfirm(users: common.UserSummary[]): void;
}

/** The picker in a sheet of its own: its button hands over who is picked; with `single` the tap does. */
export function PeoplePickerSheet({ visible, onClose, testID, ...props }: PeoplePickerSheetProps) {
  return (
    <Sheet visible={visible} onClose={onClose} testID={testID}>
      <SheetPicker testID={testID} {...props} />
    </Sheet>
  );
}

/** Mounted with the sheet: each opening starts from what the caller says is picked. */
function SheetPicker({
  title,
  description,
  initial = [],
  confirmLabel,
  loading,
  onConfirm,
  ...choice
}: Omit<PeoplePickerSheetProps, "visible" | "onClose">) {
  const { t } = useTranslation("friends");
  const { colors } = useTheme();
  const [picked, setPicked] = useState<readonly common.UserSummary[]>(initial);
  const { single, testID } = choice;
  return (
    <View className="max-h-[640px] flex-shrink gap-3 px-3 pt-1">
      <Heading level={1}>{title}</Heading>
      {description && <Text className="-mt-2 text-sm text-ink-soft">{description}</Text>}
      <PeoplePicker
        {...choice}
        // One height, whatever is found: the search stays under the thumb that types.
        className="h-80"
        picked={picked}
        busy={loading}
        onChange={(next) => (single ? onConfirm(next) : setPicked(next))}
      />
      {!single && (
        <Button
          testID={`${testID}-confirm`}
          size="lg"
          block
          loading={loading}
          // Nobody to hand over, and nobody was let go.
          disabled={picked.length === 0 && initial.length === 0}
          accessibilityLabel={confirmLabel ?? t("picker.confirm")}
          trailing={
            picked.length > 0 && (
              <Text className="text-base font-black" style={{ color: colors["on-brand"] }}>
                {picked.length}
              </Text>
            )
          }
          onPress={() => onConfirm([...picked])}
        >
          {confirmLabel ?? t("picker.confirm")}
        </Button>
      )}
    </View>
  );
}

/** The people picked in a form, as chips, and the button that opens the picker to change them. */
export function PeopleField({
  picked,
  onChange,
  label,
  addLabel,
  title,
  testID,
  startOpen = false,
  ...choice
}: PeopleChoice & {
  /** As `PeoplePickerSheet`'s; the button that opens it is `<testID>-open`, a chip `<testID>-chip-<handle>`. */
  testID: string;
  picked: readonly common.UserSummary[];
  onChange(picked: common.UserSummary[]): void;
  label?: string;
  addLabel?: string;
  /** The picker's title. */
  title: string;
  /** The picker is open as the field comes: the choice just made asks for people. */
  startOpen?: boolean;
}) {
  const { t } = useTranslation("friends");
  const { colors } = useTheme();
  const [picking, setPicking] = useState(startOpen);
  return (
    <View className="gap-1.5">
      {label && (
        <Text testID={`${testID}-label`} className="px-1 text-sm font-bold text-ink-soft">
          {label}
        </Text>
      )}
      <View className="flex-row flex-wrap items-center gap-2">
        {picked.map((user) => (
          <PersonChip
            key={user.id}
            testID={`${testID}-chip-${user.handle}`}
            user={user}
            onRemove={() => onChange(picked.filter(({ id }) => id !== user.id))}
          />
        ))}
        <Pressable
          testID={`${testID}-open`}
          accessibilityRole="button"
          onPress={() => setPicking(true)}
          className="h-11 flex-row items-center gap-1.5 rounded-full border-2 border-dashed border-ink-faint px-4 active:bg-surface-2"
        >
          <Plus size={16} color={colors["ink-soft"]} />
          <Text className="text-sm font-bold text-ink-soft">{addLabel ?? t("picker.choose")}</Text>
        </Pressable>
      </View>
      <PeoplePickerSheet
        {...choice}
        testID={testID}
        visible={picking}
        onClose={() => setPicking(false)}
        title={title}
        initial={picked}
        onConfirm={(users) => {
          onChange(users);
          setPicking(false);
        }}
      />
    </View>
  );
}
