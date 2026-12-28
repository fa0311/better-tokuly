import { FlashList } from "@shopify/flash-list";
import type { common, stamp } from "@tokuly/api";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Clock, Heart, Plus, Scissors, Store } from "lucide-react-native";
import { type ReactElement, type ReactNode, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { FlatList, Pressable, Text, useWindowDimensions, View } from "react-native";
import { useDebounce } from "use-debounce";
import { Button } from "#/components/button";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Skeleton } from "#/components/page";
import { SearchField } from "#/components/search-field";
import { Sheet } from "#/components/sheet";
import { mediaUrl } from "#/lib/config";
import { tilesAcross, useLayout } from "#/lib/layout";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { NS, useFavorites, useLibrary, useLibrarySearch, usePack, usePersonal } from "./data";
import { usePersonalStampMaker } from "./personal";
import { StampImage } from "./stamp-image";
import { StampSheet } from "./stamp-sheet";

/** Four in a row on a phone. */
const TILES = { phone: 4, tile: 104 };
const TAB = 44;

type Shelf = "recents" | "favorites" | "personal" | `pack:${string}`;

interface StampPickerProps {
  visible: boolean;
  onPick(stamp: common.StampRef): void;
  onClose(): void;
}

/**
 * Choosing a stamp to send, from the bottom of the screen, as the web's picker: a search over all
 * the person has, the ones used last, the favourites, the person's own (a new one is made here)
 * and each installed pack, in the person's order. A tap picks the stamp and closes the sheet;
 * held, it opens large (`StampSheet`). Nothing of it exists until it first opens: a feed's rows
 * each hold one.
 */
export function StampPicker(props: StampPickerProps) {
  const [opened, setOpened] = useState(props.visible);
  if (props.visible && !opened) setOpened(true);
  return opened ? <Picker {...props} /> : null;
}

function Picker({ visible, onPick, onClose }: StampPickerProps) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const { height } = useWindowDimensions();
  const library = useLibrary(visible);
  const [chosen, setChosen] = useState<Shelf>();
  const [text, setText] = useState("");
  // The request follows the typing a moment later; an emptied field shows the shelves at once.
  const [settled] = useDebounce(text.trim(), 200);
  const query = text.trim() && settled;
  const [detail, setDetail] = useState<stamp.Stamp>();
  const maker = usePersonalStampMaker(() => setChosen("personal"));
  const data = library.data;
  // It starts where there is something to pick: the ones used last, else the first pack.
  const first = data?.recents.length === 0 ? data.installed[0] : undefined;
  const shelf: Shelf = chosen ?? (first ? `pack:${first.id}` : "recents");
  // A second tap before the sheet is gone would send the stamp twice: one pick per opening.
  const picked = useRef(false);
  useEffect(() => {
    if (!visible) return;
    picked.current = false;
    setText("");
    setDetail(undefined);
  }, [visible]);
  const toStore = () => {
    onClose();
    router.push("/stamps");
  };
  const grid = {
    onPress: (ref: common.StampRef) => {
      if (picked.current) return;
      picked.current = true;
      onClose();
      onPick(ref);
    },
    onLongPress: setDetail,
  };

  return (
    <>
      <Sheet visible={visible} onClose={onClose} testID="stamp-picker">
        <View className="-mx-2 flex-shrink" style={{ height: Math.round(height * 0.55) }}>
          <View className="flex-row items-center gap-2 px-3 pb-2">
            <View className="flex-1">
              <SearchField
                testID="stamp-picker-search"
                value={text}
                onChange={setText}
                placeholder={t("picker.search")}
              />
            </View>
            <Pressable
              testID="stamp-picker-store"
              accessibilityRole="button"
              accessibilityLabel={t("picker.store")}
              onPress={toStore}
              className="size-11 items-center justify-center rounded-full bg-brand-soft"
            >
              <Store size={20} color={colors["brand-strong"]} />
            </Pressable>
          </View>
          {query ? (
            <SearchShelf query={query} grid={grid} />
          ) : library.isPending ? (
            <GridSkeleton />
          ) : !data ? (
            <LoadFailed error={library.error} retry={() => void library.refetch()} namespace={NS} />
          ) : (
            <>
              <ShelfTabs packs={data.installed} shelf={shelf} onChange={setChosen} />
              <View className="flex-1">
                <ShelfStamps
                  library={data}
                  shelf={shelf}
                  grid={grid}
                  toStore={toStore}
                  make={maker.open}
                />
              </View>
            </>
          )}
        </View>
      </Sheet>
      {detail?.stampRef && visible && (
        <StampSheet
          stamp={detail.stampRef}
          item={detail}
          onLeave={onClose}
          onClose={() => setDetail(undefined)}
        />
      )}
      {maker.node}
    </>
  );
}

