import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { decisionQueries } from "@tokuly/core/decisions";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Page } from "#/components/ui/page";
import { PaneSpinner } from "#/components/ui/spinner";
import { useTranslation } from "#/lib/use-translation";
import { decisionClient } from "./api";
import { DecisionRow } from "./decision-row";
import { DecisionView } from "./decision-view";

/** `/decisions`: what the team decided about the reader, newest first. */
export function DecisionsScreen() {
  const { t } = useTranslation("decisions");
  const list = useInfiniteQuery(decisionQueries.list(decisionClient));
  const decisions = list.data?.pages.flatMap((page) => page.decisions) ?? [];
  return (
    <Page title={t("title")} back={{ fallback: "/settings/group/about" }}>
      {notRead(list) ? (
        <NotRead query={list} loading={<PaneSpinner />} />
      ) : decisions.length === 0 ? (
        <EmptyState emoji="🌿" title={t("empty")} body={t("emptyBody")} />
      ) : (
        <>
          <p className="mb-4 text-sm leading-relaxed text-ink-soft">{t("lead")}</p>
          <ul className="divide-y divide-line overflow-hidden rounded-card border-2 border-line bg-surface">
            {decisions.map((decision) => (
              <li key={decision.id}>
                <Link
                  to="/decisions/$decisionId"
                  params={{ decisionId: decision.id }}
                  className="block hover:bg-surface-2"
                >
                  <DecisionRow decision={decision} />
                </Link>
              </li>
            ))}
          </ul>
          <LoadMore query={list} />
        </>
      )}
    </Page>
  );
}

/** `/decisions/:decisionId`: one of them, where its notice leads. */
export function DecisionScreen({ decisionId }: { decisionId: string }) {
  const { t } = useTranslation("decisions");
  const detail = useQuery(decisionQueries.one(decisionClient, decisionId));
  return (
    <Page title={t("title")} back={{ fallback: "/decisions" }}>
      {notRead(detail) || !detail.data ? (
        <NotRead
          query={detail}
          loading={<PaneSpinner />}
          gone={
            <Link
              to="/decisions"
              className="pressable sticker inline-flex h-11 items-center rounded-full bg-brand px-5 font-bold text-on-brand"
            >
              {t("toList")}
            </Link>
          }
        />
      ) : (
        <DecisionView decision={detail.data} />
      )}
    </Page>
  );
}
