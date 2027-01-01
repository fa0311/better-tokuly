import { formatNumber } from "@tokuly/core/format";
import { Image } from "expo-image";
import { ChevronRight, Lock, MoreHorizontal } from "lucide-react-native";
import {
  type ComponentType,
  createContext,
  Fragment,
  type ReactElement,
  type ReactNode,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { Heading } from "#/components/block";
import { HeldBack, HeldScope } from "#/components/held";
import { FlashList, useKeptLength } from "#/components/list";
import { SafeAreaView } from "#/components/safe-area";
import { ScrollView } from "#/components/scroll-view";
import { Tabs } from "#/components/tabs";
import { mediaUrl } from "#/lib/config";
import { sticker, useTheme } from "#/lib/theme";

/**
 * The top of the one profile layout (`docs/develop/ui.md`, "Profiles"), the
 * web's `ProfileLayout` in the app: a person (`/u/<handle>`), a channel
 * (`/c/<handle>`) and a community (`/g/<handle>`) each keep their own screen
 * and fill the same frame:
 *
 *   banner (picture or colour)
 *   face · name with its marks · handle · `facts`
 *   bio · `counts` (`ProfileCounts`)
 *   one `primary` action with the round buttons and the `more` one, a quieter `secondary` under it
 *   `about`, `links` (`ProfileLinks`), `ownerOnly` (`ProfileOwnerOnly`), `cards`
 *   `tabs` (`ProfileTabs`)
 *
 * A screen that scrolls a list (a channel's videos) puts it in the list's
 * header; `ProfileLayout` is it on a scrolling page with the tab's page below
 * (the tab's rows through `ProfileRows`, so they are virtualised).
 */
export function ProfileHeader({
  banner,
  face,
  name,
  handle,
  facts,
  bio,
  counts,
  primary,
  secondary,
  more,
  about,
  links,
  ownerOnly,
  cards,
  tabs,
}: ProfileHeaderProps) {
  const { colors } = useTheme();
  const picture = mediaUrl(banner.url);
  return (
    <View>
      <View
        className="h-28 w-full"
        style={{ backgroundColor: banner.color || colors.brand }}
        testID="profile-banner"
      >
        {banner.over ||
          (picture ? (
            <Image
              source={picture}
              onError={banner.onError}
              style={{ width: "100%", height: "100%" }}
              contentFit="cover"
            />
          ) : null)}
      </View>
      <View className="gap-4 px-4">
        <View testID="profile-header">
          <View className="-mt-12 self-start">{face}</View>
          <View className="mt-3 flex-row">{name}</View>
          <View className="flex-row flex-wrap items-center gap-x-2">{handle}</View>
          {facts ? (
            <View className="mt-2 flex-row flex-wrap items-center gap-2">{facts}</View>
          ) : null}
          {bio ? <View className="mt-3">{bio}</View> : null}
          {counts}
          {primary || secondary || more ? (
            // The quieter action has a row of its own under the main one, which is never cut; the round
            // buttons stay at its end.
            <View testID="profile-actions" className="mt-4 gap-2">
              <View className="flex-row items-center gap-2">
                {primary ? <View className="flex-1">{primary}</View> : null}
                {more}
              </View>
              {secondary}
            </View>
          ) : null}
        </View>
        <HeldBack className="gap-4">
          {about}
          {links}
          {ownerOnly}
          {cards}
          {tabs}
        </HeldBack>
      </View>
    </View>
  );
}

export interface ProfileHeaderProps {
  /** A picture, else a colour of the face's. */
  banner: {
    url?: string;
    color?: string;
    /** The picture did not load. */
    onError?(): void;
    /** Instead of the picture: its owner is told that it is being checked. */
    over?: ReactNode;
  };
  /** The picture, large (`size="xl"`), not a link to this page. */
  face: ReactNode;
  /** `UserName` with its marks (or the community's name), not a link to this page. */
  name: ReactNode;
  /** `@handle` as `ProfileHandle`. */
  handle: ReactNode;
  facts?: ReactNode;
  bio?: ReactNode;
  counts?: ReactNode;
  /** The one main action, full width: a `RelationButton`, メッセージ, プロフィールを編集. */
  primary?: ReactNode;
  /** The quieter action under it, as wide as the page (フォロー). */
  secondary?: ReactNode;
  /** Everything else one can do: `ProfileMoreButton`. */
  more?: ReactNode;
  about?: ReactNode;
  links?: ReactNode;
  ownerOnly?: ReactNode;
  cards?: ReactNode;
  tabs?: ReactNode;
}

/** How close to the end of a profile's page its open tab reads on. */
const END_PX = 600;

/** What the open tab hands the page: its rows, and what to do near the end. */
interface ProfilePage {
  end: { current: (() => void) | null };
  setRows(rows: ProfileRowList | null): void;
  /** Another tab is chosen: the page stays as long as it is scrolled to. */
  keep(): void;
}
interface ProfileRowList {
  data: readonly unknown[];
  render: { current: (row: never) => ReactElement | null };
  keyOf: { current: (row: never) => string };
  typeOf: { current: ((row: never) => string) | undefined };
}
const ProfilePageContext = createContext<ProfilePage | null>(null);

/**
 * For a tab of `ProfileLayout`, whose page scrolls as a whole: `onEnd` runs as
 * the page nears its end (`loadMore(query)`), as a list's `onEndReached` would.
 */
export function useProfileEnd(onEnd: () => void) {
  const end = useContext(ProfilePageContext)?.end;
  const latest = useRef(onEnd);
  latest.current = onEnd;
  useEffect(() => {
    if (!end) return;
    const call = () => latest.current();
    end.current = call;
    return () => {
      if (end.current === call) end.current = null;
    };
  }, [end]);
}

/**
 * The rows of a profile's tab (its notes, its log, its shorts): drawn by the page's own list,
 * between the header and whatever else the tab renders (`LoadMore`, a link), so only the rows on
 * screen exist however far the person has read. `data` must keep its identity while the rows are
 * the same (`useMemo` over the query's data): a new array is a new list. Outside a profile's
 * page (a test of the tab alone) the rows are drawn in place.
 */
export function ProfileRows<T>({
  data,
  renderItem,
  keyExtractor,
  getItemType,
}: {
  data: readonly T[];
  renderItem(row: T): ReactElement | null;
  keyExtractor(row: T): string;
  /** Rows of different shapes (a day's label, an entry) are recycled apart. */
  getItemType?(row: T): string;
}) {
  const page = useContext(ProfilePageContext);
  const render = useRef(renderItem);
  const keyOf = useRef(keyExtractor);
  const typeOf = useRef(getItemType);
  render.current = renderItem;
  keyOf.current = keyExtractor;
  typeOf.current = getItemType;
  const setRows = page?.setRows;
  useLayoutEffect(() => {
    if (!setRows) return;
    setRows({ data, render, keyOf, typeOf } as ProfileRowList);
    return () => setRows(null);
  }, [setRows, data]);
  if (page) return null;
  return data.map((row) => <Fragment key={keyExtractor(row)}>{renderItem(row)}</Fragment>);
}

/**
 * `ProfileHeader` on a page that scrolls, the open tab's page (`children`) under it. The page is
 * one list: the header on top, then the tab's rows if it has some (`ProfileRows`), then the rest
 * of the tab. Changing tab keeps the place on the page. Who it is shows at once;
 * the sections and the tab show once the size of each section is known (`useHeld`), so no late line
 * pushes what is under it.
 */
export function ProfileLayout({
  children,
  testID,
  ...header
}: ProfileHeaderProps & { children?: ReactNode; testID?: string }) {
  const end = useRef<(() => void) | null>(null);
  const [rows, setRows] = useState<ProfileRowList | null>(null);
  const length = useKeptLength();
  const keep = useRef(length.keep);
  keep.current = length.keep;
  const page = useMemo<ProfilePage>(() => ({ end, setRows, keep: () => keep.current() }), []);
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      <HeldScope>
        <FlashList
          testID={testID}
          data={(rows?.data ?? NO_ROWS) as unknown[]}
          renderItem={({ item }) => (
            <HeldBack>{rows?.render.current(item as never) ?? null}</HeldBack>
          )}
          keyExtractor={(item) => rows?.keyOf.current(item as never) ?? ""}
          getItemType={(item) => rows?.typeOf.current?.(item as never) ?? "row"}
          onLayout={length.props.onLayout}
          contentContainerStyle={{ ...length.props.contentContainerStyle, paddingBottom: 48 }}
          scrollEventThrottle={200}
          onScroll={(event) => {
            length.props.onScroll(event);
            const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
            if (contentOffset.y + layoutMeasurement.height >= contentSize.height - END_PX)
              end.current?.();
          }}
          ListHeaderComponent={
            <ProfilePageContext.Provider value={page}>
              <View className="pb-4">
                <ProfileHeader {...header} />
              </View>
            </ProfilePageContext.Provider>
          }
          ListFooterComponent={
            children ? (
              <ProfilePageContext.Provider value={page}>
                <HeldBack className="gap-4 px-4">{children}</HeldBack>
              </ProfilePageContext.Provider>
            ) : null
          }
        />
      </HeldScope>
    </SafeAreaView>
  );
}