function ShelfTabs({
  packs,
  shelf,
  onChange,
}: {
  packs: stamp.PackSummary[];
  shelf: Shelf;
  onChange(shelf: Shelf): void;
}) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const tab = (value: Shelf, label: string, icon: ReactNode) => (
    <Pressable
      key={value}
      testID={`stamp-shelf-${value}`}
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: shelf === value }}
      onPress={() => onChange(value)}
      style={{ width: TAB, height: TAB }}
      className={`items-center justify-center rounded-2xl ${shelf === value ? "bg-brand-soft" : ""}`}
    >
      {icon}
    </Pressable>
  );
  return (
    <FlatList
      horizontal
      accessibilityRole="tablist"
      accessibilityLabel={t("picker.tabs")}
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="gap-1 px-3 pb-2"
      className="grow-0 border-b border-line"
      data={packs}
      keyExtractor={(pack) => pack.id}
      ListHeaderComponent={
        <View className="flex-row gap-1">
          {tab("recents", t("picker.recents"), <Clock size={22} color={colors.ink} />)}
          {tab("favorites", t("picker.favorites"), <Heart size={22} color={colors.ink} />)}
          {tab("personal", t("picker.personal"), <Scissors size={22} color={colors.ink} />)}
        </View>
      }
      renderItem={({ item: pack }) =>
        tab(
          `pack:${pack.id}`,
          pack.name,
          pack.cover?.url ? (
            <Image
              source={mediaUrl(pack.cover.url)}
              contentFit="contain"
              style={{ width: 32, height: 32 }}
            />
          ) : (
            <Text className="font-black text-ink">{pack.name.slice(0, 1)}</Text>
          ),
        )
      }
    />
  );
}

/** What a tap and a held finger do in every shelf of the picker. */
type GridActions = Pick<StampGridProps, "onPress" | "onLongPress">;

const sendable = (stamps: stamp.Stamp[]) => stamps.filter((item) => item.usable && item.stampRef);

function ShelfStamps({
  library,
  shelf,
  grid,
  toStore,
  make,
}: {
  library: stamp.GetLibraryResponse;
  shelf: Shelf;
  grid: GridActions;
  toStore(): void;
  make(): void;
}) {
  const { t } = useTranslation(NS);
  if (shelf === "favorites") return <FavoriteShelf library={library} grid={grid} />;
  if (shelf === "personal") return <PersonalShelf library={library} grid={grid} make={make} />;
  if (shelf !== "recents")
    return <PackShelf key={shelf} packId={shelf.slice("pack:".length)} grid={grid} />;
  const noPacks = library.installed.length === 0;
  return (
    <StampGrid
      {...grid}
      stamps={sendable(library.recents)}
      empty={
        <EmptyState
          emoji="🕊️"
          title={t("picker.recentsEmpty")}
          body={t(noPacks ? "picker.noPacksBody" : "picker.recentsEmptyBody")}
          action={
            noPacks ? (
              <Button testID="stamp-picker-empty-store" size="sm" onPress={toStore}>
                {t("library.toStore")}
              </Button>
            ) : undefined
          }
        />
      }
    />
  );
}

/** The favourites the library call brought, and the rest page by page when there are more. */
function FavoriteShelf({
  library,
  grid,
}: {
  library: stamp.GetLibraryResponse;
  grid: GridActions;
}) {
  const { t } = useTranslation(NS);
  const all = useFavorites(library.moreFavorites);
  const stamps =
    library.moreFavorites && all.data
      ? all.data.pages.flatMap((page) => page.stamps)
      : library.favorites;
  return (
    <StampGrid
      {...grid}
      stamps={sendable(stamps)}
      onEndReached={() => loadMore(all)}
      footer={library.moreFavorites && all.data ? <LoadMore query={all} /> : undefined}
      empty={
        <EmptyState
          emoji="💗"
          title={t("picker.favoritesEmpty")}
          body={t("picker.favoritesEmptyBody")}
        />
      }
    />
  );
}

/** The person's own stamps, after the tile that makes one. */
function PersonalShelf({
  library,
  grid,
  make,
}: {
  library: stamp.GetLibraryResponse;
  grid: GridActions;
  make(): void;
}) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const all = usePersonal(library.morePersonal);
  return (
    <StampGrid
      {...grid}
      stamps={sendable((library.morePersonal && all.data) || library.personal)}
      lead={
        <Pressable
          testID="stamp-picker-make"
          accessibilityRole="button"
          accessibilityLabel={t("picker.make")}
          onPress={make}
          className="m-1.5 flex-1 items-center justify-center self-stretch rounded-2xl border-2 border-dashed border-line active:bg-surface-2"
        >
          <Plus size={26} color={colors["ink-soft"]} />
        </Pressable>
      }
      empty={
        <EmptyState
          emoji="✂️"
          title={t("picker.personalEmpty")}
          body={t("picker.personalEmptyBody")}
          action={
            <Button
              testID="stamp-picker-make"
              size="sm"
              variant="lime"
              icon={<Plus size={16} color={INK_ON_BRIGHT} />}
              onPress={make}
            >
              {t("picker.make")}
            </Button>
          }
        />
      }
    />
  );
}

