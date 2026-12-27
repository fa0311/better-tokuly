import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { chat, common, errorReason, identity, toDate } from "@tokuly/api";
import { peerOf } from "@tokuly/core/chat";
import { peopleOf } from "@tokuly/secret-talk/client";
import { talkDevicesQuery } from "@tokuly/secret-talk/devices";
import { Globe, Laptop, MonitorSmartphone, Smartphone } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, useWindowDimensions, View } from "react-native";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { useNameOf } from "#/components/identity";
import { LoadFailed, Spinner } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import i18n from "#/lib/i18n";
import { useTheme } from "#/lib/theme";
import { SafetySection } from "./safety";
import { secretTalks, useTalkDevices } from "./talk";

const secretClient = () => api().service(chat.SecretTalkService);
const accountClient = () => api().service(identity.AccountService);

/** How much of the window's height the sheet takes: its rows arrive in it, it does not grow. */
const SHEET_HEIGHT = 0.6;

function PlatformIcon({ platform }: { platform: common.Platform | undefined }) {
  const { colors } = useTheme();
  const Icon =
    platform === common.Platform.IOS || platform === common.Platform.ANDROID
      ? Smartphone
      : platform === common.Platform.DESKTOP
        ? Laptop
        : Globe;
  return <Icon size={20} color={colors.ink} />;
}

function DeviceRow({
  icon,
  title,
  detail,
  children,
}: {
  icon: ReactNode;
  title: string;
  detail?: string;
  children?: ReactNode;
}) {
  return (
    <View testID="secret-device" className="min-h-14 flex-row items-center gap-3 py-1.5">
      <View className="size-10 items-center justify-center rounded-xl bg-surface-2">{icon}</View>
      <View className="min-w-0 flex-1">
        <Text numberOfLines={1} className="font-bold text-ink">
          {title}
        </Text>
        {detail && <Text className="text-sm text-ink-soft">{detail}</Text>}
      </View>
      {children}
    </View>
  );
}

/**
 * The devices a secret talk is encrypted to, as on the web: the viewer's own by name, each to be
 * signed out, and the other person's by when they came only. Which they are comes from the group's
 * keys on this phone; the server adds the names and dates. Under them, which the web does not have, the
 * number to compare with the other person's phone.
 */
export function SecretDevicesSheet({
  visible,
  conversation,
  myId,
  onClose,
}: {
  visible: boolean;
  conversation: chat.Conversation;
  myId: string;
  onClose(): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const { height } = useWindowDimensions();
  const queryClient = useQueryClient();
  const peer = peerOf(conversation, myId);
  const inGroup = useTalkDevices(conversation.id)?.now ?? [];
  const listed = useQuery({
    ...talkDevicesQuery(secretClient, accountClient, conversation.id, inGroup),
    enabled: visible && inGroup.length > 0,
    placeholderData: keepPreviousData,
  });
  /** The sheet steps aside for the question whether to sign a device out. */
  const [asking, setAsking] = useState(false);
  const nameOfSession = (session: identity.Session | undefined) =>
    session?.client?.deviceName || t("secret.devices.unknown");

  const signOut = useMutation({
    mutationFn: async (session: identity.Session) => {
      try {
        await asAccount((account) =>
          account.api.service(identity.AccountService).revokeSession({ sessionId: session.id }),
        );
      } catch (error) {
        if (errorReason(error) !== "SESSION_NOT_FOUND") throw error;
      }
    },
    onSuccess: () => {
      toast.success(t("secret.devices.removed"));
      // This phone takes it out of the group now, rather than whichever device syncs next.
      secretTalks.sync(conversation.id, peopleOf(conversation), myId);
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "chat" })),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["identity", "sessions"] }),
  });
  const ask = async (session: identity.Session) => {
    setAsking(true);
    const yes = await confirm({
      title: t("secret.devices.removeTitle", { name: nameOfSession(session) }),
      description: t("secret.devices.removeBody"),
      confirmLabel: t("secret.devices.removeConfirm"),
      danger: true,
    });
    setAsking(false);
    if (yes) signOut.mutate(session);
  };

  const since = (deviceId: string) => {
    const date = toDate(listed.data?.since.get(deviceId));
    return date
      ? t("secret.devices.since", {
          date: date.toLocaleDateString(i18n.language, { dateStyle: "medium" }),
        })
      : undefined;
  };
  const own = inGroup.filter((device) => device.userId === myId);
  const theirs = inGroup.filter((device) => device.userId !== myId);
  const heading = "mb-1 text-sm font-black text-ink";

  return (
    <Sheet visible={visible && !asking} onClose={onClose} testID="secret-devices">
      <View style={{ height: height * SHEET_HEIGHT }}>
        <Text accessibilityRole="header" className="px-3 text-lg font-black text-ink">
          {t("secret.devices.title")}
        </Text>
        <Text className="px-3 pt-1 pb-3 text-sm leading-5 text-ink-soft">
          {t("secret.devices.lead")}
        </Text>
        {inGroup.length === 0 ? (
          <Text className="py-4 text-center text-sm text-ink-soft">{t("secret.devices.none")}</Text>
        ) : listed.isLoadingError ? (
          // The number is the phone's own: it can be compared without the server too.
          <ScrollView className="px-3" contentContainerClassName="gap-4 pb-4">
            <LoadFailed
              compact
              error={listed.error}
              namespace="chat"
              retry={() => void listed.refetch()}
            />
            {peer && <SafetySection conversationId={conversation.id} myId={myId} person={peer} />}
          </ScrollView>
        ) : listed.isPending ? (
          <Spinner />
        ) : (
          <ScrollView className="px-3" contentContainerClassName="gap-4 pb-4">
            <View>
              <Text className={heading}>{t("secret.devices.yours")}</Text>
              {own.map((device) => {
                const session = listed.data.own.get(device.deviceId);
                return (
                  <DeviceRow
                    key={device.deviceId}
                    icon={<PlatformIcon platform={session?.client?.platform} />}
                    title={nameOfSession(session)}
                    detail={since(device.deviceId)}
                  >
                    {session?.current ? (
                      <Text className="text-sm font-bold text-ink-soft">
                        {t("secret.devices.current")}
                      </Text>
                    ) : (
                      session && (
                        <Button
                          testID="secret-device-remove"
                          size="sm"
                          variant="secondary"
                          disabled={signOut.isPending}
                          onPress={() => void ask(session)}
                        >
                          {t("secret.devices.remove")}
                        </Button>
                      )
                    )}
                  </DeviceRow>
                );
              })}
            </View>
            <View>
              <Text className={heading}>
                {t("secret.devices.theirs", {
                  name: nameOf({ user: peer }),
                })}
              </Text>
              {theirs.length === 0 ? (
                <Text className="py-2 text-sm text-ink-soft">{t("secret.devices.theirsNone")}</Text>
              ) : (
                theirs.map((device, index) => (
                  <DeviceRow
                    key={device.deviceId}
                    icon={<MonitorSmartphone size={20} color={colors.ink} />}
                    title={t("secret.devices.nth", { n: index + 1 })}
                    detail={since(device.deviceId)}
                  />
                ))
              )}
            </View>
            {peer && <SafetySection conversationId={conversation.id} myId={myId} person={peer} />}
          </ScrollView>
        )}
      </View>
    </Sheet>
  );
}
