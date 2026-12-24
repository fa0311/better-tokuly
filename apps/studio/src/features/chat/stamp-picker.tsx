import { Popover } from "@base-ui/react/popover";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import type { common, stamp } from "@tokuly/api";
import { imageUrl } from "@tokuly/core/media";
import { stampQueries } from "@tokuly/core/stamps";
import { Clock, ExternalLink, Heart, Scissors, Sticker } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "#/components/button";
import { LoadFailed } from "#/components/load-failed";
import { usePopupRoot } from "#/components/second-window";
import { stampLibraryClient, stampStoreClient } from "#/lib/api";
import { cn } from "#/lib/cn";
import { WEB_URL } from "#/lib/config";
import { openInBrowser } from "#/lib/desktop";

/** The tabs that are not packs; a pack's tab is keyed by its ID. */
const SHELVES = [
  { key: "recents", icon: Clock },
  { key: "favorites", icon: Heart },
  { key: "personal", icon: Scissors },
] as const;

/**
 * The stamps the streamer can send, as the web's picker has them: used lately, favourites, their
 * own, every installed pack, and a search across all of them. Getting and making stamps is the
 * web's.
 */
export function StampPicker({
  disabled,
  onPick,
}: {
  disabled: boolean;
  onPick(stamp: common.StampRef): void;
}) {
  const { t } = useTranslation("live");
  const [open, setOpen] = useState(false);
  const popupRoot = usePopupRoot();
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        aria-label={t("chat.stamp")}
        title={t("chat.stamp")}
        disabled={disabled}
        className="grid size-10 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-surface-2 hover:text-ink disabled:opacity-40"
      >
        <Sticker className="size-5" />
      </Popover.Trigger>
      <Popover.Portal container={popupRoot}>
        <Popover.Positioner side="top" align="end" sideOffset={12} collisionPadding={8}>
          <Popover.Popup
            aria-label={t("stamps:picker.title")}
            className="sticker flex h-96 max-h-[var(--available-height)] w-88 max-w-[calc(100vw-1rem)] flex-col overflow-hidden rounded-card bg-surface text-ink"
            data-testid="stamp-picker"
          >
            <Panel
              onPick={(picked) => {
                setOpen(false);
                onPick(picked);
              }}
            />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

function Panel({ onPick }: { onPick(stamp: common.StampRef): void }) {
  const { t } = useTranslation("stamps");
  // What was sent since the picker was last open belongs in "recently used".
  const library = useQuery({
    ...stampQueries.library(stampLibraryClient),
    refetchOnMount: "always",
  });
  const all = useQuery({
    ...stampQueries.allInstalled(stampLibraryClient),
    enabled: Boolean(library.data?.moreInstalled),
  });
  const packs = all.data ?? library.data?.installed ?? [];
  const [chosen, setChosen] = useState<string>();
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setQuery(text.trim()), 200);
    return () => clearTimeout(timer);
  }, [text]);
  // It opens where there is something to pick, and stays there when the library is read again.
  const start = library.data?.recents.length === 0 && packs[0] ? packs[0].id : "recents";
  const [first, setFirst] = useState<string>();
  if (library.data && first === undefined) setFirst(start);
  const tab = chosen ?? first ?? "recents";
  const tabClass = (value: string) =>
    cn(
      "grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl border-2 [&>svg]:size-5",
      tab === value
        ? "border-ink bg-brand-soft text-brand-strong"
        : "border-transparent text-ink-soft hover:bg-surface-2",
    );
  return (
    <>
      <div className="flex shrink-0 items-center gap-2 px-3 pt-3">
        <input
          type="search"
          className="h-10 min-w-0 flex-1 rounded-full border-2 border-line bg-surface px-4 text-sm font-medium focus:border-brand"
          aria-label={t("picker.search")}
          placeholder={t("picker.search")}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <Button
          variant="ghost"
          size="sm"
          icon={<ExternalLink />}
          onClick={() => void openInBrowser(`${WEB_URL}/stamps`)}
        >
          {t("picker.store")}
        </Button>
      </div>
      <div
        role="tablist"
        aria-label={t("picker.tabs")}
        className="flex shrink-0 gap-1 overflow-x-auto border-b-2 border-line px-3 py-2"
      >
        {SHELVES.map(({ key, icon: Icon }) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={!query && tab === key}
            aria-label={t(`picker.${key}`)}
            title={t(`picker.${key}`)}
            className={tabClass(key)}
            onClick={() => {
              setText("");
              setQuery("");
              setChosen(key);
            }}
          >
            <Icon />
          </button>
        ))}
        {packs.map((pack) => (
          <button
            key={pack.id}
            type="button"
            role="tab"
            aria-selected={!query && tab === pack.id}
            aria-label={pack.name}
            title={pack.name}
            className={tabClass(pack.id)}
            onClick={() => {
              setText("");
              setQuery("");
              setChosen(pack.id);
            }}
          >
            <img
              src={imageUrl(pack.cover, 80) || pack.previews[0]?.imageUrl}
              alt=""
              className="size-8 object-contain"
            />
          </button>
        ))}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {query ? (
          <Found query={query} onPick={onPick} />
        ) : library.isLoadingError ? (
          <LoadFailed query={library} />
        ) : !library.data ? (
          <Waiting />
        ) : tab === "recents" ? (
          <Tiles stamps={library.data.recents} onPick={onPick}>
            <Nothing
              title={t("picker.recentsEmpty")}
              body={packs.length > 0 ? t("picker.recentsEmptyBody") : t("picker.noPacksBody")}
            />
          </Tiles>
        ) : tab === "favorites" ? (
          <Favorites library={library.data} onPick={onPick} />
        ) : tab === "personal" ? (
          <Personal library={library.data} onPick={onPick} />
        ) : (
          <PackStamps packId={tab} onPick={onPick} />
        )}
      </div>
    </>
  );
}

