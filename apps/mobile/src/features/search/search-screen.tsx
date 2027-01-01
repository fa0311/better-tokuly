import { type search, toMillis } from "@tokuly/api";
import { isRemoteAddress, normalizeAddress } from "@tokuly/core/federation";
import { ageOrDay, compactNumber } from "@tokuly/core/format";
import { shownAccount } from "@tokuly/core/hosts";
import { wherePath } from "@tokuly/core/map";
import { labelMeta, placeEmoji } from "@tokuly/core/places";
import {
  type AppSuggestion,
  idleSuggestions,
  isKind,
  KINDS,
  type Kind,
  kindSlug,
  MAX_QUERY_LENGTH,
  resultSections,
  type SearchSuggestion,
  type Sort,
} from "@tokuly/core/search";
import { TINT_CLASS } from "@tokuly/core/tokens/tints";
import { type Href, router, usePreventRemove } from "expo-router";
import { Clock, Flame, Globe, Search, TrendingUp } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Chip } from "#/components/card";
import { confirm } from "#/components/confirm";
import { FillsDown, useHeld } from "#/components/held";
import { KeyboardAvoidingView } from "#/components/keyboard";
import { FlashList } from "#/components/list";
import { LoadMore, loadMore } from "#/components/load-more";
import { NotRead, notRead, Spinner } from "#/components/page";
import { Row } from "#/components/row";
import { ScrollView } from "#/components/scroll-view";
import { SearchField } from "#/components/search-field";
import { SeeAll } from "#/components/see-all";
import { Tabs } from "#/components/tabs";
import { NAV_ICONS } from "#/features/navigation/nav-icon";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import {
  type Asked,
  type Near,
  useHistoryActions,
  useRecentSearches,
  useResults,
  useTrending,
  useTypeahead,
} from "./data";
import { Explore } from "./explore";
import { Filters, type Narrowed } from "./filters";
import { HitRow } from "./hit-row";
import { type InAppEntry, useInApp } from "./in-app";
import { KindPills } from "./kind-pills";
import { Tile } from "./kind-tile";
import { LINE_HEIGHT, Line } from "./line";
import { NoResults } from "./no-results";
import { openHit } from "./open";

/** What a search started with: a link's query and tab (not remembered), or nothing. */
export interface SearchStart {
  query?: string;
  kind?: Kind;
  sort?: Sort;
  /** Only what this account posted. */
  owner?: string;
  /** Where the map looks, when it was opened from there. */
  near?: Near;
}

/** One page of results: what was asked for, and the open tab. */
type Shown = Asked & { kind?: Kind };

/** Where a search looks: in one kind, in one person's posts. */
type Scope = Pick<Shown, "kind" | "owner">;

/** Searches everywhere, whatever is open. */
const EVERYWHERE: Scope = {};

/** Runs a search; where the open one looks, unless it says where. */
type OnSearch = (query: string, scope?: Scope) => void;

/**
 * Search: recent searches, trends and what there is to explore before typing; while typing, areas, settings and what the
 * server finds, each in its own section, the same as on the web; and the results by kind once a query is asked for. What the server returns
 * is all there is: blocked people and content the viewer may not see never
 * reach the phone.
 */
export function SearchScreen({ start }: { start: SearchStart }) {
  const { t } = useTranslation("search");
  const [text, setText] = useState(start.query ?? "");
  const [asked, setAsked] = useState<Shown>({
    query: start.query ?? "",
    kind: start.kind,
    sort: start.sort,
    owner: start.owner,
    remember: false,
    at: 0,
  });
  // What was searched before this, the start of the page first: back leads there, as it does on the web.
  const [before, setBefore] = useState<Shown[]>([]);
  const show = (view: Shown) => {
    setText(view.query);
    setAsked(view);
  };
  // The open tab and whose posts are searched stay for what is typed; the order starts from the best match again.
  const submit = (query: string, { kind, owner }: Scope = asked) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    if (trimmed !== asked.query) setBefore([...before, asked]);
    show({ query: trimmed, kind, owner, remember: true, at: Date.now() });
  };
  // The same search seen another way is not a search of its own to remember.
  const narrow = (next: Narrowed & { kind?: Kind }) =>
    show({ kind: asked.kind, ...next, remember: false, at: asked.at });
  const typing = text.trim() !== asked.query;
  const atStart = text.trim() === "";
  const last = before.at(-1);
  usePreventRemove(last !== undefined && !atStart, () => {
    if (typing && asked.query) return setText(asked.query);
    setBefore(before.slice(0, -1));
    if (last) show(last);
  });
  return (
    <KeyboardAvoidingView className="flex-1 bg-bg" testID="search-screen">
      <View className="mx-4 mt-3 mb-2">
        <SearchField
          testID="search-input"
          value={text}
          onChange={setText}
          placeholder={t("box.placeholder")}
          label={t("box.label")}
          onSubmit={() => submit(text)}
          maxLength={MAX_QUERY_LENGTH}
          autoFocus={!start.query}
        />
      </View>
      {atStart ? (
        <Idle onSearch={submit} />
      ) : typing ? (
        <Typeahead text={text} kind={asked.kind} near={start.near} onSearch={submit} />
      ) : (
        <Results
          asked={asked}
          kind={asked.kind}
          onKind={(kind) => setAsked({ ...asked, kind })}
          onNarrow={narrow}
          onSearch={submit}
          onExplore={() => setText("")}
        />
      )}
    </KeyboardAvoidingView>
  );
}

