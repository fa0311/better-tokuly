import { common, notify, toMillis } from "@tokuly/api";
import { ageOrDay } from "@tokuly/core/format";
import { BellOff, BellRing, Monitor, Send, Smartphone, X } from "lucide-react";
import { useState } from "react";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Card, Chip } from "#/components/ui/card";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Held } from "#/components/ui/held";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { cn } from "#/lib/cn";
import i18n from "#/lib/i18n";
import { browserFamily } from "#/lib/permissions";
import { useNow } from "#/lib/use-now";
import { useTranslation } from "#/lib/use-translation";
import { needsHomeScreenInstall } from "../push";
import { type PushStatus, usePush } from "../use-push";

const CHANNEL_NAMES: Record<number, string> = {
  [notify.PushChannelKind.WEB_PUSH]: "Web Push",
  [notify.PushChannelKind.FCM]: "Android",
  [notify.PushChannelKind.APNS]: "iOS",
};

/** Push on this browser (on / off / why not), and every device of the account that receives pushes. */
export function PushCard() {
  const { t } = useTranslation(["notifications", "permissions"]);
  const push = usePush();
  const now = useNow();
  const [removing, setRemoving] = useState<notify.PushDevice | null>(null);
  const on = push.status === "on";
  const failed = push.unread.length > 0;
  const offLead = t(lead(push.blocked ? "denied" : "off"), {
    name: t("permissions:kinds.notifications.name"),
  });

  return (
    <Card>
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "sticker-sm grid size-12 shrink-0 place-items-center rounded-2xl text-[#17122b]",
            on ? "bg-lime" : "bg-surface-3 text-ink",
          )}
        >
          {on ? <BellRing className="size-6" /> : <BellOff className="size-6" />}
        </span>
        <div className="min-w-0 flex-1">
          <Heading>
            <span className="flex flex-wrap items-center gap-2">
              {t("push.title")}
              {push.status === "loading" ? (
                <Chip aria-hidden className="invisible">
                  {t(`push.status.${push.blocked ? "denied" : "off"}`)}
                </Chip>
              ) : (
                <Chip className={cn(on && "bg-lime text-[#17122b]")}>
                  {t(`push.status.${push.status}`)}
                </Chip>
              )}
            </span>
          </Heading>
          {failed ? null : push.status === "loading" ? (
            // The words of the state this is about to become, so the card keeps its height.
            <Skeleton className="mt-1 text-sm leading-relaxed">{offLead}</Skeleton>
          ) : (
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              {t(lead(push.status), { name: t("permissions:kinds.notifications.name") })}
            </p>
          )}
        </div>
      </div>

      {/* A browser that has not refused gets a button once the server has answered. */}
      {push.status === "loading" && !push.blocked && !failed && (
        <Skeleton className="mt-4 h-11 w-40 rounded-full" />
      )}
      {/* Read or not, the card is of another size then. */}
      {push.status === "loading" && !failed && <Held />}
      {failed && (
        <div className="mt-4">
          <NotRead compact query={push.unread} />
        </div>
      )}
      {(push.status === "off" || on) && (
        <div className="mt-4 flex flex-wrap gap-2">
          {on ? (
            <Button
              variant="secondary"
              size="sm"
              loading={push.disable.isPending}
              onClick={() => push.disable.mutate()}
            >
              {t("push.disable")}
            </Button>
          ) : (
            <Button
              icon={<BellRing className="size-4" />}
              loading={push.enable.isPending}
              onClick={() => push.enable.mutate()}
            >
              {t("push.enable")}
            </Button>
          )}
        </div>
      )}

      {/* One state for the card: what is said above is the devices' too, if they are what was not read. */}
      {!(failed && push.devices.isLoadingError) && (
        <div className="mt-5 border-t-2 border-line pt-4">
          <div className="flex items-center gap-2">
            <Heading level={4} className="flex-1">
              {t("devices.title")}
            </Heading>
            <Button
              variant="secondary"
              size="sm"
              icon={<Send className="size-4" />}
              disabled={!push.devices.data?.length}
              loading={push.sendTest.isPending}
              onClick={() => push.sendTest.mutate()}
            >
              {t("devices.test")}
            </Button>
          </div>
          {notRead(push.devices) ? (
            <NotRead compact query={push.devices} loading={<Skeleton className="mt-2 h-14" />} />
          ) : push.devices.data.length === 0 ? (
            // As tall as a device's row, which is what the loading state stood for.
            <p className="mt-2 flex min-h-14 items-center text-sm text-ink-faint">
              {t("devices.empty")}
            </p>
          ) : (
            <ul className="mt-2 flex flex-col">
              {push.devices.data.map((device) => {
                const Icon =
                  device.platform === common.Platform.IOS ||
                  device.platform === common.Platform.ANDROID
                    ? Smartphone
                    : Monitor;
                const delivered = toMillis(device.lastDeliveredAt);
                return (
                  <li key={device.id}>
                    <Row
                      className="px-0"
                      leading={
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-2 text-ink-soft">
                          <Icon className="size-5" />
                        </span>
                      }
                      title={device.deviceName || t("devices.unnamed")}
                      badges={
                        device.current && (
                          <Chip className="shrink-0 bg-brand-soft text-brand-strong">
                            {t("devices.current")}
                          </Chip>
                        )
                      }
                      note={[
                        CHANNEL_NAMES[device.channel],
                        t("devices.added", {
                          when: ageOrDay(i18n, toMillis(device.createdAt), now),
                        }),
                        delivered
                          ? t("devices.delivered", {
                              when: ageOrDay(i18n, delivered, now),
                            })
                          : t("devices.neverDelivered"),
                      ]
                        .filter(Boolean)
                        .join(" ・ ")}
                    >
                      {/* This browser is switched off above, which also drops its subscription. */}
                      {!device.current && (
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="shrink-0 text-ink-soft"
                          aria-label={t("devices.remove", { name: device.deviceName })}
                          onClick={() => setRemoving(device)}
                        >
                          <X className="size-4" />
                        </Button>
                      )}
                    </Row>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={t("devices.removeTitle", { name: removing?.deviceName || t("devices.unnamed") })}
        description={t("devices.removeBody")}
        confirmLabel={t("devices.removeConfirm")}
        danger
        loading={push.removeDevice.isPending}
        onConfirm={() =>
          removing && push.removeDevice.mutate(removing.id, { onSettled: () => setRemoving(null) })
        }
      />
    </Card>
  );
}

/** The explanation under the title, per state. */
function lead(status: Exclude<PushStatus, "loading">): string {
  if (status === "unsupported")
    return needsHomeScreenInstall() ? "push.lead.install" : "push.lead.unsupported";
  // Blocked: the steps of this browser to allow it again.
  if (status === "denied") return `permissions:browser.${browserFamily()}`;
  return `push.lead.${status}`;
}
