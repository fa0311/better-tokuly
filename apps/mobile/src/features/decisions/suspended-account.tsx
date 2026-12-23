import { useInfiniteQuery } from "@tanstack/react-query";
import { decisionQueries, isSuspension } from "@tokuly/core/decisions";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { Button } from "#/components/button";
import { LoadMore } from "#/components/load-more";
import { NotRead, notRead, Page } from "#/components/page";
import { decisionClient, NS } from "./data";
import { DecisionList } from "./decision-list";
import { DecisionView } from "./decision-view";

/**
 * In place of the sign-in form for a suspended account: why, and the appeal. The account is not
 * signed in: `appealToken` is what the refused sign-in answered, and reaches nothing else.
 */
export function SuspendedAccount({ appealToken, onBack }: { appealToken: string; onBack(): void }) {
  const { t } = useTranslation(NS);
  const list = useInfiniteQuery({
    ...decisionQueries.list(decisionClient, appealToken),
    // The token goes with the screen, and what it read with it.
    gcTime: 0,
  });
  const decisions = list.data?.pages.flatMap((page) => page.decisions) ?? [];
  const [openId, setOpenId] = useState<string>();
  const open =
    decisions.find((decision) => decision.id === openId) ??
    decisions.find((decision) => isSuspension(decision) && !decision.undone) ??
    decisions[0];
  const others = decisions.filter((decision) => decision !== open);

  return (
    <Page testID="suspended-account">
      <Text accessibilityRole="header" className="text-2xl font-black text-ink">
        {t("suspended.title")}
      </Text>
      <Text className="text-sm leading-5 text-ink-soft">{t("suspended.lead")}</Text>
      {open ? (
        <DecisionView key={open.id} decision={open} appealToken={appealToken} />
      ) : notRead(list) ? (
        <NotRead query={list} namespace={NS} testID="suspended-failed" />
      ) : (
        <Text className="text-sm leading-5 text-ink">{t("suspended.none")}</Text>
      )}
      {others.length > 0 && (
        <DecisionList
          title={t("suspended.others")}
          decisions={others}
          onOpen={({ id }) => setOpenId(id)}
        />
      )}
      {open && <LoadMore query={list} button />}
      <Button testID="suspended-back" variant="secondary" block onPress={onBack}>
        {t("suspended.back")}
      </Button>
    </Page>
  );
}