/** The heading of a part of the list, whose rows run to the screen's edges. */
function ListHeading({
  title,
  icon,
  level = 4,
  children,
}: {
  title: string;
  icon?: ReactNode;
  level?: 2 | 4;
  children?: ReactNode;
}) {
  return (
    <View className="px-4 pt-4 pb-1">
      <Heading level={level} icon={icon} action={children}>
        {title}
      </Heading>
    </View>
  );
}

/** An area or a setting: its icon in its colour, its name and what it belongs to. */
function InAppLine({ entry, line }: { entry: InAppEntry; line?: boolean }) {
  const { t } = useTranslation();
  const Icon = NAV_ICONS[entry.icon];
  const under = entry.within ?? entry.hint;
  const Shown = line ? Line : Row;
  return (
    <Shown
      testID={`search-app-${entry.id}`}
      leading={
        <View
          className={`size-[32px] items-center justify-center rounded-xl ${TINT_CLASS[entry.tint]}`}
        >
          <Icon size={18} color={INK_ON_BRIGHT} />
        </View>
      }
      title={t(entry.label)}
      note={under && t(under)}
      onPress={entry.open}
    />
  );
}

/** One of the suggestions in a list. */
function SuggestionLine({
  item,
  trailing,
  onSearch,
  onForget,
}: {
  item: SearchSuggestion | AppSuggestion<InAppEntry>;
  trailing?: ReactNode;
  onSearch: OnSearch;
  onForget(id: string): void;
}) {
  const { t } = useTranslation("search");
  const { colors } = useTheme();
  if (item.type === "hit")
    return (
      <HitRow
        line
        hit={item.hit}
        onPress={() => openHit(item.hit, (q) => onSearch(q, EVERYWHERE))}
      />
    );
  if (item.type === "app") return <InAppLine line entry={item.entry} />;
  if (item.type === "place") {
    const { place, address } = item.found;
    return (
      <Line
        testID={`search-place-${place.id}`}
        leading={
          <View
            className={`size-[32px] items-center justify-center rounded-xl ${labelMeta(place.label).tint}`}
          >
            <Text className="text-lg">{placeEmoji(place)}</Text>
          </View>
        }
        title={place.name}
        note={address || t("kinds.places")}
        onPress={() => router.push(wherePath({ placeId: place.id }) as Href)}
      />
    );
  }
  if (item.type === "search")
    return (
      <Line
        testID="search-submit"
        leading={
          <Tile className="bg-brand">
            <Search size={18} color={colors["on-brand"]} />
          </Tile>
        }
        title={t("suggest.searchFor", { query: item.query })}
        onPress={() => onSearch(item.query)}
      />
    );
  const recentId = item.recentId;
  return (
    <Line
      testID={`search-${item.id}`}
      leading={
        item.rank ? (
          <Tile className={item.rank <= 3 ? "bg-pink" : "bg-surface-2"}>
            <Text
              className={`text-sm font-black ${item.rank <= 3 ? "text-[#17122b]" : "text-ink-soft"}`}
            >
              {item.rank}
            </Text>
          </Tile>
        ) : (
          <Tile>
            {item.source === "recent" ? (
              <Clock size={18} color={colors["ink-soft"]} />
            ) : (
              <TrendingUp size={18} color={colors["ink-soft"]} />
            )}
          </Tile>
        )
      }
      title={item.query}
      trailing={trailing}
      onPress={() => onSearch(item.query)}
      forgets={item.query}
      onForget={recentId ? () => onForget(recentId) : undefined}
    />
  );
}

