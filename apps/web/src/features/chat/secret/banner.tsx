import { isGroup, isSecret, peerOf } from "@tokuly/core/chat";
import { peopleOf } from "@tokuly/secret-talk/client";
import { Lock } from "lucide-react";
import { useState } from "react";
import { useNameOf } from "#/components/identity";
import { Button } from "#/components/ui/button";
import { useTranslation } from "#/lib/use-translation";
import { useConversationContext } from "../conversation-context";
import { SecretDevicesDialog } from "./devices";
import { secretTalks, useTalkStatus } from "./talk";

/**
 * Over a secret talk: that it is end-to-end encrypted, that this device cannot
 * read what came before it, and how far its keys are, with the way to the devices that read it.
 */
export function SecretBanner() {
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  const { conversation, me } = useConversationContext();
  const [devices, setDevices] = useState(false);
  const status = useTalkStatus(conversation.id);
  if (!isSecret(conversation)) return null;
  const peer = peerOf(conversation, me.id);
  const state =
    status === "pending"
      ? t("secret.waitingAccept", { name: nameOf({ user: peer }) })
      : status === "waiting"
        ? t("secret.waitingKeys")
        : status === "loading"
          ? t("secret.preparing")
          : status === "failed"
            ? t("secret.failed")
            : undefined;
  return (
    <div
      className="flex items-start gap-2.5 border-b-2 border-line bg-surface-2 px-4 py-2 text-xs text-ink-soft"
      data-testid="secret-banner"
      data-status={status}
    >
      <Lock className="mt-0.5 size-4 shrink-0 text-ink" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="font-bold text-ink">
          {t(isGroup(conversation) ? "secret.bannerGroup" : "secret.banner")}
        </p>
        <p>{state ?? t("secret.newDevice")}</p>
      </div>
      {status === "failed" && (
        <Button
          size="sm"
          variant="ghost"
          onClick={() => secretTalks.sync(conversation.id, peopleOf(conversation), me.id)}
        >
          {t("secret.retry")}
        </Button>
      )}
      <Button size="sm" variant="secondary" className="shrink-0" onClick={() => setDevices(true)}>
        {t("secret.devices.open")}
      </Button>
      <SecretDevicesDialog open={devices} onOpenChange={setDevices} />
    </div>
  );
}
