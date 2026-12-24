import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { chat, common, errorReason, type identity, toDate } from "@tokuly/api";
import { peerOf } from "@tokuly/core/chat";
import { Globe, Laptop, MonitorSmartphone, Smartphone } from "lucide-react";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { nameOf } from "#/components/identity";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Dialog } from "#/components/ui/dialog";
import { LoadFailed } from "#/components/ui/load-failed";
import { Skeleton } from "#/components/ui/page";
import { accountClient, api } from "#/lib/api";
import i18n from "#/lib/i18n";
import { useTranslation } from "#/lib/use-translation";
import { useConversationContext } from "../conversation-context";
import { errorMessage } from "../errors";
import { membersOf, syncSecretTalk, useTalkDevices } from "./talk";

const secretClient = () => api().service(chat.SecretTalkService);

function PlatformIcon({ platform }: { platform: common.Platform | undefined }) {
  if (platform === common.Platform.IOS || platform === common.Platform.ANDROID)
    return <Smartphone className="size-5" />;
  if (platform === common.Platform.DESKTOP) return <Laptop className="size-5" />;
  return <Globe className="size-5" />;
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
    <li className="flex min-h-14 items-center gap-3 py-1.5" data-testid="secret-device">
      <span
        className="grid size-10 shrink-0 place-items-center rounded-xl border-2 border-line bg-surface-2"
        aria-hidden
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-bold">{title}</span>
        {detail && <span className="block text-sm text-ink-soft">{detail}</span>}
      </span>
      {children}
    </li>
  );
}

/**
 * The devices a secret talk is encrypted to: the viewer's own by name, each to be signed out, and
 * the other person's by when they came only (what somebody signs in with is theirs to know). Which
 * they are comes from the group's keys on this device; the server adds the names and dates.
 */
export function SecretDevicesDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const { conversation, me } = useConversationContext();
  const inGroup = useTalkDevices(conversation.id)?.now ?? [];
  const peer = peerOf(conversation, me.id);
  const listed = useQuery({
    // Asked again when a device comes or goes while it is open, and each time it opens.
    queryKey: [
      "chat",
      "secret-devices",
      conversation.id,
      inGroup.map((device) => device.deviceId).join(),
    ],
    enabled: open,
    staleTime: 0,
    placeholderData: keepPreviousData,
    queryFn: async () => {
      const [group, own, { sessions }] = await Promise.all([
        secretClient().getGroup({ conversationId: conversation.id }),
        secretClient().listDevices({}),
        accountClient().listSessions({}),
      ]);
      return {
        since: new Map(group.devices.map((device) => [device.deviceId, device.createdAt])),
        own: new Map(
          own.devices.map((device) => [
            device.id,
            sessions.find((session) => session.id === device.sessionId),
          ]),
        ),
      };
    },
  });
  // The dialog that asks keeps its words while it closes.
  const [asking, setAsking] = useState<{ session?: identity.Session; open: boolean }>({
    open: false,
  });
  const nameOfSession = (session: identity.Session | undefined) =>
    session?.client?.deviceName || t("secret.devices.unknown");

  const signOut = useMutation({
    mutationFn: async (session: identity.Session) => {
      try {
        await accountClient().revokeSession({ sessionId: session.id });
      } catch (error) {
        if (errorReason(error) !== "SESSION_NOT_FOUND") throw error;
      }
    },
    onSuccess: () => {
      toast.success(t("secret.devices.removed"));
      // This device takes it out of the group now, rather than whichever syncs next.
      syncSecretTalk(conversation.id, membersOf(conversation), me.id);
    },
    onError: (error) => toast.error(errorMessage(error)),
    onSettled: () => {
      setAsking((current) => ({ ...current, open: false }));
      void queryClient.invalidateQueries({ queryKey: ["identity", "sessions"] });
    },
  });

  /** What the server says of this device is still on its way; the rows known already stay. */
  const awaited = (deviceId: string) =>
    listed.isPending || (listed.isPlaceholderData && !listed.data?.since.has(deviceId));
  const since = (deviceId: string) => {
    const date = toDate(listed.data?.since.get(deviceId));
    return date
      ? t("secret.devices.since", {
          date: date.toLocaleDateString(i18n.language, { dateStyle: "medium" }),
        })
      : undefined;
  };
  const own = inGroup.filter((device) => device.userId === me.id);
  const theirs = inGroup.filter((device) => device.userId !== me.id);

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("secret.devices.title")}
        description={t("secret.devices.lead")}
      >
        {inGroup.length === 0 ? (
          <p className="py-4 text-center text-sm text-ink-soft">{t("secret.devices.none")}</p>
        ) : listed.isLoadingError ? (
          <LoadFailed error={listed.error} retry={() => void listed.refetch()} />
        ) : (
          <div className="flex flex-col gap-4">
            <section>
              <h3 className="mb-1 text-sm font-black">{t("secret.devices.yours")}</h3>
              <ul>
                {own.map((device) => {
                  if (awaited(device.deviceId))
                    return <Skeleton key={device.deviceId} className="my-1.5 h-11" />;
                  const session = listed.data?.own.get(device.deviceId);
                  return (
                    <DeviceRow
                      key={device.deviceId}
                      icon={<PlatformIcon platform={session?.client?.platform} />}
                      title={nameOfSession(session)}
                      detail={since(device.deviceId)}
                    >
                      {session?.current ? (
                        <span className="shrink-0 text-sm font-bold text-ink-soft">
                          {t("secret.devices.current")}
                        </span>
                      ) : (
                        session && (
                          <Button
                            size="sm"
                            variant="secondary"
                            className="shrink-0"
                            onClick={() => setAsking({ session, open: true })}
                          >
                            {t("secret.devices.remove")}
                          </Button>
                        )
                      )}
                    </DeviceRow>
                  );
                })}
              </ul>
            </section>
            <section>
              <h3 className="mb-1 text-sm font-black">
                {t("secret.devices.theirs", { name: nameOf({ user: peer }) })}
              </h3>
              {theirs.length === 0 ? (
                <p className="py-2 text-sm text-ink-soft">{t("secret.devices.theirsNone")}</p>
              ) : (
                <ul>
                  {theirs.map((device, index) =>
                    awaited(device.deviceId) ? (
                      <Skeleton key={device.deviceId} className="my-1.5 h-11" />
                    ) : (
                      <DeviceRow
                        key={device.deviceId}
                        icon={<MonitorSmartphone className="size-5" />}
                        title={t("secret.devices.nth", { n: index + 1 })}
                        detail={since(device.deviceId)}
                      />
                    ),
                  )}
                </ul>
              )}
            </section>
          </div>
        )}
      </Dialog>
      <ConfirmDialog
        open={asking.open}
        onOpenChange={(next) => !next && setAsking((current) => ({ ...current, open: false }))}
        title={t("secret.devices.removeTitle", { name: nameOfSession(asking.session) })}
        description={t("secret.devices.removeBody")}
        confirmLabel={t("secret.devices.removeConfirm")}
        danger
        loading={signOut.isPending}
        onConfirm={() => asking.session && signOut.mutate(asking.session)}
      />
    </>
  );
}