function PackShelf({ packId, grid }: { packId: string; grid: GridActions }) {
  const { t } = useTranslation(NS);
  const pack = usePack(packId);
  if (pack.isPending) return <GridSkeleton />;
  if (pack.isLoadingError)
    return <LoadFailed error={pack.error} retry={() => void pack.refetch()} namespace={NS} />;
  return (
    <StampGrid
      {...grid}
      stamps={sendable(pack.data?.stamps ?? [])}
      empty={<EmptyState emoji="🫙" title={t("picker.packEmpty")} />}
    />
  );
}

function SearchShelf({ query, grid }: { query: string; grid: GridActions }) {
  const { t } = useTranslation(NS);
  const found = useLibrarySearch(query);
  if (found.isPending) return <GridSkeleton />;
  if (found.isLoadingError)
    return <LoadFailed error={found.error} retry={() => void found.refetch()} namespace={NS} />;
  return (
    <StampGrid
      {...grid}
      stamps={sendable(found.data?.stamps ?? [])}
      empty={<EmptyState emoji="🔍" title={t("picker.searchEmpty", { query })} />}
    />
  );
}

/** How many stand in a row, and how large each is, in the room the grid has (the panel's, the page's). */
function useCells() {
  const width = useLayout().width - 24;
  const columns = tilesAcross(width, TILES);
  return { columns, cell: Math.floor(width / columns) };
}

/** A grid's first load. */
export function GridSkeleton() {
  const { columns, cell } = useCells();
  return (
    <View className="flex-row flex-wrap px-3 py-2">
      {Array.from({ length: columns * 3 }, (_, index) => (
        <View key={index} style={{ width: cell, height: cell }} className="p-1.5">
          <Skeleton className="h-full w-full rounded-2xl" />
        </View>
      ))}
    </View>
  );
}

interface StampGridProps {
  stamps: stamp.Stamp[];
  /** The stamp tapped, and its row (whether it is a favourite). */
  onPress?(stamp: common.StampRef, item: stamp.Stamp): void;
  onLongPress?(item: stamp.Stamp): void;
  /** What a screen reader says of a tile, when a tap does something else than its name tells. */
  labelOf?(name: string): string;
  /** Drawn on the corner of every tile. */
  mark?: ReactNode;
  /** A tile before the first stamp. */
  lead?: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  /** In the grid's place, under `header`, when there is no stamp. */
  empty?: ReactElement;
  onEndReached?(): void;
}

/** Stamps in rows, as many in each as the room has. */
export function StampGrid({
  stamps,
  onPress,
  onLongPress,
  labelOf,
  mark,
  lead,
  header,
  footer,
  empty,
  onEndReached,
}: StampGridProps) {
  const { t } = useTranslation(NS);
  const { columns, cell } = useCells();
  const tiles: (stamp.Stamp | "lead")[] =
    lead && stamps.length > 0 ? ["lead" as const, ...stamps] : stamps;
  return (
    <FlashList
      data={tiles}
      numColumns={columns}
      keyExtractor={(item, index) => (item === "lead" ? "lead" : (item.stampRef?.id ?? `${index}`))}
      contentContainerClassName="px-3 py-2"
      keyboardShouldPersistTaps="handled"
      onEndReached={onEndReached}
      ListHeaderComponent={header ? <View>{header}</View> : undefined}
      ListFooterComponent={footer ? <View>{footer}</View> : undefined}
      ListEmptyComponent={empty}
      renderItem={({ item }) => {
        if (item === "lead") return <View style={{ width: cell, height: cell }}>{lead}</View>;
        const ref = item.stampRef!;
        const name = ref.name || t("stamp.unnamed");
        return (
          <Pressable
            testID={`stamp-${ref.id}`}
            accessibilityRole={onPress ? "button" : "image"}
            accessibilityLabel={labelOf ? labelOf(name) : name}
            disabled={!onPress}
            onPress={() => onPress?.(ref, item)}
            onLongPress={onLongPress && (() => onLongPress(item))}
            style={{ width: cell, height: cell }}
            className="items-center justify-center rounded-2xl p-1.5 active:bg-surface-2"
          >
            <StampImage stamp={ref} size={cell - 12} />
            {mark}
          </Pressable>
        );
      }}
    />
  );
}
