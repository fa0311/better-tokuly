import { FlashList } from "@shopify/flash-list";
import { useQueryClient } from "@tanstack/react-query";
import { stamp, toDate } from "@tokuly/api";
import { contextKey, dropRecent, refreshRecents, usageDays } from "@tokuly/core/stamps";
import { LIBRARY_TABS, type LibraryTab } from "@tokuly/core/stamps/tabs";
import { router } from "expo-router";
import { X } from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDebounce } from "use-debounce";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { confirm } from "#/components/confirm";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, ListSkeleton, LoadFailed, Spinner } from "#/components/page";
import { SearchField } from "#/components/search-field";
import { Sortable } from "#/components/sortable";
import { Tabs } from "#/components/tabs";
import { toast } from "#/components/toast";
import { useWrite } from "#/features/session/use-write";
import { errorMessage } from "#/lib/errors";
import {
  NS,
  reorderInstalled,
  setInstalled,
  useFavorites,
  useInstalled,
  useLibrarySearch,
  usePurchased,
  useRecents,
  useUsageLog,
} from "./data";
import { PackRow } from "./parts";
import { PersonalStamps } from "./personal";
import { GridSkeleton, StampGrid } from "./picker";
import { StampImage } from "./stamp-image";
import { StampSheet } from "./stamp-sheet";

type OpenStamp = (item: stamp.Stamp) => void;

/**
 * マイスタンプ, as the web's page: everything the person holds, with a search over all of it. The
 * packs in the picker's order (held and dragged to reorder, each of which can be taken out), the
 * person's own stamps, the favourites, the ones used last, the packs bought, and what was sent
 * when. A stamp tapped opens large (`StampSheet`).
 */
export function LibraryScreen({ initialTab = "packs" }: { initialTab?: LibraryTab }) {
  const { t } = useTranslation(NS);
  const [tab, setTab] = useState(initialTab);
  const [text, setText] = useState("");
  // The request follows the typing a moment later; an emptied field shows the tabs at once.
  const [settled] = useDebounce(text.trim(), 250);
  const query = text.trim() && settled;
  const [opened, setOpened] = useState<stamp.Stamp>();
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID="stamp-library-screen">
      <View className="flex-row px-4 pt-3 pb-1">
        <SearchField
          testID="stamp-library-search"
          value={text}
          onChange={setText}
          placeholder={t("library.searchPlaceholder")}
        />
      </View>
      {query ? (
        <SearchResults query={query} onOpen={setOpened} />
      ) : (
        <>
          <View className="px-4 pt-2 pb-1">
            <Tabs<LibraryTab>
              testID="stamp-library-tab"
              value={tab}
              onChange={setTab}
              items={LIBRARY_TABS.map((value) => ({ value, label: t(`library.tabs.${value}`) }))}
            />
          </View>
          {tab === "packs" && <InstalledPacks />}
          {tab === "personal" && <PersonalStamps />}
          {tab === "favorites" && <Favorites onOpen={setOpened} />}
          {tab === "recents" && <Recents onOpen={setOpened} />}
          {tab === "purchased" && <Purchased />}
          {tab === "log" && <UsageLog onOpen={setOpened} />}
        </>
      )}
      {opened && <StampSheet item={opened} onClose={() => setOpened(undefined)} />}
    </SafeAreaView>
  );
}

function ToStore() {
  const { t } = useTranslation(NS);
  return (
    <Button size="sm" onPress={() => router.push("/stamps")}>
      {t("library.toStore")}
    </Button>
  );
}

function SearchResults({ query, onOpen }: { query: string; onOpen: OpenStamp }) {
  const { t } = useTranslation(NS);
  const found = useLibrarySearch(query);
  if (found.isPending) return <GridSkeleton />;
  if (found.isLoadingError)
    return <LoadFailed error={found.error} retry={() => void found.refetch()} namespace={NS} />;
  const stamps = found.data?.stamps.filter((item) => item.stampRef) ?? [];
  if (stamps.length === 0)
    return (
      <EmptyState
        emoji="🔍"
        title={t("library.searchEmpty", { query })}
        body={t("library.searchEmptyBody")}
      />
    );
  return <StampGrid stamps={stamps} onPress={(_ref, item) => onOpen(item)} />;
}

