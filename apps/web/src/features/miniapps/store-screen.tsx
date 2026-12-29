import { useInfiniteQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { miniAppQueries } from "@tokuly/core/miniapps";
import { useEffect, useState } from "react";
import { Heading } from "#/components/ui/block";
import { Held } from "#/components/ui/held";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { SearchField } from "#/components/ui/search-field";
import { useTranslation } from "#/lib/use-translation";
import { type dev, miniAppClient, NS } from "./api";
import { RowContent } from "./parts";

/** `/miniapps`: the mini apps the person uses, then every approved one, newest first, searched by name. */
export function StoreScreen({ query = "" }: { query?: string }) {
  const { t } = useTranslation("common");
  const navigate = useNavigate();
  // The box follows typing at once; the address (and with it the search) a moment later.
  const [text, setText] = useState(query);
  const [followed, setFollowed] = useState(query);
  if (query !== followed) {
    setFollowed(query);
    if (text.trim() !== query) setText(query);
  }
  useEffect(() => {
    const typed = text.trim();
    if (typed === query) return;
    const timer = setTimeout(
      () =>
        void navigate({
          to: "/miniapps",
          search: { q: typed || undefined },
          replace: true,
          resetScroll: false,
        }),
      300,
    );
    return () => clearTimeout(timer);
  }, [text, query, navigate]);

  return (
    <Page title={t("nav.miniApps")} back="/chat">
      <div className="flex flex-col gap-5">
        <SearchField
          value={text}
          onChange={setText}
          maxLength={50}
          placeholder={t("store.search", { ns: NS })}
          data-testid="mini-app-search"
        />
        {!query && <Mine />}
        <All query={query} />
      </div>
    </Page>
  );
}

function Mine() {
  const { t } = useTranslation(NS);
  const mine = useInfiniteQuery(miniAppQueries.mine(miniAppClient));
  // How many there are, if any, nobody knows yet: the store below waits for it.
  if (mine.isPending) return <Held />;
  const miniApps = mine.data?.pages.flatMap((page) => page.miniApps) ?? [];
  if (miniApps.length === 0 && !mine.isLoadingError) return null;
  return (
    <section className="flex flex-col gap-2" data-testid="my-mini-apps">
      <Heading level={3}>{t("store.mine")}</Heading>
      {notRead(mine) ? (
        <NotRead compact query={mine} namespace={NS} />
      ) : (
        <>
          <Rows miniApps={miniApps} />
          <LoadMore query={mine} />
        </>
      )}
    </section>
  );
}

function All({ query }: { query: string }) {
  const { t } = useTranslation(NS);
  const results = useInfiniteQuery(miniAppQueries.store(miniAppClient, query));
  const miniApps = results.data?.pages.flatMap((page) => page.miniApps) ?? [];
  return (
    <section className="flex flex-col gap-2" data-testid="mini-app-store">
      <Heading level={3}>{t("store.all")}</Heading>
      {notRead(results) ? (
        <NotRead query={results} namespace={NS} loading={<Skeleton className="h-96" />} />
      ) : miniApps.length === 0 ? (
        <EmptyState emoji="✨" title={query ? t("store.noMatch") : t("store.empty")} />
      ) : (
        <>
          <Rows miniApps={miniApps} />
          <LoadMore query={results} />
        </>
      )}
    </section>
  );
}

function Rows({ miniApps }: { miniApps: dev.MiniApp[] }) {
  return (
    <ul className="-mx-2 flex flex-col gap-1">
      {miniApps.map((miniApp) => (
        <li key={miniApp.appId}>
          <Link
            to="/miniapps/$appId/about"
            params={{ appId: miniApp.appId }}
            className="flex items-center gap-3 rounded-2xl p-2 hover:bg-surface-2"
            data-testid="mini-app-store-item"
          >
            <RowContent miniApp={miniApp} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
