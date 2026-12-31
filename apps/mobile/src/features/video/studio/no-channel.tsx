import type { NumberKind } from "@tokuly/core/video/numbers";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Button } from "#/components/button";
import { EmptyState } from "#/components/page";

/** A page of the studio that needs a channel, for someone without one: where to make it. */
export function NoChannel({
  to,
}: {
  /** What the channel is needed for. */ to: NumberKind | "numbers";
}) {
  const { t } = useTranslation("video");
  return (
    <EmptyState
      emoji="📡"
      title={t("studio.noChannel.title")}
      body={t(`studio.noChannel.${to}`)}
      action={
        <Button testID="no-channel-create" onPress={() => router.push("/studio/channels/new")}>
          {t("studio.welcome.action")}
        </Button>
      }
    />
  );
}
