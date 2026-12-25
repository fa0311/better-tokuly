import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type geo, toMillis } from "@tokuly/api";
import { createShare, revokeShare, runningShares, SHARE_DURATIONS } from "@tokuly/core/map";
import { SHARE_FIELD_OF_REASON, SHARE_LABEL_MAX, shareLabelRule } from "@tokuly/core/map/rules";
import { Copy, Eye, Link2, Send, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { Choice, ChoiceGroup } from "#/components/ui/choice-chips";
import { ConfirmDialog } from "#/components/ui/confirm";
import { FormError, showRefusal, useAppForm } from "#/components/ui/form";
import { Skeleton } from "#/components/ui/page";
import { ShareToChat } from "#/features/chat";
import { copyText } from "#/lib/clipboard";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { compactDuration } from "#/lib/format";
import { useTranslation } from "#/lib/use-translation";
import { locationClient, useLiveShares, useNow } from "./data";
import { useSharingState } from "./own-location";
import { MapSheet, SheetEmpty, SheetSection } from "./sheet";
import { useMapUi } from "./ui-store";

/** The link as it works from where the app is open (the server names its own public address). */
export function shareLink(share: geo.LiveShare): string {
  try {
    return `${window.location.origin}${new URL(share.url).pathname}`;
  } catch {
    return share.url;
  }
}

/** Live shares: my position for someone outside Tokuly, by link, for a set time. */
export function SharesPanel() {
  const { t } = useTranslation("map");
  const queryClient = useQueryClient();
  const { stack, back, close } = useMapUi();
  const { data: shares, isPending } = useLiveShares();
  const sharing = useSharingState();
  const now = useNow(30_000);
  const [revoking, setRevoking] = useState<geo.LiveShare | null>(null);
  const [sending, setSending] = useState<geo.LiveShare | null>(null);

  const form = useAppForm({
    defaultValues: { seconds: SHARE_DURATIONS[1].seconds as number, label: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        const share = await createShare(queryClient, locationClient, value);
        // The time stays as chosen for the next one.
        formApi.reset({ ...value, label: "" }, { keepDefaultValues: true });
        if (share && (await copyText(shareLink(share)))) toast.success(t("shares.createdCopied"));
        else toast.success(t("shares.created"));
      } catch (error) {
        showRefusal(formApi, error, SHARE_FIELD_OF_REASON, "map");
      }
    },
  });
  const revoke = useMutation({
    mutationFn: (share: geo.LiveShare) => revokeShare(queryClient, locationClient, share.id),
    onSuccess: () => {
      setRevoking(null);
      toast.success(t("shares.revoked"));
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "map" })),
  });

  const active = runningShares(shares, now);
  return (
    <MapSheet
      testId="shares-panel"
      title={t("shares.title")}
      subtitle={t("shares.subtitle")}
      onBack={stack.length > 1 ? back : undefined}
      onClose={close}
    >
      <SheetSection title={t("shares.new")}>
        <form.AppForm>
          <form.Form className="rounded-2xl bg-surface-2 p-3">
            <form.AppField name="seconds">
              {(field) => (
                <field.Control>
                  {(seconds: number, change) => (
                    <ChoiceGroup
                      label={t("shares.duration")}
                      value={seconds}
                      onChange={change}
                      className="grid grid-cols-4 gap-1.5"
                    >
                      {SHARE_DURATIONS.map((option) => (
                        <Choice
                          key={option.key}
                          value={option.seconds}
                          className={cn(
                            "pressable grid h-10 place-items-center rounded-full text-xs font-black",
                            seconds === option.seconds
                              ? "sticker-sm bg-brand text-on-brand"
                              : "bg-surface",
                          )}
                        >
                          {t(`shares.durations.${option.key}`)}
                        </Choice>
                      ))}
                    </ChoiceGroup>
                  )}
                </field.Control>
              )}
            </form.AppField>
            <form.AppField name="label" validators={{ onChange: shareLabelRule }}>
              {(field) => (
                <field.TextField
                  className="mt-3"
                  namespace="map"
                  label={t("shares.label")}
                  placeholder={t("shares.labelPlaceholder")}
                  maxLength={SHARE_LABEL_MAX}
                />
              )}
            </form.AppField>
            <FormError
              error={
                sharing !== "sharing" && sharing !== "starting" && sharing !== "undelivered"
                  ? t("shares.notSharing")
                  : undefined
              }
            />
            <form.SubmitButton className="mt-3" block icon={<Link2 className="size-4" />}>
              {t("shares.create")}
            </form.SubmitButton>
          </form.Form>
        </form.AppForm>
      </SheetSection>

      <SheetSection title={t("shares.active")}>
        {isPending ? (
          <Skeleton className="h-16" />
        ) : active.length === 0 ? (
          <SheetEmpty emoji="🔗" title={t("shares.emptyTitle")} body={t("shares.emptyBody")} />
        ) : (
          <ul className="space-y-2">
            {active.map((share) => (
              <li key={share.id} data-testid="share-row" className="rounded-2xl bg-surface-2 p-3">
                <p className="truncate text-sm font-black">{share.label || t("shares.untitled")}</p>
                <p className="mt-0.5 flex items-center gap-2 text-[11px] font-bold text-ink-soft">
                  <span>
                    {t("shares.endsIn", { time: compactDuration(toMillis(share.expiresAt) - now) })}
                  </span>
                  <span className="flex items-center gap-0.5">
                    <Eye className="size-3" /> {t("shares.views", { count: share.viewCount })}
                  </span>
                </p>
                <p
                  className="mt-1.5 truncate rounded-lg bg-surface px-2 py-1 font-mono text-[11px] text-ink-soft"
                  data-testid="share-url"
                >
                  {shareLink(share)}
                </p>
                <div className="mt-2 flex gap-1.5">
                  <Button
                    size="sm"
                    variant="secondary"
                    icon={<Copy className="size-3.5" />}
                    onClick={async () =>
                      toast.success(
                        (await copyText(shareLink(share))) ? t("shares.copied") : shareLink(share),
                      )
                    }
                  >
                    {t("shares.copy")}
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    icon={<Send className="size-3.5" />}
                    onClick={() => setSending(share)}
                  >
                    {t("shares.sendInChat")}
                  </Button>
                  <span className="flex-1" />
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={t("shares.revoke")}
                    title={t("shares.revoke")}
                    onClick={() => setRevoking(share)}
                  >
                    <Trash2 className="size-4 text-danger" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </SheetSection>

      <ConfirmDialog
        open={revoking !== null}
        onOpenChange={(open) => !open && setRevoking(null)}
        title={t("shares.revokeTitle")}
        description={t("shares.revokeBody")}
        confirmLabel={t("shares.revoke")}
        danger
        loading={revoke.isPending}
        onConfirm={() => revoking && revoke.mutate(revoking)}
      />
      {sending && (
        <ShareToChat
          open
          onOpenChange={(open) => !open && setSending(null)}
          share={{ url: shareLink(sending) }}
          title={t("shares.chatTitle")}
        />
      )}
    </MapSheet>
  );
}
