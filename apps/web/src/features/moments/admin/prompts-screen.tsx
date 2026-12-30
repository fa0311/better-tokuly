import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { moments, toDate } from "@tokuly/api";
import { formatDate } from "@tokuly/core/format";
import { Zap } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { useStaffAccess } from "#/features/admin";
import { api } from "#/lib/api";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";

const adminClient = () => api().service(moments.MomentAdminService);
const REGIONS_KEY = ["moments", "admin", "regions"] as const;

/** The places of each region (`rules::BANDS` in the backend), west to east. */
const PLACES: Record<string, string> = {
  "utc-11..-7": "pacific",
  "utc-6..-2": "americas",
  "utc-1..+3": "europe",
  "utc+3:30..+6:30": "southAsia",
  "utc+7..+11": "eastAsia",
  "utc+12..+14": "oceania",
};

/**
 * `/admin/moments`: the six prompt regions with today's day, and the button
 * that sends a region's prompt of today now (once per region and day).
 */
export function PromptsScreen() {
  const { t } = useTranslation("moments");
  const access = useStaffAccess();
  return (
    <Page title={t("staff.title")} width="full">
      {access.admin ? (
        <Regions />
      ) : (
        <EmptyState emoji="🔐" title={t("staff.gate.title")} body={t("staff.gate.body")} />
      )}
    </Page>
  );
}

function Regions() {
  const { t, i18n } = useTranslation("moments");
  const queryClient = useQueryClient();
  const [asking, setAsking] = useState<moments.PromptRegion>();
  const regions = useQuery({
    queryKey: REGIONS_KEY,
    queryFn: () => adminClient().listPromptRegions({}),
  });
  const placeOf = (region: string) =>
    PLACES[region] ? t(`staff.places.${PLACES[region]}`) : region;
  const send = useMutation({
    mutationFn: (region: string) => adminClient().sendPromptNow({ region }),
    onSuccess: (_, region) => toast.success(t("staff.sent", { place: placeOf(region) })),
    onError: (error) => toast.error(errorMessage(error)),
    onSettled: () => {
      setAsking(undefined);
      return queryClient.invalidateQueries({ queryKey: REGIONS_KEY });
    },
  });

  if (notRead(regions)) return <NotRead query={regions} loading={<Skeleton className="h-96" />} />;

  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <p className="text-sm text-ink-soft">{t("staff.lead")}</p>
      <section className="overflow-clip rounded-2xl border-2 border-line bg-surface">
        <div className="border-b-2 border-line px-4 py-2">
          <Heading level={4}>{t("staff.regions")}</Heading>
        </div>
        <ul aria-label={t("staff.regions")} className="divide-y-2 divide-line">
          {regions.data.regions.map((row) => {
            const sentAt = toDate(row.sentAt);
            return (
              <li key={row.region} data-testid="prompt-region" aria-label={placeOf(row.region)}>
                <Row
                  title={placeOf(row.region)}
                  twoLines
                  // On a phone the button goes under the region, whose name needs the width.
                  className={cn(!sentAt && "max-sm:flex-wrap max-sm:pb-3")}
                  note={
                    <span className="font-mono text-xs">
                      {row.region} · {row.date}
                    </span>
                  }
                  trailing={
                    <span className="text-end text-sm font-bold">
                      {sentAt ? (
                        <>
                          {t("staff.sentAt", { at: formatDate(i18n.language, sentAt, "time") })}
                          <span className="ml-2 text-xs text-ink-soft">
                            {t(row.sentBy ? "staff.byStaff" : "staff.byPlanner")}
                          </span>
                        </>
                      ) : (
                        <span className="text-ink-soft">{t("staff.notYet")}</span>
                      )}
                    </span>
                  }
                >
                  {!sentAt && (
                    <div className="max-sm:basis-full max-sm:ps-4">
                      <Button
                        size="sm"
                        icon={<Zap className="size-4" />}
                        onClick={() => setAsking(row)}
                      >
                        {t("staff.sendNow")}
                      </Button>
                    </div>
                  )}
                </Row>
              </li>
            );
          })}
        </ul>
      </section>
      <ConfirmDialog
        open={asking !== undefined}
        onOpenChange={(open) => !open && !send.isPending && setAsking(undefined)}
        title={t("staff.confirmTitle", { place: asking ? placeOf(asking.region) : "" })}
        description={t("staff.confirmBody")}
        confirmLabel={t("staff.confirm")}
        loading={send.isPending}
        onConfirm={() => asking && send.mutate(asking.region)}
      />
    </div>
  );
}