function InstalledPacks() {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const installed = useInstalled();
  const packs = installed.data?.pages.flatMap((page) => page.packs) ?? [];
  // The order is of the whole picker: every page is read, so a pack moves among all of them.
  useEffect(() => {
    if (installed.hasNextPage && !installed.isFetchingNextPage) void installed.fetchNextPage();
  }, [installed]);
  const reorder = (ordered: stamp.PackSummary[]) =>
    reorderInstalled(queryClient, ordered).catch((error) =>
      toast.error(errorMessage(error, { namespace: NS })),
    );
  return (
    <ScrollView>
      {installed.isPending ? (
        <Spinner />
      ) : packs.length === 0 ? (
        <EmptyState
          emoji="🧸"
          title={t("library.packsEmpty")}
          body={t("library.packsEmptyBody")}
          action={<ToStore />}
        />
      ) : (
        <Sortable
          testID="stamp-library-packs"
          items={packs}
          getKey={(pack) => pack.id}
          onReorder={(ordered) => void reorder(ordered)}
          gap={0}
        >
          {(pack) => (
            <View className="bg-bg">
              <PackRow pack={pack} trailing={<Uninstall pack={pack} />} />
            </View>
          )}
        </Sortable>
      )}
    </ScrollView>
  );
}

function Favorites({ onOpen }: { onOpen: OpenStamp }) {
  const { t } = useTranslation(NS);
  const favorites = useFavorites();
  // A stamp taken out stays in the list until it is read again: only those still marked show.
  const stamps = (favorites.data?.pages.flatMap((page) => page.stamps) ?? []).filter(
    (item) => item.stampRef && item.favorited,
  );
  if (favorites.isPending) return <GridSkeleton />;
  if (favorites.isLoadingError)
    return (
      <LoadFailed error={favorites.error} retry={() => void favorites.refetch()} namespace={NS} />
    );
  if (stamps.length === 0)
    return (
      <EmptyState
        emoji="💗"
        title={t("library.favoritesEmpty")}
        body={t("library.favoritesEmptyBody")}
      />
    );
  return (
    <StampGrid
      stamps={stamps}
      onPress={(_ref, item) => onOpen(item)}
      footer={<LoadMore query={favorites} button />}
    />
  );
}

type RecentOrder = "last" | "most";

