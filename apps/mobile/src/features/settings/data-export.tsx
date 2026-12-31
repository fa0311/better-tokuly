import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { identity, toDate } from "@tokuly/api";
import { formatDate } from "@tokuly/core/format";
import { byteSize } from "@tokuly/core/format/bytes";
import { ownAccount } from "@tokuly/core/hosts";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { Download, PackageOpen, TriangleAlert } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Linking, Text, View } from "react-native";
import { Button } from "#/components/button";
import { FillsDown, Held } from "#/components/held";
import { Notice } from "#/components/notice";
import { NotRead, notRead, Section, Skeleton, Spinner } from "#/components/page";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { api } from "#/lib/api";
import { mediaUrl } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";

/** How long a finished archive can be downloaded (`DATA_EXPORT_STATE_EXPIRED` after that). */
const LINK_DAYS = 7;

const exportsKey = ["identity", "dataExports"] as const;

const { PENDING, READY, FAILED } = identity.DataExportState;

/** Asks for an archive of everything Tokuly holds about the account, and hands it out when ready. */
export function ExportSection({ me }: { me: identity.Me }) {
  const { t, i18n } = useTranslation("settings");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const exports = useQuery({
    queryKey: exportsKey,
    queryFn: async () => (await api().service(identity.AccountService).listDataExports({})).exports,
    // While one is being put together, look again now and then.
    refetchInterval: (query) => (query.state.data?.[0]?.state === PENDING ? 5000 : false),
  });
  const latest = exports.data?.[0];
  const current = latest && [PENDING, READY, FAILED].includes(latest.state) ? latest : undefined;
  const start = useMutation({
    mutationFn: () =>
      asAccount((account) => account.api.service(identity.AccountService).requestDataExport({})),
    onSuccess: (asked) => {
      if (!asked) return;
      say(SETTINGS_ANSWERS, "data.export.requestedToast");
      return queryClient.invalidateQueries({ queryKey: exportsKey });
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "settings" })),
  });
  const when = (date: Date | undefined) => formatDate(i18n.language, date, "dateTime") ?? "";

  if (exports.isLoadingError)
    return (
      <Section title={t("data.export.title")} lead={t("data.export.lead")}>
        <NotRead
          compact
          testID="export-failed"
          namespace="settings"
          query={exports}
          loading={
            <Held>
              <Spinner />
            </Held>
          }
        />
      </Section>
    );
  const Icon = current?.state === FAILED ? TriangleAlert : PackageOpen;
  const url = current?.state === READY ? mediaUrl(current.downloadUrl) : undefined;
  return (
    <Section title={t("data.export.title")} lead={t("data.export.lead")}>
      <View className="gap-4 p-4">
        <FillsDown>
          {notRead(exports) ? (
            <NotRead
              query={exports}
              loading={
                <Held>
                  <Skeleton className="h-16 w-full" />
                </Held>
              }
            />
          ) : current ? (
            <Notice
              testID="export-state"
              tone={current.state === FAILED ? "danger" : "good"}
              icon={Icon}
              title={
                current.state === READY
                  ? t("data.export.ready")
                  : current.state === FAILED
                    ? t("data.export.failed")
                    : t("data.export.requested", { date: when(toDate(current.requestedAt)) })
              }
            >
              {current.state === READY
                ? t("data.export.readyBody", { date: when(toDate(current.expiresAt)) })
                : current.state === FAILED
                  ? t("data.export.failedBody")
                  : me.email
                    ? t("data.export.requestedBody", { email: ownAccount(me.email) })
                    : t("data.export.requestedNoEmail")}
            </Notice>
          ) : (
            <Text className="text-sm leading-relaxed text-ink-soft">
              {me.email
                ? t("data.export.how", {
                    count: LINK_DAYS,
                    email: ownAccount(me.email),
                    days: LINK_DAYS,
                  })
                : t("data.export.howNoEmail", { count: LINK_DAYS, days: LINK_DAYS })}
            </Text>
          )}
          {current && url && (
            // The phone's browser downloads it: the link carries its own key.
            <Button
              testID="export-download"
              icon={<Download size={18} color={colors["on-brand"]} />}
              onPress={() =>
                void Linking.openURL(url).catch((error) => toast.error(errorMessage(error)))
              }
            >
              {t("data.export.download", { size: byteSize(current.sizeBytes, i18n.language) })}
            </Button>
          )}
          <Button
            testID="export-request"
            variant={current ? "secondary" : "primary"}
            loading={start.isPending}
            disabled={exports.isPending || current?.state === PENDING}
            onPress={() => start.mutate()}
          >
            {current ? t("data.export.again") : t("data.export.request")}
          </Button>
        </FillsDown>
      </View>
    </Section>
  );
}
