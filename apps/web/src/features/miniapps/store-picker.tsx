import { useInfiniteQuery } from "@tanstack/react-query";
import { miniAppQueries } from "@tokuly/core/miniapps";
import { useState } from "react";
import { useDebounce } from "use-debounce";
import { Dialog } from "#/components/ui/dialog";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { SearchField } from "#/components/ui/search-field";
import { Spinner } from "#/components/ui/spinner";
import { useTranslation } from "#/lib/use-translation";
import { type dev, miniAppClient, NS } from "./api";
import { RowContent } from "./parts";

/**
 * The store as a chat's picker: approved mini apps, newest first, searched by
 * name. Picking one hands it to `onPick` (the chat sends its card).
 */
export function MiniAppPicker({
  open,
  onOpenChange,
  onPick,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  onPick(miniApp: dev.MiniApp): void;
}) {
  const { t } = useTranslation(NS);
  const [text, setText] = useState("");
  const [query] = useDebounce(text.trim(), 300);
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setText("");
        onOpenChange(next);
      }}
      title={t("store.title")}
      description={t("store.lead")}
      className="sm:h-[min(40rem,calc(100dvh-4rem))]"
    >
      <SearchField
        value={text}
        onChange={setText}
        maxLength={50}
        placeholder={t("store.search")}
        data-testid="mini-app-search"
      />
      {open && <Results query={query} onPick={onPick} />}
    </Dialog>
  );
}

function Results({ query, onPick }: { query: string; onPick(miniApp: dev.MiniApp): void }) {
  const { t } = useTranslation(NS);
  const results = useInfiniteQuery(miniAppQueries.store(miniAppClient, query));
  const miniApps = results.data?.pages.flatMap((page) => page.miniApps) ?? [];
  if (notRead(results))
    return (
      <NotRead
        compact
        query={results}
        namespace={NS}
        loading={<Spinner className="mx-auto my-8" />}
      />
    );
  if (miniApps.length === 0)
    return (
      <p className="py-8 text-center text-sm font-bold text-ink-soft">
        {query ? t("store.noMatch") : t("store.empty")}
      </p>
    );
  return (
    <ul className="mt-3 flex flex-col gap-1" data-testid="mini-app-store">
      {miniApps.map((miniApp) => (
        <li key={miniApp.appId}>
          <button
            type="button"
            onClick={() => onPick(miniApp)}
            className="flex w-full items-center gap-3 rounded-2xl p-2 text-left hover:bg-surface-2"
            data-testid="mini-app-store-item"
          >
            <RowContent miniApp={miniApp} />
          </button>
        </li>
      ))}
      <LoadMore query={results} />
    </ul>
  );
}
