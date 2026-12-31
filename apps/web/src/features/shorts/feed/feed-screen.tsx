import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { forAdults, type shorts } from "@tokuly/api";
import { type FirstRead, unreadBecause } from "@tokuly/core/query";
import {
  type FeedContext,
  type LoadedPage,
  pageOf,
  playbackSource,
  slidesOf,
} from "@tokuly/core/shorts";
import { Bookmark, Clapperboard, Hash, LayoutGrid, Volume2, VolumeX } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { AdultsRating } from "#/components/adults-rating";
import { SectionSwitcher } from "#/components/section-switcher";
import { Button } from "#/components/ui/button";
import { Menu } from "#/components/ui/menu";
import { OfflineLine } from "#/components/ui/offline-line";
import { BackButton, HeaderButton } from "#/components/ui/page";
import { Spinner } from "#/components/ui/spinner";
import { TryAgain } from "#/components/ui/try-again";
import { useNothing } from "#/features/create/nothing";
import { cn } from "#/lib/cn";
import { useErrorWords } from "#/lib/errors";
import { useMediaQuery } from "#/lib/media-query";
import { useHeadOfPage } from "#/lib/under-bar";
import { useSaid } from "#/lib/use-said";
import { useTranslation } from "#/lib/use-translation";
import { useHideTabBar } from "#/stores/shell";
import { useShort } from "../api";
import { listQuery } from "../lists";
import { FEED_TABS, type FeedSearch, type FeedTab } from "./feed-search";
import { ShortPager } from "./pager";
import { positions, windows } from "./places";
import { setFeedMuted, useFeedSound } from "./use-short-video";
import { type FeedWindow, moveWindow } from "./window";

/** A link that looks like the lime button, on the dark message slides. */
const pill =
  "pressable sticker inline-flex h-11 items-center gap-2 rounded-full bg-lime px-5 text-[15px] font-bold text-[#17122b]";