const NO_ROWS: readonly unknown[] = [];

/** The handle line: `@handle`, and what follows it (pronouns). */
export function ProfileHandle({ text }: { text: string }) {
  return <Text className="font-bold text-ink-soft">{text}</Text>;
}

/** The bio, as written. */
export function ProfileBio({ children }: { children: ReactNode }) {
  return <Text className="text-base leading-6 text-ink">{children}</Text>;
}

/** The numbers under the bio, each opening its list when it has one. */
export function ProfileCounts({ children }: { children: ReactNode }) {
  return (
    <View testID="profile-counts" className="mt-3 flex-row flex-wrap gap-x-4">
      {children}
    </View>
  );
}

/** One number of `ProfileCounts` (or of `ProfileOwnerOnly`): "12 フォロワー". */
export function ProfileCount({
  value,
  label,
  onPress,
  testID,
}: {
  value: number | string;
  label: string;
  /** Opens its list. */
  onPress?(): void;
  testID?: string;
}) {
  const { i18n } = useTranslation();
  const content = (
    <Text className="text-sm">
      <Text className="font-black text-ink">
        {typeof value === "number" ? formatNumber(i18n.language, value) : value}
      </Text>{" "}
      <Text className="font-bold text-ink-soft">{label}</Text>
    </Text>
  );
  if (!onPress)
    return (
      <View testID={testID} className="min-h-11 justify-center">
        {content}
      </View>
    );
  return (
    <Pressable
      testID={testID}
      accessibilityRole="link"
      onPress={onPress}
      className="min-h-11 justify-center active:opacity-60"
    >
      {content}
    </Pressable>
  );
}

