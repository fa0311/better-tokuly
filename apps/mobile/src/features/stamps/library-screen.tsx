import { useQueryClient } from "@tanstack/react-query";
import { stamp } from "@tokuly/api";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { LoadMore } from "#/components/load-more";
import { EmptyState, Row, Section, Spinner } from "#/components/page";
import { Sortable } from "#/components/sortable";
import { Tabs } from "#/components/tabs";
import { toast } from "#/components/toast";
import { webScreenHref } from "#/features/web/handoff";
import { errorMessage } from "#/lib/errors";
import { NS, reorderInstalled, setInstalled, useFavorites, useInstalled } from "./data";
import { askFavorite } from "./favorite";
import { PackRow } from "./parts";
import { StampGrid } from "./picker";

type LibraryTab = "packs" | "favorites";

/**
 * マイスタンプ: the packs in the person's picker, in the picker's order: held and dragged to
 * reorder, each of which can be taken out; and the stamps marked as favourites, a tap taking one
 * out. Making one's own stamps is on the web screen for now.
 */
export function LibraryScreen() {
  const { t } = useTranslation(NS);
  const [tab, setTab] = useState<LibraryTab>("packs");
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID="stamp-library-screen">
      <View className="px-4 pt-3 pb-1">
        <Tabs<LibraryTab>
          testID="stamp-library-tab"
          value={tab}
          onChange={setTab}
          items={[
            { value: "packs", label: t("library.tabs.packs") },
            { value: "favorites", label: t("library.tabs.favorites") },
          ]}
        />
      </View>
      {tab === "packs" ? <InstalledPacks /> : <Favorites />}
    </SafeAreaView>
  );
}

function InstalledPacks() {
  const { t } = useTranslation(NS);
  const { t: tm } = useTranslation("mobile");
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
      <View className="p-4">
        <Section>
          <Row
            testID="stamp-library-web"
            label={tm("stamps.personalOnWeb")}
            hint={tm("stamps.personalOnWebHint")}
            onPress={() => router.push(webScreenHref("/stamps/library?tab=personal"))}
          />
        </Section>
      </View>
      {installed.isPending ? (
        <Spinner />
      ) : packs.length === 0 ? (
        <EmptyState
          emoji="🧸"
          title={t("library.packsEmpty")}
          body={t("library.packsEmptyBody")}
          action={
            <Button size="sm" onPress={() => router.push("/stamps")}>
              {t("library.toStore")}
            </Button>
          }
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

function Favorites() {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const favorites = useFavorites();
  // A stamp taken out stays in the list until it is read again: only those still marked show.
  const stamps = (favorites.data?.pages.flatMap((page) => page.stamps) ?? []).filter(
    (item) => item.stampRef && item.favorited,
  );
  if (favorites.isPending) return <Spinner />;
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
      onPress={(_ref, item) => void askFavorite(t, queryClient, item)}
      footer={<LoadMore query={favorites} button />}
    />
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
