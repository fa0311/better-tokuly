import { useInfiniteQuery } from "@tanstack/react-query";
import { decisionQueries, isSuspension } from "@tokuly/core/decisions";
import { useState } from "react";
import { AuthLayout } from "#/components/auth-layout";
import { Button } from "#/components/ui/button";
import { Held } from "#/components/ui/held";
import { LoadFailed } from "#/components/ui/load-failed";
import { LoadMore } from "#/components/ui/load-more";
import { useTranslation } from "#/lib/use-translation";
import { decisionClient } from "./api";
import { DecisionRow } from "./decision-row";
import { DecisionView } from "./decision-view";

/**
 * The sign-in screen of a suspended account: why, and the appeal. The account is not signed in:
 * `appealToken` is what the refused sign-in answered, and reaches nothing else.
 */
export function SuspendedAccount({ appealToken, onBack }: { appealToken: string; onBack(): void }) {
  const { t } = useTranslation("decisions");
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
    <AuthLayout title={t("suspended.title")} lead={t("suspended.lead")}>
      <div data-testid="suspended-account" className="flex flex-col gap-6">
        {open ? (
          <DecisionView key={open.id} decision={open} appealToken={appealToken} />
        ) : list.isLoadingError ? (
          <LoadFailed namespace="decisions" error={list.error} retry={() => void list.refetch()} />
        ) : list.isPending ? (
          <Held />
        ) : (
          <p className="text-sm leading-relaxed">{t("suspended.none")}</p>
        )}
        {others.length > 0 && (
          <section aria-label={t("suspended.others")} className="flex flex-col gap-2">
            <h2 className="text-sm font-black">{t("suspended.others")}</h2>
            <ul className="divide-y divide-line overflow-hidden rounded-card border-2 border-line">
              {others.map((decision) => (
                <li key={decision.id}>
                  <button
                    type="button"
                    className="block w-full hover:bg-surface-2"
                    onClick={() => setOpenId(decision.id)}
                  >
                    <DecisionRow decision={decision} />
                  </button>
                </li>
              ))}
            </ul>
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