/** The stamps used last or most; tidying up, a tap takes one out of them. */
function Recents({ onOpen }: { onOpen: OpenStamp }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const [order, setOrder] = useState<RecentOrder>("last");
  const [tidying, setTidying] = useState(false);
  const recents = useRecents(
    order === "most" ? stamp.RecentOrder.MOST_USED : stamp.RecentOrder.LAST_USED,
  );
  const stamps = recents.data?.stamps.filter((item) => item.stampRef) ?? [];
  const failed = (error: unknown) => {
    toast.error(errorMessage(error, { namespace: NS }));
    void refreshRecents(queryClient);
  };
  const forget = useWrite({
    scope: "stamp-recents",
    namespace: NS,
    send: (account, stampId: string) =>
      account.api.service(stamp.StampLibraryService).clearRecentStamps({ stampId }),
    done: () => void refreshRecents(queryClient),
    failed,
  });
  const clear = useWrite({
    scope: "stamp-recents",
    namespace: NS,
    once: true,
    send: (account, _asked: undefined) =>
      account.api.service(stamp.StampLibraryService).clearRecentStamps({}),
    done: () => {
      setTidying(false);
      void refreshRecents(queryClient);
      toast.success(t("toast.recentsCleared"));
    },
    failed,
  });
  const controls = (
    <View className="gap-1 px-1 pb-2">
      <ChoiceChips<RecentOrder>
        testID="stamp-recents-order"
        label={t("library.tabs.recents")}
        value={order}
        onChange={setOrder}
        options={[
          { value: "last", label: t("library.recentOrder.last") },
          { value: "most", label: t("library.recentOrder.most") },
        ]}
      />
      {stamps.length > 0 && (
        <View className="flex-row justify-end gap-1">
          <Button
            testID="stamp-recents-tidy"
            variant={tidying ? "secondary" : "ghost"}
            onPress={() => setTidying(!tidying)}
          >
            {tidying ? t("common:actions.done") : t("library.tidy")}
          </Button>
          <Button
            testID="stamp-recents-clear"
            variant="ghost"
            tint="danger"
            loading={clear.isPending}
            onPress={() =>
              clear.ask(
                {
                  title: t("library.clearRecentsTitle"),
                  description: t("library.clearRecentsBody"),
                  confirmLabel: t("library.clearRecents"),
                  danger: true,
                },
                undefined,
              )
            }
          >
            {t("library.clearRecents")}
          </Button>
        </View>
      )}
    </View>
  );
  if (recents.isLoadingError)
    return <LoadFailed error={recents.error} retry={() => void recents.refetch()} namespace={NS} />;
  return (
    <StampGrid
      stamps={stamps}
      onPress={(ref, item) => {
        if (!tidying) return onOpen(item);
        // Gone at once, from both orders.
        dropRecent(queryClient, ref.id);
        forget.write(ref.id);
      }}
      labelOf={tidying ? (name) => t("library.forget", { name }) : undefined}
      mark={
        tidying ? (
          <View className="absolute top-0 left-0 size-6 items-center justify-center rounded-full border-2 border-ink bg-danger">
            <X size={13} color="#ffffff" strokeWidth={3} />
          </View>
        ) : undefined
      }
      header={controls}
      empty={
        recents.isPending ? (
          <GridSkeleton />
        ) : (
          <EmptyState
            emoji="🕊️"
            title={t("library.recentsEmpty")}
            body={t("library.recentsEmptyBody")}
          />
        )
      }
    />
  );
}

/** The packs bought with coins; one taken out of the picker goes back in without paying again. */
function Purchased() {
  const { t } = useTranslation(NS);
  const purchased = usePurchased();
  const packs = purchased.data?.pages.flatMap((page) => page.packs) ?? [];
  if (purchased.isPending) return <ListSkeleton />;
  if (purchased.isLoadingError)
    return (
      <LoadFailed error={purchased.error} retry={() => void purchased.refetch()} namespace={NS} />
    );
  return (
    <FlashList
      testID="stamp-purchased"
      data={packs}
      keyExtractor={(pack) => pack.id}
      onEndReached={() => loadMore(purchased)}
      ListEmptyComponent={
        <EmptyState
          emoji="🪙"
          title={t("library.purchasedEmpty")}
          body={t("library.purchasedEmptyBody")}
          action={<ToStore />}
        />
      }
      ListFooterComponent={<LoadMore query={purchased} />}
      renderItem={({ item }) => (
        // The row's price tag says when the pack is in the picker.
        <PackRow
          pack={item}
          trailing={item.viewer?.installed ? undefined : <AddBack key={item.id} pack={item} />}
        />
      )}
    />
  );
}

