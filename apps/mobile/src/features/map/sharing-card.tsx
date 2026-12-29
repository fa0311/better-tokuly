import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { Notice } from "#/components/notice";
import { openPermissionSettings } from "#/platform/permissions";
import {
  askAlways,
  confirmStop,
  stopSharing,
  turnOn,
  useSharing,
  useSharingState,
  useUndeliveredBody,
} from "./sharing";

/**
 * A stop is owed from the moment it is sent: the card says it has not
 * reached the server only once it is still owed this long after.
 */
export const STOP_NOTICE_MS = 4_000;

/** `owed`, once it stayed true for `STOP_NOTICE_MS`. */
function useStillOwed(owed: boolean): boolean {
  const [still, setStill] = useState(false);
  useEffect(() => {
    setStill(false);
    if (!owed) return;
    const timer = setTimeout(() => setStill(true), STOP_NOTICE_MS);
    return () => clearTimeout(timer);
  }, [owed]);
  return owed && still;
}

/**
 * Where this device stands with sharing, and the next step: the consent
 * (with what the OS will ask and why), "always" for while the app is closed,
 * the settings app when the permission was refused, and stopping.
 */
export function SharingCard() {
  const { t } = useTranslation("mobile");
  const { t: tm } = useTranslation("map");
  const queryClient = useQueryClient();
  const state = useSharingState();
  const access = useSharing((s) => s.access);
  const stopOwed = useStillOwed(useSharing((s) => s.stopOwed));

  if (state === "loading") return null;
  return (
    <View className="gap-3" testID={`sharing-${state}`}>
      {stopOwed && (
        <Notice
          tone="danger"
          title={tm("sharing.stopFailed.title")}
          action={
            <Button size="sm" variant="secondary" onPress={confirmStop}>
              {tm("sharing.tellAgain")}
            </Button>
          }
        >
          {tm("sharing.stopFailed.body")}
        </Notice>
      )}
      {state === "needsConsent" && (
        <>
          <Heading lead={tm("sharing.needsConsent.body")}>
            {tm("sharing.needsConsent.title")}
          </Heading>
          <Text className="text-xs font-bold text-ink-soft">
            ① {t("sharing.explain.whileUsing")}
          </Text>
          <Text className="text-xs font-bold text-ink-soft">② {t("sharing.explain.always")}</Text>
          <Button testID="sharing-turn-on" block onPress={() => turnOn(queryClient)}>
            {tm("sharing.turnOn")}
          </Button>
        </>
      )}
      {state === "blocked" && (
        <>
          <Heading lead={t("sharing.blocked.body")}>{t("sharing.blocked.title")}</Heading>
          <Button block onPress={() => void openPermissionSettings()}>
            {t("sharing.openSettings")}
          </Button>
        </>
      )}
      {state === "servicesOff" && (
        <Heading lead={t("sharing.servicesOff.body")}>{t("sharing.servicesOff.title")}</Heading>
      )}
      {state === "stopped" && (
        <>
          <Heading lead={tm("sharing.stopped.body")}>{tm("sharing.stopped.title")}</Heading>
          <Button testID="sharing-resume" block onPress={() => turnOn(queryClient)}>
            {tm("sharing.resume")}
          </Button>
        </>
      )}
      {(state === "sharing" || state === "starting" || state === "undelivered") && (
        <>
          {state === "undelivered" ? (
            <Undelivered />
          ) : (
            <Heading
              lead={access?.background ? t("sharing.background") : tm("sharing.sharing.body")}
            >
              {state === "sharing" ? tm("sharing.sharing.title") : tm("sharing.starting.title")}
            </Heading>
          )}
          {access?.approximate && <Notice tone="warn">{t("sharing.approximate")}</Notice>}
          {!access?.background && (
            <View className="gap-1">
              <Button testID="sharing-always" variant="lime" block onPress={askAlways}>
                {t("sharing.alwaysAsk")}
              </Button>
              <Text className="text-center text-[11px] font-bold text-ink-faint">
                {t("sharing.alwaysHint")}
              </Text>
            </View>
          )}
          <Button testID="sharing-stop" variant="ghost" block onPress={stopSharing}>
            {tm("sharing.stop")}
          </Button>
        </>
      )}
    </View>
  );
}

/** Sharing is on, but the server does not get the positions: since when friends see the old one. */
function Undelivered() {
  const { t } = useTranslation("map");
  return <Heading lead={useUndeliveredBody()}>{t("sharing.undelivered.title")}</Heading>;
}
