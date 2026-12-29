import { FlashList } from "@shopify/flash-list";
import type { search } from "@tokuly/api";
import { isRemoteAddress, normalizeAddress } from "@tokuly/core/federation";
import { shownAccount } from "@tokuly/core/hosts";
import { wherePath } from "@tokuly/core/map";
import { labelMeta, placeEmoji } from "@tokuly/core/places";
import {
  type AppSuggestion,
  idleSuggestions,
  KINDS,
  type Kind,
  kindSlug,
  MAX_QUERY_LENGTH,
  resultSections,
  type SearchSuggestion,
  type Sort,
} from "@tokuly/core/search";
import { TINT_CLASS } from "@tokuly/core/tokens/tints";
import { type Href, router } from "expo-router";
import { Clock, Globe, Search, TrendingUp, X } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { confirm } from "#/components/confirm";
import { LoadMore, loadMore } from "#/components/load-more";
import { LoadFailed, NotRead, notRead, Spinner } from "#/components/page";
import { SearchField } from "#/components/search-field";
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

/**
 * Search: recent searches, trends and what there is to explore before typing; while typing, areas, settings and what the
 * server finds, each in its own section, the same as on the web; and the results by kind once a query is asked for. What the server returns
 * is all there is: blocked people and content the viewer may not see never
 * reach the phone.
 */
export function SearchScreen({ start }: { start: SearchStart }) {
  const { t } = useTranslation("search");
  const [text, setText] = useState(start.query ?? "");
  const [asked, setAsked] = useState<Asked & { kind?: Kind }>({
    query: start.query ?? "",
    kind: start.kind,
    sort: start.sort,
    owner: start.owner,
    remember: false,
    at: 0,
  });
  const submit = (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    setText(trimmed);
    // Whose posts are searched stays; the order starts from the best match again.
    setAsked({ query: trimmed, owner: asked.owner, remember: true, at: Date.now() });
  };
  const narrow = (next: Narrowed) => {
    setText(next.query);
    // The same search seen another way is not a search of its own to remember.
    setAsked({ ...next, kind: asked.kind, remember: false, at: asked.at });
  };
  const typing = text.trim() !== asked.query;
  return (
    <View className="flex-1 bg-bg" testID="search-screen">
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
      {!text.trim() ? (
        <Idle onSearch={submit} />
      ) : typing ? (
        <Typeahead text={text} near={start.near} onSearch={submit} />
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
    </View>
  );
}

/** A tappable line of a suggestion list. */
function Line({
  icon,
  label,
  under,
  detail,
  onPress,
  onForget,
  testID,
}: {
  icon: ReactNode;
  label: string;
  /** What it belongs to or where it is, under the label. */
  under?: string;
  detail?: string;
  onPress(): void;
  onForget?(): void;
  testID: string;
}) {
  const { t } = useTranslation("search");
  const { colors } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      onPress={onPress}
      className="min-h-14 flex-row items-center gap-3 border-b border-line bg-surface px-4 py-1 active:bg-surface-2"
    >
      {icon}
      <View className="min-w-0 flex-1">
        <Text numberOfLines={1} className="text-base font-bold text-ink">
          {label}
        </Text>
        {under ? (
          <Text numberOfLines={1} className="text-xs font-bold text-ink-soft">
            {under}
          </Text>
        ) : null}
      </View>
      {detail ? <Text className="text-xs font-bold text-ink-soft">{detail}</Text> : null}
      {onForget ? (
        <Pressable
          testID={`${testID}-forget`}
          accessibilityRole="button"
          accessibilityLabel={t("recent.forget", { query: label })}
          hitSlop={8}
          onPress={onForget}
        >
          <X size={16} color={colors["ink-faint"]} />
        </Pressable>
      ) : null}
    </Pressable>
  );
}

function Heading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <View className="flex-row items-center justify-between gap-2 px-4 pt-4 pb-1">
      <Text className="text-xs font-black text-ink-soft">{title}</Text>
      {children}
    </View>
  );
}

/** An area or a setting: its icon in its colour, its name and what it belongs to. */
function InAppLine({ entry }: { entry: InAppEntry }) {
  const { t } = useTranslation();
  const Icon = NAV_ICONS[entry.icon];
  const under = entry.within ?? entry.hint;
  return (
    <Line
      testID={`search-app-${entry.id}`}
      icon={
        <View className={`size-9 items-center justify-center rounded-xl ${TINT_CLASS[entry.tint]}`}>
          <Icon size={18} color={INK_ON_BRIGHT} />
        </View>
      }
      label={t(entry.label)}
      under={under && t(under)}
      onPress={entry.open}
    />
  );
}