function AddBack({ pack }: { pack: stamp.PackSummary }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const add = async () => {
    setBusy(true);
    try {
      if (await setInstalled(queryClient, pack.id, true)) toast.success(t("toast.installed"));
    } catch (error) {
      toast.error(errorMessage(error, { namespace: NS }));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Button
      testID={`pack-add-back-${pack.id}`}
      size="sm"
      variant="lime"
      loading={busy}
      onPress={() => void add()}
    >
      {t("library.addBack")}
    </Button>
  );
}

type LogRow =
  | { kind: "day"; key: string; label: string }
  | { kind: "sent"; key: string; entry: stamp.UsageEntry };

/** What was sent, when and where, under a heading per day. */
function UsageLog({ onOpen }: { onOpen: OpenStamp }) {
  const { t, i18n } = useTranslation(NS);
  const log = useUsageLog();
  const rows = useMemo<LogRow[]>(() => {
    const entries = log.data?.pages.flatMap((page) => page.entries) ?? [];
    const words = { today: t("library.today"), yesterday: t("library.yesterday") };
    return usageDays(
      entries.filter((entry) => entry.stamp?.stampRef),
      i18n.language,
      words,
    ).flatMap((day) => [
      { kind: "day" as const, key: `day:${day.entries[0]?.id}`, label: day.label },
      ...day.entries.map((entry) => ({ kind: "sent" as const, key: entry.id, entry })),
    ]);
  }, [log.data, i18n.language, t]);
  if (log.isPending) return <ListSkeleton />;
  if (log.isLoadingError)
    return <LoadFailed error={log.error} retry={() => void log.refetch()} namespace={NS} />;
  return (
    <FlashList
      testID="stamp-log"
      data={rows}
      keyExtractor={(row) => row.key}
      getItemType={(row) => row.kind}
      onEndReached={() => loadMore(log)}
      ListEmptyComponent={
        <EmptyState emoji="📮" title={t("library.logEmpty")} body={t("library.logEmptyBody")} />
      }
      ListFooterComponent={<LoadMore query={log} showEnd={rows.length > 0} />}
      renderItem={({ item: row }) =>
        row.kind === "day" ? (
          <Text
            accessibilityRole="header"
            className="px-4 pt-4 pb-1 text-sm font-black text-ink-soft"
          >
            {row.label}
          </Text>
        ) : (
          <Sent entry={row.entry} onOpen={onOpen} />
        )
      }
    />
  );
}

function Sent({ entry, onOpen }: { entry: stamp.UsageEntry; onOpen: OpenStamp }) {
  const { t, i18n } = useTranslation(NS);
  const item = entry.stamp;
  const ref = item?.stampRef;
  if (!item || !ref) return null;
  return (
    <Pressable
      testID={`stamp-sent-${entry.id}`}
      accessibilityRole="button"
      onPress={() => onOpen(item)}
      className="flex-row items-center gap-3 px-4 py-1.5 active:bg-surface-2"
    >
      <StampImage key={ref.id} stamp={ref} size={48} />
      <View className="min-w-0 flex-1">
        <Text numberOfLines={1} className="font-bold text-ink">
          {ref.name || t("stamp.unnamed")}
        </Text>
        <Text className="text-xs text-ink-soft">
          {t("library.sentTo", { where: t(contextKey(entry.context)) })}
        </Text>
      </View>
      <Text className="text-xs font-bold text-ink-faint">
        {toDate(entry.sentAt)?.toLocaleTimeString(i18n.language, {
          hour: "2-digit",
          minute: "2-digit",
        })}
      </Text>
    </Pressable>
  );
}

function Uninstall({ pack }: { pack: stamp.PackSummary }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    try {
      await setInstalled(queryClient, pack.id, false);
    } catch (error) {
      toast.error(errorMessage(error, { namespace: NS }));
    } finally {
      setBusy(false);
    }
  };
  // A pack no longer in the store cannot be added again once it is out, unless it was bought or
  // is the person's own (as on the web).
  const gone =
    pack.status !== stamp.PackStatus.PUBLISHED && !pack.viewer?.owned && !pack.viewer?.canManage;
  return (
    <Pressable
      testID={`pack-uninstall-${pack.id}`}
      accessibilityRole="button"
      disabled={busy}
      onPress={() =>
        gone
          ? void confirm({
              title: t("library.uninstallGoneTitle"),
              description: t("library.uninstallGoneBody", { name: pack.name }),
              confirmLabel: t("pack.uninstall"),
              danger: true,
              onConfirm: () => void run(),
            })
          : void run()
      }
      className={`rounded-full bg-surface-2 px-3 py-1.5 ${busy ? "opacity-50" : ""}`}
    >
      <Text className="text-sm font-black text-ink">{t("pack.uninstall")}</Text>
    </Pressable>
  );
}