/** The sound switch of the feed: one setting for every short, remembered. */
function MuteButton() {
  const { t } = useTranslation("shorts");
  const muted = useFeedSound((sound) => sound.muted || sound.blocked);
  return (
    <HeaderButton
      tone="media"
      className="pointer-events-auto"
      label={muted ? t("player.unmute") : t("player.mute")}
      aria-pressed={muted}
      data-testid="short-mute"
      onClick={() => setFeedMuted(!muted)}
    >
      {muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
    </HeaderButton>
  );
}

/**
 * The frame of a swipe feed: black to the edges on a phone, a 9:16 stage next to the rail on wide
 * screens. The feed itself is a page of みる, so the tab bar stays and the stage ends above it
 * (`tabBar`); a short opened from somewhere else takes the whole height and leads back.
 */
function Stage({
  bar,
  navigation,
  tabBar = false,
  children,
}: {
  bar: ReactNode;
  navigation?: ReactNode;
  tabBar?: boolean;
  children: ReactNode;
}) {
  useHideTabBar(!tabBar);
  // On a phone what a short is, and whose, is at the foot of the screen; elsewhere the stage leaves room beside it.
  const phone = useMediaQuery("(max-width: 767px)");
  const head = useHeadOfPage<HTMLDivElement>();
  return (
    <div
      className={cn(
        "flex h-full justify-center bg-black md:bg-bg md:py-4",
        // The room the tab bar takes on a phone (`AppShell`).
        tabBar && "pb-[calc(max(env(safe-area-inset-bottom),0.75rem)+4rem)] md:pb-4",
      )}
    >
      <div
        data-testid="short-stage"
        className="relative h-full w-full [container:stage/size] md:aspect-[9/16] md:w-auto md:max-w-[calc(100%-10rem)] md:min-w-[min(24rem,calc(100%-10rem))]"
      >
        <div
          className={cn(
            "absolute inset-0",
            // Where the bar ends: what a short shows has its place under it. Its padding and its rows of 44 px, 8 px apart.
            navigation
              ? "[--under-bar:calc(env(safe-area-inset-top)+10.125rem)] low-stage:[--under-bar:calc(env(safe-area-inset-top)+6.875rem)]"
              : "[--under-bar:calc(env(safe-area-inset-top)+6.875rem)] low-stage:[--under-bar:calc(env(safe-area-inset-top)+3.625rem)]",
          )}
        >
          {children}
          <div
            data-stage-bar
            className="pointer-events-none absolute inset-x-0 top-0 z-10 scrim-top px-2 pt-[calc(env(safe-area-inset-top)+0.625rem)] pb-8 low-stage:pb-2 md:rounded-t-[2rem]"
          >
            {navigation && <div className="mb-2 flex justify-center">{navigation}</div>}
            <div
              ref={phone ? head : undefined}
              className="flex flex-wrap items-center gap-x-1.5 gap-y-2"
            >
              {/* A row of its own, with the sound at the end of the next; on a low stage both are one. */}
              <div className="flex min-w-0 basis-full items-center gap-1.5 low-stage:flex-1 low-stage:basis-0">
                {bar}
              </div>
              <span className="min-w-0 flex-1 ps-2 low-stage:order-last low-stage:basis-full">
                <OfflineLine className="text-white" />
              </span>
              <MuteButton />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** `/shorts`: the three feeds, one swipe apart. */
export function FeedScreen({
  search,
  onSearchChange,
}: {
  search: FeedSearch;
  onSearchChange(next: FeedSearch): void;
}) {
  const { t } = useTranslation("shorts");
  const navigate = useNavigate();
  const tab: FeedTab = search.tab ?? "forYou";
  return (
    <Stage
      tabBar
      navigation={<SectionSwitcher parent="watch" onMedia />}
      bar={
        <>
          <BaseTabs.Root
            value={tab}
            onValueChange={(next, details) =>
              details.reason === "none" && onSearchChange(next === "forYou" ? {} : { tab: next })
            }
            className="contents"
          >
            <BaseTabs.List className="pointer-events-auto flex min-w-0 flex-1 justify-center">
              {FEED_TABS.map((value) => (
                <BaseTabs.Tab
                  key={value}
                  value={value}
                  className="group relative h-10 shrink-0 px-2 text-[15px] font-black text-white/85 outline-none focus-visible:underline data-[active]:text-white"
                >
                  {t(`tabs.${value}`)}
                  <span className="absolute inset-x-3 bottom-1 hidden h-[3px] rounded-full bg-white group-data-[active]:block" />
                </BaseTabs.Tab>
              ))}
            </BaseTabs.List>
          </BaseTabs.Root>
          <Menu
            title={t("bar.more")}
            trigger={
              <HeaderButton tone="media" className="pointer-events-auto" label={t("bar.more")}>
                <LayoutGrid className="size-5" />
              </HeaderButton>
            }
            actions={[
              {
                label: t("bar.saved"),
                icon: <Bookmark />,
                onSelect: () => void navigate({ to: "/shorts/saved" }),
              },
              {
                label: t("bar.mine"),
                icon: <Clapperboard />,
                onSelect: () => void navigate({ to: "/shorts/studio" }),
              },
              {
                label: t("bar.tags"),
                icon: <Hash />,
                onSelect: () => void navigate({ to: "/shorts/tags" }),
              },
            ]}
          />
        </>
      }
    >
      <Feed key={tab} context={{ kind: tab }} />
    </Stage>
  );
}

/** `/shorts/<id>`: the swipe feed opened on one short, inside the list it was tapped in. */
export function ShortScreen({ shortId, context }: { shortId: string; context: FeedContext }) {
  const { t } = useTranslation("shorts");
  const title =
    context.kind === "channel"
      ? `@${context.key}`
      : context.kind === "hashtag"
        ? `#${context.key}`
        : t(`bar.title.${context.kind}`);
  return (
    <Stage
      bar={
        <>
          <BackButton tone="media" className="pointer-events-auto" to={{ fallback: "/shorts" }} />
          <h1 className="min-w-0 flex-1 truncate text-center text-[15px] font-black text-white">
            {title}
          </h1>
          <HeaderButton
            tone="media"
            className="pointer-events-auto"
            label={t("bar.feed")}
            to="/shorts"
          >
            <LayoutGrid className="size-5" />
          </HeaderButton>
        </>
      }
    >
      <Feed key={shortId} context={context} startId={shortId} />
    </Stage>
  );
}

function Message({
  emoji,
  title,
  body,
  children,
  "data-testid": testId,
}: {
  emoji: string;
  title: string;
  body?: string;
  children?: ReactNode;
  "data-testid"?: string;
}) {
  return (
    <div
      data-testid={testId}
      className="flex size-full flex-col items-center justify-center gap-2 bg-[#17122b] px-8 text-center text-white md:rounded-[2rem]"
    >
      <div className="animate-float text-6xl" aria-hidden>
        {emoji}
      </div>
      <p className="mt-2 text-lg font-black">{title}</p>
      {body && <p className="max-w-xs text-sm leading-relaxed text-white/75">{body}</p>}
      {children && <div className="mt-3 flex flex-col items-center gap-2">{children}</div>}
    </div>
  );
}

const Loading = () => (
  <div className="grid size-full place-items-center bg-[#17122b] md:rounded-[2rem]">
    <Spinner className="size-9 text-white/80" />
  </div>
);

function Failed({ read }: { read: Pick<FirstRead, "error" | "isFetching" | "refetch"> }) {
  const { error } = read;
  const { t } = useTranslation("shorts");
  const errorWords = useErrorWords();
  const offline = useSaid(error, errorWords.offline(error));
  return (
    <Message
      emoji={offline ? "📡" : "😵‍💫"}
      title={errorWords.message(error, { namespace: "shorts", offline })}
      body={offline ? t("common:state.offlineBody") : undefined}
    >
      <TryAgain reads={[read]}>{t("feed.retry")}</TryAgain>
    </Message>
  );
}

/** Loads a feed's list (and the short to open on) and hands both to the pager once it knows where to start. */
function Feed({ context, startId }: { context: FeedContext; startId?: string }) {
  const { t } = useTranslation("shorts");
  const errorWords = useErrorWords();
  const canSkipSeen = context.kind === "following" || context.kind === "friends";
  const [skipSeen, setSkipSeen] = useState(canSkipSeen);
  const options = listQuery(context, { skipSeen }, startId);
  const query = useInfiniteQuery(options);
  const start = useShort(startId);
  const positionKey = JSON.stringify(options.queryKey);

  if (startId && start.isPending) return <Loading />;
  if (startId && forAdults(start.error)) {
    return (
      <Message emoji="🔞" title={errorWords.message(start.error, { namespace: "shorts" })}>
        <AdultsRating on />
        <Link to="/shorts" className={pill}>
          {t("feed.toForYou")}
        </Link>
      </Message>
    );
  }
  if (startId && unreadBecause(start) === "failed") {
    return <Failed read={start} />;
  }
  if (startId && !start.data) {
    return (
      <Message
        data-testid="gone"
        emoji="🫥"
        title={t("common:state.gone")}
        body={t("common:state.goneBody")}
      >
        <Link to="/shorts" className={pill}>
          {t("feed.toForYou")}
        </Link>
      </Message>
    );
  }
  // Opened by its link, the short plays at once and the feed behind it may still be loading.
  if (query.isPending && !(start.data && context.kind === "link")) return <Loading />;
  if (query.isLoadingError && !start.data) {
    return <Failed read={query} />;
  }
  return (
    <>
      <AdultsRating on={start.data?.adultsOnly} />
      <ReadyFeed
        key={positionKey}
        context={context}
        start={start.data}
        positionKey={positionKey}
        pages={(query.data?.pages ?? []).map((page, index) => ({
          param: query.data?.pageParams[index] as string,
          entries: page.entries,
        }))}
        hasMore={query.hasNextPage}
        loadingMore={query.isFetchingNextPage || query.isPending}
        loadMore={() => void query.fetchNextPage()}
        hasEarlier={query.hasPreviousPage}
        loadingEarlier={query.isFetchingPreviousPage}
        loadEarlier={() => void query.fetchPreviousPage()}
        skipSeen={skipSeen}
        onShowSeen={canSkipSeen ? () => setSkipSeen(false) : undefined}
      />
    </>
  );
}

function ReadyFeed({
  context,
  start,
  positionKey,
  pages,
  hasMore,
  loadingMore,
  loadMore,
  hasEarlier,
  loadingEarlier,
  loadEarlier,
  skipSeen,
  onShowSeen,
}: {
  context: FeedContext;
  start?: shorts.Short;
  positionKey: string;
  pages: LoadedPage[];
  hasMore: boolean;
  loadingMore: boolean;
  loadMore(): void;
  hasEarlier: boolean;
  loadingEarlier: boolean;
  loadEarlier(): void;
  skipSeen: boolean;
  onShowSeen?: () => void;
}) {
  const { t } = useTranslation("shorts");
  const queryClient = useQueryClient();
  // Decided once, when the feed opens: a list that moved under the viewer would be a different feed. In the
  // list it was tapped in, the opened short keeps its place (and what comes before it); otherwise it leads.
  const [leads] = useState(
    () => start !== undefined && (context.kind === "link" || pageOf(pages, start.id) === undefined),
  );
  const [own, setOwn] = useState<string>();
  const found = own ?? (leads && start ? pageOf(pages, start.id) : undefined);
  if (found !== own) setOwn(found);
  const loaded = slidesOf(
    pages,
    // Marked "not interested", it is in no list any more, and leads none.
    leads && start && !start.viewer?.notInterested ? { short: start, own: found } : undefined,
  );
  const slides = loaded.flatMap((page) => page.slides);
  // Where the loaded pages sit in the whole feed: they move on as pages far behind are let go.
  const inWindow = loaded.map((page) => ({ param: page.param, length: page.slides.length }));
  const [feedWindow, setFeedWindow] = useState<FeedWindow>(() => {
    const kept = leads ? undefined : windows.get(positionKey);
    return kept && kept.pages[0]?.param === inWindow[0]?.param
      ? kept
      : { pages: inWindow, offset: 0 };
  });
  const moved = moveWindow(feedWindow, inWindow);
  if (moved !== feedWindow) setFeedWindow(moved);
  const { offset } = moved;
  useEffect(() => {
    if (!leads) windows.set(positionKey, feedWindow);
  }, [leads, positionKey, feedWindow]);

  const [startIndex] = useState(() => {
    if (leads) return 0;
    if (start) return offset + slides.findIndex(({ entry }) => entry.short.id === start.id);
    const remembered = positions.get(positionKey) ?? 0;
    return Math.min(Math.max(remembered, offset), offset + Math.max(0, slides.length - 1));
  });
  const [current, setCurrent] = useState(startIndex);

  useEffect(() => {
    if (!start) positions.set(positionKey, current);
  }, [start, positionKey, current]);

  // The next page is asked for a few shorts before the end, so the swipe never waits; the same going back.
  const nearEnd = current >= offset + slides.length - 3;
  useEffect(() => {
    if (nearEnd && hasMore && !loadingMore) loadMore();
  }, [nearEnd, hasMore, loadingMore, loadMore]);
  const nearStart = current < offset + 2;
  useEffect(() => {
    if (nearStart && hasEarlier && !loadingEarlier && !loadingMore) loadEarlier();
  }, [nearStart, hasEarlier, loadingEarlier, loadingMore, loadEarlier]);

  const toForYou = (
    <Link to="/shorts" className={pill}>
      {t("feed.toForYou")}
    </Link>
  );
  const none = useNothing({ of: "shorts" }, { variant: "lime" });
  const noFriends = useNothing({ of: "friendsShorts" }, { variant: "lime" });
  const end =
    hasMore || loadingMore ? (
      <Loading />
    ) : skipSeen && onShowSeen ? (
      <Message emoji="✨" title={t("feed.caughtUp")} body={t("feed.caughtUpBody")}>
        <Button variant="lime" onClick={onShowSeen}>
          {t("feed.showSeen")}
        </Button>
        {toForYou}
      </Message>
    ) : slides.length === 0 && offset === 0 ? (
      context.kind === "following" ? (
        <Message emoji="📡" title={t("feed.emptyFollowing")} body={t("feed.emptyFollowingBody")}>
          {toForYou}
        </Message>
      ) : context.kind === "friends" ? (
        <Message emoji={noFriends.emoji} title={noFriends.title} body={noFriends.body}>
          {noFriends.button}
          {toForYou}
        </Message>
      ) : (
        <Message emoji={none.emoji} title={none.title} body={none.body}>
          {none.button}
        </Message>
      )
    ) : context.kind === "forYou" || context.kind === "link" ? (
      <Message emoji="🎉" title={t("feed.end")} body={t("feed.endBody")}>
        <Button
          variant="lime"
          onClick={() => {
            positions.delete(positionKey);
            void queryClient.resetQueries({ queryKey: listQuery({ kind: "forYou" }).queryKey });
          }}
        >
          {t("feed.again")}
        </Button>
      </Message>
    ) : (
      <Message emoji="🎉" title={t("feed.end")}>
        {toForYou}
      </Message>
    );

  return (
    <ShortPager
      slides={slides}
      offset={offset}
      source={playbackSource(context)}
      startIndex={startIndex}
      onIndexChange={setCurrent}
      end={end}
    />
  );
}
