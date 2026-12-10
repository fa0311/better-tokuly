import { useNavigate } from "@tanstack/react-router";
import { EmptyState, Page } from "#/components/ui/page";
import { Tabs } from "#/components/ui/tabs";
import { useStaffAccess } from "#/features/admin";
import { useTranslation } from "#/lib/use-translation";
import { ADMIN_TABS, type AdminSearch, type AdminTab } from "./admin-search";
import { AllEmoji } from "./all";
import { Categories } from "./categories";
import { Packs } from "./packs";
import { ReviewQueue, useReviewQueue } from "./queue";
import { TrustedSubmitters } from "./trusted";

/**
 * The staff page for custom emoji, inside the admin console: the review
 * queue, every emoji with its edits, the categories, the trusted
 * submitters, and the import and export of whole sets.
 */
export function AdminScreen({ search }: { search: AdminSearch }) {
  const { t } = useTranslation("emoji");
  const navigate = useNavigate();
  const access = useStaffAccess();
  const tab = search.tab ?? "queue";

  return (
    <Page title={t("admin.title")} width="full">
      {access.moderator ? (
        <Moderation
          tab={tab}
          query={search.q ?? ""}
          onTab={(next) =>
            navigate({
              to: "/admin/emoji",
              search: { tab: next === "queue" ? undefined : next },
              replace: true,
            })
          }
        />
      ) : (
        <EmptyState emoji="🔐" title={t("admin.gateTitle")} body={t("admin.gateBody")} />
      )}
    </Page>
  );
}

function Moderation({
  tab,
  query,
  onTab,
}: {
  tab: AdminTab;
  query: string;
  onTab(tab: AdminTab): void;
}) {
  const { t } = useTranslation("emoji");
  const queue = useReviewQueue();
  const waiting = queue.data?.pages[0]?.pendingCount;
  return (
    <>
      <div>
        <Tabs<AdminTab>
          value={tab}
          onChange={onTab}
          items={ADMIN_TABS.map((value) => ({
            value,
            label: t(`admin.tabs.${value}`),
            badge: value === "queue" ? waiting : undefined,
          }))}
        />
      </div>
      <div className="mt-4">
        {tab === "queue" && <ReviewQueue />}
        {tab === "all" && <AllEmoji initialQuery={query} />}
        {tab === "categories" && <Categories />}
        {tab === "trusted" && <TrustedSubmitters />}
        {tab === "packs" && <Packs />}
      </div>
    </>
  );
}
