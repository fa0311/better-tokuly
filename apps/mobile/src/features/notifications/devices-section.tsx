import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { notify, toMillis } from "@tokuly/api";
import { ageOrDay } from "@tokuly/core/format";
import { notifyKeys } from "@tokuly/core/notifications";
import { NOTIFICATIONS_ANSWERS } from "@tokuly/core/notifications/answers";
import { Send, X } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { Held } from "#/components/held";
import { IconButton } from "#/components/icon-button";
import { NotRead, notRead, Section, Spinner } from "#/components/page";
import { useWrite } from "#/features/session/use-write";
import { useNow } from "#/lib/clock";
import i18n from "#/lib/i18n";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { pushClient, usePushStatus } from "./push";

const { PushChannelKind, PushService } = notify;

const CHANNEL_NAMES: Partial<Record<notify.PushChannelKind, string>> = {
  [PushChannelKind.WEB_PUSH]: "Web Push",
  [PushChannelKind.FCM]: "Android",
  [PushChannelKind.APNS]: "iOS",
};

/** Every device of the account that receives pushes, a way to take one off, and a push to try them. */
export function DevicesSection() {
  const { t } = useTranslation(["notifications", "mobile"]);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const now = useNow(60_000);
  // This phone is one of them once its push is on: read again when that changes.
  const status = usePushStatus();
  const devices = useQuery({
    queryKey: [...notifyKeys.devices, status],
    queryFn: async () => (await pushClient().listDevices({})).devices,
    // The ones known so far stay meanwhile: nothing under them moves up and down again.
    placeholderData: keepPreviousData,
  });
  const reread = () => queryClient.invalidateQueries({ queryKey: notifyKeys.devices });
  const test = useWrite({
    scope: "push:test",
    namespace: "notifications",
    once: true,
    send: (account, _asked: undefined) => account.api.service(PushService).sendTestPush({}),
    done: ({ deviceCount }) => {
      say(NOTIFICATIONS_ANSWERS, "push.toast.testSent", { count: deviceCount });
      // A device whose registration turned out to be dead is dropped by the server right after.
      setTimeout(() => void reread(), 3000);
    },
  });
  const remove = useWrite({
    scope: "push:devices",
    namespace: "notifications",
    send: (account, deviceId: string) =>
      account.api.service(PushService).unregisterDevice({ deviceId }),
    done: () => {
      say(NOTIFICATIONS_ANSWERS, "push.toast.deviceRemoved");
      void reread();
    },
  });
  if (notRead(devices))
    return (
      <NotRead
        query={devices}
        namespace="notifications"
        compact
        loading={
          <Held>
            <Spinner />
          </Held>
        }
      />
    );
  const listed = devices.data ?? [];
  return (
    <Section title={t("devices.title")}>
      <View testID="push-devices" className="gap-1 p-4">
        {listed.length === 0 ? (
          <Text className="text-sm text-ink-faint">{t("devices.empty")}</Text>
        ) : (
          listed.map((device) => {
            const name = device.deviceName || t("devices.unnamed");
            const delivered = toMillis(device.lastDeliveredAt);
            return (
              <View key={device.id} className="min-h-12 flex-row items-center gap-2">
                <View className="min-w-0 flex-1">
                  <Text numberOfLines={1} className="font-bold text-ink">
                    {name}
                    {device.current ? ` · ${t("mobile:push.thisPhone")}` : ""}
                  </Text>
                  <Text className="text-xs text-ink-faint">
                    {[
                      CHANNEL_NAMES[device.channel],
                      t("devices.added", {
                        when: ageOrDay(i18n, toMillis(device.createdAt), now),
                      }),
                      delivered
                        ? t("devices.delivered", { when: ageOrDay(i18n, delivered, now) })
                        : t("devices.neverDelivered"),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </Text>
                </View>
                {/* This phone is switched off above. */}
                {!device.current && (
                  <IconButton
                    testID={`push-device-remove-${device.id}`}
                    label={t("devices.remove", { name })}
                    icon={<X size={18} color={colors["ink-soft"]} />}
                    onPress={() =>
                      remove.ask(
                        {
                          title: t("devices.removeTitle", { name }),
                          description: t("devices.removeBody"),
                          confirmLabel: t("devices.removeConfirm"),
                          danger: true,
                        },
                        device.id,
                      )
                    }
                  />
                )}
              </View>
            );
          })
        )}
        <View className="flex-row pt-2">
          <Button
            testID="push-test"
            size="sm"
            variant="secondary"
            icon={<Send size={16} color={colors.ink} />}
            disabled={listed.length === 0}
            loading={test.isPending}
            onPress={() => test.write(undefined)}
          >
            {t("devices.test")}
          </Button>
        </View>
      </View>
    </Section>
  );
}
