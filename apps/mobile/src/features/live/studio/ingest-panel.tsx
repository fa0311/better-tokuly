import { useQuery, useQueryClient } from "@tanstack/react-query";
import { live } from "@tokuly/api";
import { liveQueries, storeIngest } from "@tokuly/core/live";
import { RefreshCw } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { ErrorNote, LoadFailed, Skeleton } from "#/components/page";
import { toast } from "#/components/toast";
import { useTheme } from "#/lib/theme";
import { useHiddenFromCapture } from "#/platform/capture";
import { streamClient } from "../data";
import { CopyField, SecretField } from "./secret-field";
import { useWrite } from "./write";

/**
 * What OBS (or any encoder) needs to send this stream: the RTMP server and key, and the SRT and
 * WHIP addresses, as on the web. Whatever contains the key is masked until the owner asks to see
 * it; the key can be replaced, which cuts off whatever sends with the old one. The secrets are in
 * memory only, and only while this is mounted: its screen takes it down when it is left. Meanwhile
 * the screen stays out of screenshots, recordings and the app switcher.
 */
export function IngestPanel({ streamId }: { streamId: string }) {
  const { t } = useTranslation("live");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  useHiddenFromCapture();
  const query = useQuery(liveQueries.ingest(streamClient, streamId));
  const rotate = useWrite(
    `live-key-${streamId}`,
    (account, _asked: undefined) =>
      account.api.service(live.LiveStreamService).rotateStreamKey({ streamId }),
    ({ ingest }) => {
      storeIngest(queryClient, streamId, ingest);
      toast.success(t("ingest.rotated"));
    },
    { once: true, forget: true },
  );
  if (query.isPending)
    return (
      // About as tall as what comes: the page does not jump up under the finger that chose this.
      <View className="gap-5">
        {["server", "key", "srt", "whip", "token", "rotate"].map((row) => (
          <Skeleton key={row} className="h-20 w-full" />
        ))}
      </View>
    );
  if (query.isLoadingError)
    return (
      <LoadFailed
        compact
        testID="ingest-error"
        error={query.error}
        namespace="live"
        retry={() => void query.refetch()}
      />
    );
  const ingest = query.data;
  if (!ingest) return <ErrorNote>{t("ingest.unavailable")}</ErrorNote>;
  return (
    <View testID="ingest-panel" className="gap-4">
      <Text className="text-sm leading-relaxed text-ink-soft">{t("ingest.lead")}</Text>
      <View className="gap-3">
        <Text accessibilityRole="header" className="text-sm font-black text-ink">
          {t("ingest.rtmp")}
        </Text>
        <CopyField
          testID="ingest-server"
          label={t("ingest.rtmpServer")}
          value={ingest.rtmpServerUrl}
        />
        <SecretField
          testID="ingest-key"
          label={t("ingest.streamKey")}
          value={ingest.rtmpStreamKey}
          hint={t("ingest.streamKeyHint")}
        />
      </View>
      <View className="gap-3">
        <Text accessibilityRole="header" className="text-sm font-black text-ink">
          {t("ingest.other")}
        </Text>
        <SecretField testID="ingest-srt" label={t("ingest.srt")} value={ingest.srtUrl} kind="url" />
        <CopyField testID="ingest-whip" label={t("ingest.whip")} value={ingest.whipUrl} />
        <SecretField
          testID="ingest-whip-token"
          label={t("ingest.whipToken")}
          value={ingest.whipBearerToken}
        />
      </View>
      <View className="items-start gap-3 rounded-2xl bg-surface-2 px-4 py-3">
        <Text className="text-sm text-ink-soft">{t("ingest.rotateLead")}</Text>
        <Button
          testID="ingest-rotate"
          variant="secondary"
          size="sm"
          loading={rotate.isPending}
          icon={<RefreshCw size={16} color={colors.ink} />}
          onPress={() =>
            rotate.ask(
              {
                title: t("ingest.rotateTitle"),
                description: t("ingest.rotateBody"),
                confirmLabel: t("ingest.rotate"),
                danger: true,
              },
              undefined,
            )
          }
        >
          {t("ingest.rotate")}
        </Button>
      </View>
    </View>
  );
}