/** One of the suggestions in a list. */
function SuggestionLine({
  item,
  onSearch,
  onForget,
}: {
  item: SearchSuggestion | AppSuggestion<InAppEntry>;
  onSearch(query: string): void;
  onForget(id: string): void;
}) {
  const { t } = useTranslation("search");
  const { colors } = useTheme();
  if (item.type === "hit")
    return <HitRow line hit={item.hit} onPress={() => openHit(item.hit, onSearch)} />;
  if (item.type === "app") return <InAppLine entry={item.entry} />;
  if (item.type === "place") {
    const { place, address } = item.found;
    return (
      <Line
        testID={`search-place-${place.id}`}
        icon={
          <View
            className={`size-9 items-center justify-center rounded-xl ${labelMeta(place.label).tint}`}
          >
            <Text className="text-lg">{placeEmoji(place)}</Text>
          </View>
        }
        label={place.name}
        under={address || t("kinds.places")}
        onPress={() => router.push(wherePath({ placeId: place.id }) as Href)}
      />
    );
  }
  if (item.type === "search")
    return (
      <Line
        testID="search-submit"
        icon={<Search size={18} color={colors.brand} />}
        label={t("suggest.searchFor", { query: item.query })}
        onPress={() => onSearch(item.query)}
      />
    );
  const recentId = item.recentId;
  return (
    <Line
      testID={`search-${item.id}`}
      icon={
        item.source === "trending" ? (
          <TrendingUp size={18} color={colors.pink} />
        ) : item.source === "recent" ? (
          <Clock size={18} color={colors["ink-faint"]} />
        ) : (
          <Search size={18} color={colors["ink-faint"]} />
        )
      }
      label={item.query}
      detail={item.rank ? `${item.rank}` : undefined}
      onPress={() => onSearch(item.query)}
      onForget={recentId ? () => onForget(recentId) : undefined}
    />
  );
}

/** Before typing: the person's own recent searches (with what they can do with them), trends, then `Explore`. */
function Idle({ onSearch }: { onSearch(query: string): void }) {
  const { t } = useTranslation("search");
  const recent = useRecentSearches();
  const trending = useTrending();
  const history = useHistoryActions();
  const searches = recent.data?.searches ?? [];
  const paused = recent.data?.historyPaused ?? false;
  const list = idleSuggestions(searches, trending.data?.queries ?? [], {
    recent: 10,
    trending: 10,
  });
  const recents = list.recent.items;
  const trends = list.trending.items;
  const confirmClear = () => {
    // The account is the one that tapped, even if another is signed in by the time it is confirmed.
    const clear = history.clear();
    void confirm({
      title: t("recent.clearTitle"),
      description: t("recent.clearBody"),
      confirmLabel: t("recent.clearConfirm"),
      danger: true,
      onConfirm: clear,
    });
  };
  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="pb-12">
      <Heading title={paused ? `${t("recent.title")} · ${t("recent.paused")}` : t("recent.title")}>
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
      </Heading>
      {notRead(recent) ? (
        <NotRead query={recent} loading={<Spinner />} />
      ) : recents.length ? (
        recents.map((item) => (
          <SuggestionLine key={item.id} item={item} onSearch={onSearch} onForget={history.forget} />
        ))
      ) : (
        <Text className="px-4 py-3 text-sm text-ink-soft">
          {paused ? t("recent.emptyPaused") : t("recent.empty")}
        </Text>
      )}
      <Heading title={t("trending.title")} />
      {notRead(trending) ? (
        <NotRead query={trending} loading={<Spinner />} />
      ) : trends.length ? (
        trends.map((item) => (
          <SuggestionLine key={item.id} item={item} onSearch={onSearch} onForget={history.forget} />
        ))
      ) : (
        <Text className="px-4 py-3 text-sm text-ink-soft">{t("trending.empty")}</Text>
      )}
      <Explore />
    </ScrollView>
  );
}

/** The height of a line while typing, and of the room a section keeps for one that is not there. */
const LINE_HEIGHT = 56;

/**
 * While typing: areas and settings, people, places, communities, posts and "search for this", each
 * in a section that keeps its room, so an answer that arrives moves nothing.
 */
