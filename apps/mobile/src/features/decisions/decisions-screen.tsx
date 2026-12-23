import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { decisionQueries } from "@tokuly/core/decisions";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { Button } from "#/components/button";
import { LoadMore } from "#/components/load-more";
import { EmptyState, NotRead, notRead, Page } from "#/components/page";
import { decisionClient, NS } from "./data";
import { DecisionList } from "./decision-list";
import { DecisionView } from "./decision-view";

/** `/decisions`: what the team decided about the reader, newest first. */
export function DecisionsScreen() {
  const { t } = useTranslation(NS);
  const list = useInfiniteQuery(decisionQueries.list(decisionClient));
  const decisions = list.data?.pages.flatMap((page) => page.decisions) ?? [];
  return (
    <Page testID="decisions" refresh={() => list.refetch()}>
      {notRead(list) ? (
        <NotRead query={list} testID="decisions-failed" />
      ) : decisions.length === 0 ? (
        <EmptyState emoji="🌿" title={t("empty")} body={t("emptyBody")} />
      ) : (
        <>
          <Text className="text-sm leading-5 text-ink-soft">{t("lead")}</Text>
          <DecisionList
            decisions={decisions}
            onOpen={({ id }) => router.push(`/decisions/${id}`)}
          />
          <LoadMore query={list} button />
        </>
      )}
    </Page>
  );
}

/** `/decisions/<id>`: one of them, where its notice leads. */
export function DecisionScreen({ decisionId }: { decisionId: string }) {
  const { t } = useTranslation(NS);
  const detail = useQuery(decisionQueries.one(decisionClient, decisionId));
  return (
    <Page testID="decision-screen" refresh={() => detail.refetch()}>
      {detail.data ? (
        <DecisionView decision={detail.data} />
      ) : notRead(detail) ? (
        <NotRead query={detail} testID="decision-failed" />
      ) : (
        <EmptyState
          emoji="🧭"
          title={t("gone")}
          action={
            <Button testID="decision-to-list" onPress={() => router.replace("/decisions")}>
              {t("toList")}
            </Button>
          }
        />
      )}
    </Page>
  );
}