/** A list as long as its answer turns out to be: what is under it waits for `query`. */
function Awaited({ query, children }: { query: { isLoading: boolean }; children: ReactNode }) {
  useHeld(query);
  return children;
}

/** Recent searches shown before all of them are asked for. */
const RECENT_PREVIEW = 6;

/** When a recent search was made, and the kind it was made in. */
function RecentNote({ search }: { search: search.RecentSearch }) {
  const { t, i18n } = useTranslation("search");
  return (
    <View className="shrink-0 flex-row items-center gap-2">
      {isKind(search.kind) && <Chip>{t(`kinds.${kindSlug(search.kind)}`)}</Chip>}
      <Text className="text-xs text-ink-faint">{ageOrDay(i18n, toMillis(search.searchedAt))}</Text>
    </View>
  );
}

/** Before typing: the person's own recent searches (with what they can do with them), trends, then `Explore`. */
function Idle({ onSearch }: { onSearch: OnSearch }) {
  const { t } = useTranslation("search");
  const { colors } = useTheme();
  const recent = useRecentSearches();
  const trending = useTrending();
  const history = useHistoryActions();
  const [all, setAll] = useState(false);
  const searches = recent.data?.searches ?? [];
  const paused = recent.data?.historyPaused ?? false;
  const recents = idleSuggestions(all ? searches : searches.slice(0, RECENT_PREVIEW), [], {
    recent: searches.length,
    trending: 0,
  }).recent.items;
  const trends = idleSuggestions([], trending.data?.queries ?? [], {
    recent: 0,
    trending: TRENDS,
  }).trending.items;
  const confirmClear = () => {
    // The account is the one that tapped, even if another is signed in by the time it is confirmed.
    const clear = history.clear();
    void confirm({
      title: t("recent.clearTitle"),
      description: t("recent.clearBody"),
      confirmLabel: t("recent.clearConfirm"),
      danger: true,
      send: clear,
    });
  };
  return (
    <ScrollView contentContainerClassName="pb-12">
      <FillsDown>
        <Awaited query={recent}>
          <ListHeading
            level={2}
            icon={<Clock size={20} color={colors["ink-soft"]} />}
            title={paused ? `${t("recent.title")} · ${t("recent.paused")}` : t("recent.title")}
          >
            <View className="flex-row gap-3">
              {/* Until the history is known, so is not whether it is paused. */}
              {recent.data && (
                <Pressable
                  testID="search-history-pause"
                  accessibilityRole="button"
                  hitSlop={6}
                  onPress={() => history.setPaused(!paused)}
                >
                  <Text className="text-xs font-black text-brand-strong">
                    {paused ? t("recent.resume") : t("recent.pause")}
                  </Text>
                </Pressable>
              )}
              {searches.length > 0 && (
                <Pressable
                  testID="search-history-clear"
                  accessibilityRole="button"
                  hitSlop={6}
                  onPress={confirmClear}
                >
                  <Text className="text-xs font-black text-danger">{t("recent.clear")}</Text>
                </Pressable>
              )}
            </View>
          </ListHeading>
          {notRead(recent) ? (
            <NotRead query={recent} loading={<Spinner />} />
          ) : recents.length ? (
            recents.map((item, index) => {
              const made = searches[index];
              // It is run again where it was made: in its kind, and from everybody.
              const scope = { kind: made && isKind(made.kind) ? made.kind : undefined };
              return (
                <SuggestionLine
                  key={item.id}
                  item={item}
                  trailing={made && <RecentNote search={made} />}
                  onSearch={(query) => onSearch(query, scope)}
                  onForget={history.forget}
                />
              );
            })
          ) : (
            <Text className="px-4 py-3 text-sm text-ink-soft">
              {paused ? t("recent.emptyPaused") : t("recent.empty")}
            </Text>
          )}
          {searches.length > RECENT_PREVIEW && (
            <Pressable
              testID="search-history-all"
              accessibilityRole="button"
              accessibilityState={{ expanded: all }}
              className="min-h-11 justify-center self-start px-4 active:opacity-60"
              onPress={() => setAll(!all)}
            >
              <Text className="text-sm font-bold text-brand-strong">
                {all ? t("recent.showLess") : t("recent.showAll", { count: searches.length })}
              </Text>
            </Pressable>
          )}
        </Awaited>
        <Awaited query={trending}>
          <ListHeading
            level={2}
            icon={<Flame size={20} color={colors["word-coral"]} />}
            title={t("trending.title")}
          />
          {notRead(trending) ? (
            <NotRead query={trending} loading={<Spinner />} />
          ) : trends.length ? (
            trends.map((item) => (
              <SuggestionLine
                key={item.id}
                item={item}
                onSearch={(query) => onSearch(query, EVERYWHERE)}
                onForget={history.forget}
              />
            ))
          ) : (
            <Text className="px-4 py-3 text-sm text-ink-soft">{t("trending.empty")}</Text>
          )}
        </Awaited>
        <Explore />
      </FillsDown>
    </ScrollView>
  );
}