/** The more button of a profile: one round button, everything but the main actions in a sheet. */
export function ProfileMoreButton({
  actions,
  title,
}: {
  actions: SheetAction[];
  /** Whose page it is, over the choices. */
  title?: string;
}) {
  const { t } = useTranslation("common");
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  if (actions.length === 0) return null;
  return (
    <>
      <Pressable
        testID="profile-more"
        accessibilityRole="button"
        accessibilityLabel={t("profile.more")}
        onPress={() => setOpen(true)}
        className="size-11 items-center justify-center rounded-full bg-surface"
        style={sticker(colors, "sm")}
      >
        <MoreHorizontal size={20} color={colors.ink} />
      </Pressable>
      <ActionSheet visible={open} title={title} actions={actions} onClose={() => setOpen(false)} />
    </>
  );
}

/**
 * What only the owner sees of their own page (profile views, invites, bumps),
 * in one block that says so. Never rendered for a visitor.
 */
export function ProfileOwnerOnly({ children }: { children: ReactNode }) {
  const { t } = useTranslation("common");
  const { colors } = useTheme();
  return (
    <View
      testID="profile-owner-only"
      className="rounded-card border-2 border-dashed border-line p-4"
    >
      <View className="flex-row items-center gap-1.5">
        <Lock size={14} color={colors["ink-soft"]} />
        <Heading level={4}>{t("profile.ownerOnly")}</Heading>
      </View>
      <View className="mt-1 flex-row flex-wrap gap-x-4">{children}</View>
    </View>
  );
}

/** The per-person pages of other areas (質問箱, あしあと …), in one row that scrolls sideways. */
export function ProfileLinks({ children }: { children: ReactNode }) {
  const { t } = useTranslation("common");
  return (
    <ScrollView
      testID="profile-links"
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityLabel={t("profile.links")}
      className="-mx-4"
      contentContainerClassName="gap-2 px-4 pb-1"
    >
      {children}
    </ScrollView>
  );
}

/** One page of `ProfileLinks`: an emoji, its name, and a chevron. */
export function ProfileLink({
  emoji,
  label,
  onPress,
  testID,
}: {
  emoji: string;
  label: string;
  onPress(): void;
  testID?: string;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="link"
      onPress={onPress}
      className="h-11 flex-row items-center gap-1.5 rounded-full bg-surface ps-3.5 pe-2.5"
      style={sticker(colors, "sm")}
    >
      <Text>{emoji}</Text>
      <Text className="text-sm font-bold text-ink">{label}</Text>
      <ChevronRight size={16} color={colors["ink-faint"]} />
    </Pressable>
  );
}

/**
 * A tab of a profile, for the one tab mechanism of every profile: a person's
 * tabs come from the features (`#/seams/profile`, slot `tab`). `P` is what
 * the tab's page is handed.
 */
export interface ProfileTab<P> {
  id: string;
  /** Position on the rail, ascending. Leave gaps (10, 20, …). */
  order: number;
  /** The key of the tab's name, with its namespace: `"notes:profile.tabs.notes"`. */
  label: string;
  /** Only the owner of the page sees the tab. */
  ownerOnly?: boolean;
  Component: ComponentType<P>;
}

/** The rail of a profile's tabs (the shared `Tabs`), naming each by its key. */
export function ProfileTabs({
  tabs,
  value,
  onChange,
}: {
  tabs: Pick<ProfileTab<never>, "id" | "label">[];
  value: string;
  onChange(id: string): void;
}) {
  const namespaces = [...new Set(tabs.map((tab) => tab.label.split(":")[0] ?? "common"))];
  const { t } = useTranslation(namespaces);
  const page = useContext(ProfilePageContext);
  return (
    <Tabs
      testID="profile-tabs"
      value={value}
      onChange={(id) => {
        page?.keep();
        onChange(id);
      }}
      items={tabs.map((tab) => ({ value: tab.id, label: t(tab.label) }))}
    />
  );
}
