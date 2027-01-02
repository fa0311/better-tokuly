import { useInfiniteQuery } from "@tanstack/react-query";
import { identity } from "@tokuly/api";
import { decisionQueries, openDecision, suspendedDeletion } from "@tokuly/core/decisions";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { LoadMore } from "#/components/load-more";
import { NotRead, notRead, Page } from "#/components/page";
import { DeletionSection } from "#/features/settings/deletion";
import { api } from "#/lib/api";
import { decisionClient, NS } from "./data";
import { DecisionList } from "./decision-list";
import { DecisionView } from "./decision-view";

/**
 * In place of the sign-in form for a suspended account: why, the appeal, and its deletion. The account is not
 * signed in: `account` is what the refused sign-in answered, and its token reaches nothing else.
 */
export function SuspendedAccount({
  account,
  onBack,
}: {
  account: identity.AccountSuspended;
  onBack(): void;
}) {
  const { appealToken } = account;
  const { t } = useTranslation(NS);
  const list = useInfiniteQuery({
    ...decisionQueries.list(decisionClient, appealToken),
    // The token goes with the screen, and what it read with it.
    gcTime: 0,
  });
  const decisions = list.data?.pages.flatMap((page) => page.decisions) ?? [];
  const [openId, setOpenId] = useState<string>();
  const { open, others } = openDecision(decisions, openId);

  return (
    <Page testID="suspended-account">
      <Heading level={1}>{t("suspended.title")}</Heading>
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
      <SuspendedDeletion account={account} />
    </Page>
  );
}

/** The account's deletion, at the end of the page, where its date moves nothing. */
function SuspendedDeletion({ account }: { account: identity.AccountSuspended }) {
  const { t } = useTranslation(NS);
  const scheduled = useState(account.deletionScheduledAt);
  return (
    <DeletionSection
      deletion={suspendedDeletion(
        () => api().service(identity.AccountService),
        account,
        scheduled,
        (key, values = {}) => t(`deletion.${key}`, values),
      )}
    />
  );
}