/**
 * While typing: areas and settings, people, places, communities, posts and "search for this", each
 * in a section that keeps its room, so an answer that arrives moves nothing.
 */
function Typeahead({
  text,
  kind,
  near,
  onSearch,
}: {
  text: string;
  /** The open tab: what the server finds is of its kind. */
  kind: Kind | undefined;
  near: Near | undefined;
  onSearch: OnSearch;
}) {
  const { t } = useTranslation("search");
  const history = useHistoryActions();
  return (
    <ScrollView testID="search-suggestions" contentContainerClassName="pb-12">
      {useTypeahead(text, near, kind).map(({ id, items, room = 0, pending }) => (
        <View key={id} testID={`search-section-${id}`}>
          <ListHeading title={t(`sections.${id}`)} />
          <View style={{ height: room * LINE_HEIGHT }}>
            {items.map((item) => (
              <View key={item.id} style={{ height: LINE_HEIGHT }}>
                <SuggestionLine item={item} onSearch={onSearch} onForget={history.forget} />
              </View>
            ))}
            {items.length === 0 && !pending && (
              <Text className="px-4 py-2 text-sm text-ink-soft">{t("sections.none")}</Text>
            )}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

/** Areas and settings shown above the results. */
const IN_APP_SIZE = 6;

/** What is trending, before a query. */
const TRENDS = 10;

/** A row of the results: in the "all" tab they are in sections, with the app's own first. */
type ResultRow =
  | { type: "heading"; id: string; title: string; count?: number; more?: Kind }
  | { type: "app"; id: string; entry: InAppEntry }
  | { type: "hit"; id: string; hit: search.SearchHit }
  | { type: "kinds"; id: string; kinds: Kind[] };

const hitRows = (hits: readonly search.SearchHit[]): ResultRow[] =>
  hits.map((hit) => ({ type: "hit", id: `${hit.kind}:${hit.id}`, hit }));

/** A query that is an address of the fediverse leads to that account on its server. */
function RemoteAddressLine({ address }: { address: string }) {
  const { t } = useTranslation("federation");
  const { colors } = useTheme();
  return (
    <Row
      testID="search-remote-address"
      leading={<Globe size={18} color={colors["word-brand"]} />}
      title={t("following.openAddress", { address: shownAccount(address) })}
      onPress={() => router.push({ pathname: "/fediverse/[address]", params: { address } })}
    />
  );
}

type Tab = "all" | string;

/** The results of an asked query, one tab per kind that has any. */
function Results({
  asked,
  kind,
  onKind,
  onNarrow,
  onSearch,
  onExplore,
}: {
  asked: Asked;
  kind: Kind | undefined;
  onKind(kind: Kind | undefined): void;
  onNarrow(next: Narrowed): void;
  onSearch: OnSearch;
  onExplore(): void;
}) {
  const { t, i18n } = useTranslation("search");
  // The counts come with the first page of every kind; a tab keeps the ones it was chosen from.
  // Unread is quiet: the tab's own results say it; only the other tabs are missing.
  const all = useResults(asked, undefined, { open: kind === undefined });
  const inTab = useResults(asked, kind, { open: true, enabled: kind !== undefined });
  const results = kind === undefined ? all : inTab;
  const counts = new Map(
    (all.data?.pages[0]?.counts ?? []).map((count) => [count.kind, Number(count.count)]),
  );
  const found = KINDS.filter((each) => (counts.get(each) ?? 0) > 0);
  const tabs: Kind[] = kind !== undefined && !found.includes(kind) ? [kind, ...found] : found;
  const hits = results.data?.pages.flatMap((page) => page.hits) ?? [];
  const inApp = useInApp(kind === undefined ? asked.query : "").slice(0, IN_APP_SIZE);
  const inAppRows: ResultRow[] = inApp.length
    ? [
        { type: "heading", id: "app", title: t("sections.app") },
        ...inApp.map((entry) => ({ type: "app" as const, id: entry.id, entry })),
      ]
    : [];
  const { sections, elsewhere } = resultSections(kind === undefined ? hits : [], counts);
  const rows: ResultRow[] =
    kind !== undefined
      ? hitRows(hits)
      : [
          ...inAppRows,
          ...sections.flatMap((section): ResultRow[] => [
            {
              type: "heading",
              id: kindSlug(section.kind),
              title: t(`kinds.${kindSlug(section.kind)}`),
              count: section.count,
              more: section.count > section.hits.length ? section.kind : undefined,
            },
            ...hitRows(section.hits),
          ]),
          ...(sections.length > 0 && elsewhere.length > 0
            ? [
                { type: "heading" as const, id: "elsewhere", title: t("results.elsewhere") },
                { type: "kinds" as const, id: "kinds", kinds: elsewhere },
              ]
            : []),
        ];
  const openHere = (hit: search.SearchHit) => openHit(hit, (q) => onSearch(q, EVERYWHERE));
  return (
    <View className="flex-1">
      {isRemoteAddress(asked.query) && (
        <RemoteAddressLine address={normalizeAddress(asked.query)} />
      )}
      {/* There from the start, as on the web: the kinds come in beside「すべて」. */}
      <View className="px-4 pb-2">
        <Tabs<Tab>
          testID="search-kind"
          items={[
            { value: "all", label: t("kinds.all"), count: undefined },
            ...tabs.map((each) => ({
              value: kindSlug(each),
              label: t(`kinds.${kindSlug(each)}`),
              count: counts.has(each)
                ? compactNumber(i18n.language, counts.get(each) as number)
                : undefined,
            })),
          ]}
          value={kind === undefined ? "all" : kindSlug(kind)}
          onChange={(value) =>
            onKind(value === "all" ? undefined : tabs.find((each) => kindSlug(each) === value))
          }
        />
      </View>
      {results.isLoadingError && inAppRows.length === 0 ? (
        <View className="px-4">
          <NotRead query={results} loading={null} namespace="search" />
        </View>
      ) : (
        <FlashList
          testID="search-results"
          data={rows}
          // Another order is read from its start, where the order stands; it is not held at a hit that went down.
          maintainVisibleContentPosition={{ disabled: true }}
          keyExtractor={(row) => row.id}
          getItemType={(row) => row.type}
          ListHeaderComponent={
            <Filters
              asked={asked}
              total={results.data?.pages[0] ? Number(results.data.pages[0].total) : undefined}
              onChange={onNarrow}
            />
          }
          renderItem={({ item: row }) =>
            row.type === "hit" ? (
              <HitRow hit={row.hit} onPress={() => openHere(row.hit)} />
            ) : row.type === "app" ? (
              <InAppLine entry={row.entry} />
            ) : row.type === "kinds" ? (
              <View className="px-4 pt-1 pb-4">
                <KindPills kinds={row.kinds} counts={counts} onKind={onKind} />
              </View>
            ) : (
              <ListHeading
                title={
                  row.count === undefined
                    ? row.title
                    : `${row.title} ${compactNumber(i18n.language, row.count)}`
                }
              >
                {row.more !== undefined && (
                  <SeeAll testID={`search-more-${row.id}`} onPress={() => onKind(row.more)} />
                )}
              </ListHeading>
            )
          }
          onEndReached={() => {
            if (kind !== undefined) loadMore(results);
          }}
          ListFooterComponent={
            notRead(results) ? (
              <NotRead query={results} loading={<Spinner />} namespace="search" />
            ) : kind !== undefined ? (
              <LoadMore query={results} />
            ) : null
          }
          ListEmptyComponent={
            notRead(results) ? (
              <NotRead query={results} loading={null} />
            ) : (
              <NoResults
                asked={asked}
                others={found.filter((each) => each !== kind)}
                counts={counts}
                onKind={onKind}
                onChange={onNarrow}
                onSearch={(query) => onSearch(query, EVERYWHERE)}
                onExplore={onExplore}
              />
            )
          }
        />
      )}
    </View>
  );
}