function Typeahead({
  text,
  near,
  onSearch,
}: {
  text: string;
  near: Near | undefined;
  onSearch(query: string): void;
}) {
  const { t } = useTranslation("search");
  const history = useHistoryActions();
  return (
    <ScrollView
      testID="search-suggestions"
      keyboardShouldPersistTaps="handled"
      contentContainerClassName="pb-12"
    >
      {useTypeahead(text, near).map(({ id, items, room = 0, pending }) => (
        <View key={id} testID={`search-section-${id}`}>
          <Heading title={t(`sections.${id}`)} />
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

/** A row of the results: in the "all" tab they are in sections, with the app's own first. */
type ResultRow =
  | { type: "heading"; id: string; title: string; more?: Kind }
  | { type: "app"; id: string; entry: InAppEntry }
  | { type: "hit"; id: string; hit: search.SearchHit };

const hitRows = (hits: readonly search.SearchHit[]): ResultRow[] =>
  hits.map((hit) => ({ type: "hit", id: `${hit.kind}:${hit.id}`, hit }));

/** A query that is an address of the fediverse leads to that account on its server. */
function RemoteAddressLine({ address }: { address: string }) {
  const { t } = useTranslation("federation");
  const { colors } = useTheme();
  return (
    <Line
      testID="search-remote-address"
      icon={<Globe size={18} color={colors.brand} />}
      label={t("following.openAddress", { address: shownAccount(address) })}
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
  onSearch(query: string): void;
  onExplore(): void;
}) {
  const { t } = useTranslation("search");
  // The counts come with the first page of every kind; a tab keeps the ones it was chosen from.
  // Unread is quiet: the tab's own results say it; only the other tabs are missing.
  const all = useResults(asked, undefined);
  const inTab = useResults(asked, kind, kind !== undefined);
  const results = kind === undefined ? all : inTab;
  const counts = all.data?.pages[0]?.counts ?? [];
  const found = KINDS.filter((each) =>
    counts.some((count) => count.kind === each && count.count > 0),
  );
  const tabs: Kind[] = kind !== undefined && !found.includes(kind) ? [kind, ...found] : found;
  const hits = results.data?.pages.flatMap((page) => page.hits) ?? [];
  const inApp = useInApp(kind === undefined ? asked.query : "").slice(0, IN_APP_SIZE);
  const inAppRows: ResultRow[] = inApp.length
    ? [
        { type: "heading", id: "app", title: t("sections.app") },
        ...inApp.map((entry) => ({ type: "app" as const, id: entry.id, entry })),
      ]
    : [];
  const rows: ResultRow[] =
    kind !== undefined
      ? hitRows(hits)
      : [
          ...inAppRows,
          ...resultSections(
            hits,
            new Map(counts.map((count) => [count.kind, Number(count.count)])),
          ).sections.flatMap((section): ResultRow[] => [
            {
              type: "heading",
              id: kindSlug(section.kind),
              title: t(`kinds.${kindSlug(section.kind)}`),
              more: section.count > section.hits.length ? section.kind : undefined,
            },
            ...hitRows(section.hits),
          ]),
        ];
  return (
    <View className="flex-1">
      {isRemoteAddress(asked.query) && (
        <RemoteAddressLine address={normalizeAddress(asked.query)} />
      )}
      {tabs.length > 0 && (
        <View className="px-4 pb-2">
          <Tabs<Tab>
            testID="search-kind"
            items={[
              { value: "all", label: t("kinds.all") },
              ...tabs.map((each) => ({
                value: kindSlug(each),
                label: t(`kinds.${kindSlug(each)}`),
              })),
            ]}
            value={kind === undefined ? "all" : kindSlug(kind)}
            onChange={(value) =>
              onKind(value === "all" ? undefined : tabs.find((each) => kindSlug(each) === value))
            }
          />
        </View>
      )}
      {results.isLoadingError && inAppRows.length === 0 ? (
        <View className="px-4">
          <LoadFailed
            error={results.error}
            namespace="search"
            retry={() => void results.refetch()}
          />
        </View>
      ) : (
        <FlashList
          testID="search-results"
          data={rows}
          keyExtractor={(row) => row.id}
          getItemType={(row) => row.type}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            <Filters
              asked={asked}
              total={results.data?.pages[0] ? Number(results.data.pages[0].total) : undefined}
              onChange={onNarrow}
            />
          }
          renderItem={({ item: row }) =>
            row.type === "hit" ? (
              <HitRow hit={row.hit} onPress={() => openHit(row.hit, onSearch)} />
            ) : row.type === "app" ? (
              <InAppLine entry={row.entry} />
            ) : (
              <Heading title={row.title}>
                {row.more !== undefined && (
                  <Pressable
                    testID={`search-more-${row.id}`}
                    accessibilityRole="button"
                    hitSlop={8}
                    onPress={() => onKind(row.more)}
                  >
                    <Text className="text-xs font-black text-brand-strong">
                      {t("results.seeAll")}
                    </Text>
                  </Pressable>
                )}
              </Heading>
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
                onChange={onNarrow}
                onSearch={onSearch}
                onExplore={onExplore}
              />
            )
          }
        />
      )}
    </View>
  );
}