interface ShelfProps {
  onPick(stamp: common.StampRef): void;
}

function Found({ query, onPick }: ShelfProps & { query: string }) {
  const { t } = useTranslation("stamps");
  const found = useQuery(stampQueries.librarySearch(stampLibraryClient, query));
  if (found.isLoadingError) return <LoadFailed query={found} />;
  if (!found.data) return <Waiting />;
  return (
    <Tiles stamps={found.data.stamps} onPick={onPick}>
      <Nothing title={t("picker.searchEmpty", { query })} />
    </Tiles>
  );
}

function PackStamps({ packId, onPick }: ShelfProps & { packId: string }) {
  const { t } = useTranslation("stamps");
  const pack = useQuery(stampQueries.pack(stampStoreClient, packId));
  if (pack.isLoadingError) return <LoadFailed query={pack} />;
  if (!pack.data) return <Waiting />;
  return (
    <Tiles stamps={pack.data.stamps} onPick={onPick}>
      <Nothing title={t("picker.packEmpty")} />
    </Tiles>
  );
}

/** The library brings the first ones; when there are more, they are read page by page. */
function Favorites({ library, onPick }: ShelfProps & { library: stamp.GetLibraryResponse }) {
  const { t } = useTranslation("stamps");
  const more = useInfiniteQuery({
    ...stampQueries.favorites(stampLibraryClient),
    enabled: library.moreFavorites,
  });
  const stamps = more.data?.pages.flatMap((page) => page.stamps) ?? library.favorites;
  return (
    <>
      <Tiles stamps={stamps} onPick={onPick}>
        <Nothing title={t("picker.favoritesEmpty")} />
      </Tiles>
      {more.hasNextPage && (
        <Button
          variant="ghost"
          size="sm"
          className="mx-auto mt-2 flex"
          loading={more.isFetchingNextPage}
          onClick={() => void more.fetchNextPage()}
        >
          {t("common:actions.more")}
        </Button>
      )}
    </>
  );
}

function Personal({ library, onPick }: ShelfProps & { library: stamp.GetLibraryResponse }) {
  const { t } = useTranslation("stamps");
  const all = useQuery({
    ...stampQueries.personal(stampLibraryClient),
    enabled: library.morePersonal,
  });
  return (
    <Tiles stamps={all.data ?? library.personal} onPick={onPick}>
      <Nothing title={t("picker.personalEmpty")} body={t("picker.personalEmptyBody")} />
    </Tiles>
  );
}

const GRID = "grid grid-cols-4 gap-1";

function Tiles({
  stamps,
  onPick,
  children,
}: ShelfProps & {
  stamps: stamp.Stamp[];
  /** What stands there when there are none. */
  children: ReactNode;
}) {
  const { t } = useTranslation("stamps");
  if (stamps.length === 0) return children;
  return (
    <div className={GRID}>
      {stamps.map(
        ({ stampRef, image }) =>
          stampRef && (
            <button
              key={stampRef.id}
              type="button"
              aria-label={stampRef.name || t("stamp.unnamed")}
              title={stampRef.name}
              onClick={() => onPick(stampRef)}
              className="aspect-square rounded-2xl p-1.5 hover:bg-surface-2"
              data-testid="picker-stamp"
            >
              <img
                src={imageUrl(image, 160) || stampRef.imageUrl}
                alt=""
                loading="lazy"
                className="size-full object-contain"
              />
            </button>
          ),
      )}
    </div>
  );
}

function Waiting() {
  return (
    <div className={GRID}>
      {Array.from({ length: 12 }, (_, index) => (
        <div key={index} className="aspect-square animate-pulse rounded-2xl bg-surface-2" />
      ))}
    </div>
  );
}

function Nothing({ title, body }: { title: string; body?: string }) {
  return (
    <div className="grid h-full place-items-center px-4 py-8 text-center">
      <div>
        <p className="font-black">{title}</p>
        {body && <p className="mt-1 text-sm text-ink-soft">{body}</p>}
      </div>
    </div>
  );
}
