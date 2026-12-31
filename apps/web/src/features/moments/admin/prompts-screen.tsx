import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { moments, toDate } from "@tokuly/api";
import { formatDate } from "@tokuly/core/format";
import { Zap } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { ConsolePage, Section } from "#/features/admin/console";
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
  return (
    <ConsolePage title={t("staff.title")} oneColumn>
      <Regions />
    </ConsolePage>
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
    onSettled: () => queryClient.invalidateQueries({ queryKey: REGIONS_KEY }),
  });

  if (notRead(regions)) return <NotRead query={regions} loading={<Skeleton className="h-96" />} />;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-ink-soft">{t("staff.lead")}</p>
      <Section flush title={t("staff.regions")}>
        <ul aria-label={t("staff.regions")} className="divide-y-2 divide-line">
          {regions.data.regions.map((row) => {
            const sentAt = toDate(row.sentAt);
            return (
              <li key={row.region} data-testid="prompt-region" aria-label={placeOf(row.region)}>
                <Row
                  title={placeOf(row.region)}
                  whole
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
                          <span className="ml-2 text-xs text-ink-soft max-sm:ml-0 max-sm:block">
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
      </Section>
      <ConfirmDialog
        open={asking !== undefined}
        onOpenChange={(open) => !open && setAsking(undefined)}
        title={t("staff.confirmTitle", { place: asking ? placeOf(asking.region) : "" })}
        description={t("staff.confirmBody")}
        confirmLabel={t("staff.confirm")}
        send={async () => asking && send.mutateAsync(asking.region)}
      />
    </div>
  );
}
