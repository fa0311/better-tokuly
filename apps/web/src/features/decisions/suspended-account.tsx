import { useInfiniteQuery } from "@tanstack/react-query";
import type { identity } from "@tokuly/api";
import { decisionQueries, openDecision, suspendedDeletion } from "@tokuly/core/decisions";
import { useState } from "react";
import { AuthLayout } from "#/components/auth-layout";
import { Button } from "#/components/ui/button";
import { Held } from "#/components/ui/held";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Section } from "#/components/ui/row";
import { DeletionCard } from "#/features/settings/your-data/deletion-card";
import { accountClient } from "#/lib/api";
import { useTranslation } from "#/lib/use-translation";
import { decisionClient } from "./api";
import { DecisionRow } from "./decision-row";
import { DecisionView } from "./decision-view";

/**
 * The sign-in screen of a suspended account: why, the appeal, and its deletion. The account is not signed in:
 * `account` is what the refused sign-in answered, and its token reaches nothing else.
 */
export function SuspendedAccount({
  account,
  onBack,
}: {
  account: identity.AccountSuspended;
  onBack(): void;
}) {
  const { appealToken } = account;
  const { t } = useTranslation("decisions");
  const list = useInfiniteQuery({
    ...decisionQueries.list(decisionClient, appealToken),
    // The token goes with the screen, and what it read with it.
    gcTime: 0,
  });
  const decisions = list.data?.pages.flatMap((page) => page.decisions) ?? [];
  const [openId, setOpenId] = useState<string>();
  const { open, others } = openDecision(decisions, openId);

  return (
    <AuthLayout
      title={t("suspended.title")}
      lead={t("suspended.lead")}
      after={<SuspendedDeletion account={account} />}
    >
      <div data-testid="suspended-account" className="flex flex-col gap-6">
        {open ? (
          <DecisionView key={open.id} decision={open} appealToken={appealToken} />
        ) : notRead(list) ? (
          <NotRead query={list} loading={<Held />} namespace="decisions" />
        ) : (
          <p className="text-sm leading-relaxed">{t("suspended.none")}</p>
        )}
        {others.length > 0 && (
          <section className="flex flex-col gap-2">
            <Section as="ul" title={t("suspended.others")}>
              {others.map((decision) => (
                <li key={decision.id}>
                  <DecisionRow decision={decision} onClick={() => setOpenId(decision.id)} />
                </li>
              ))}
            </Section>
            <LoadMore query={list} />
          </section>
        )}
        <Button variant="secondary" block onClick={onBack}>
          {t("suspended.back")}
        </Button>
      </div>
    </AuthLayout>
  );
}

/** The account's deletion, at the end of the page, where its date moves nothing. */
function SuspendedDeletion({ account }: { account: identity.AccountSuspended }) {
  const { t } = useTranslation("decisions");
  const scheduled = useState(account.deletionScheduledAt);
  return (
    <DeletionCard
      className="mt-7"
      deletion={suspendedDeletion(accountClient, account, scheduled, (key, values = {}) =>
        t(`deletion.${key}`, values),
      )}
    />
  );
}
