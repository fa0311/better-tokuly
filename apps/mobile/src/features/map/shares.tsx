import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type geo, toMillis } from "@tokuly/api";
import { COPY_ANSWERS } from "@tokuly/core/copy/answers";
import { compactDuration } from "@tokuly/core/format";
import { createShare, revokeShare, runningShares, SHARE_DURATIONS } from "@tokuly/core/map";
import { MAP_ANSWERS } from "@tokuly/core/map/answers";
import { SHARE_FIELD_OF_REASON, SHARE_LABEL_MAX, shareLabelRule } from "@tokuly/core/map/rules";
import { router } from "expo-router";
import { Copy, Eye, Link2, Send, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { ConfirmDialog } from "#/components/confirm";
import { SentFields, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { IconButton } from "#/components/icon-button";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { FormError } from "#/components/text-field";
import { toast } from "#/components/toast";
import { canCopy, copyAndSay, copyText } from "#/lib/clipboard";
import { webLink } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { locationClient, useLiveShares } from "./data";
import { PanelLoading, PanelSection } from "./panel-parts";
import { useSharingState } from "./sharing";

/** The link on the server this app talks to (the server names its own public address). */
const shareLink = ({ url }: geo.LiveShare) => webLink(url.replace(/^https?:\/\/[^/]+/, ""));

/** Live shares: my position for someone outside Tokuly, by a link, for a set time. */
export function SharesPanel({ now }: { now: number }) {
  const { t, i18n } = useTranslation("map");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const shares = useLiveShares();
  const sharing = useSharingState();
  const [revoking, setRevoking] = useState<geo.LiveShare | null>(null);

  const create = useMutation({
    mutationFn: (value: { seconds: number; label: string }) =>
      createShare(queryClient, locationClient, value),
  });
  const form = useAppForm({
    defaultValues: { seconds: SHARE_DURATIONS[1].seconds as number, label: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        const share = await create.mutateAsync(value);
        // The time stays as chosen for the next one.
        formApi.reset({ ...value, label: "" }, { keepDefaultValues: true });
        const copy = share && canCopy();
        if (copy) await copyText(shareLink(share));
        if (copy) say(COPY_ANSWERS, "map:shares.createdCopied");
        else say(MAP_ANSWERS, "shares.created");
      } catch (error) {
        showRefusal(formApi, error, SHARE_FIELD_OF_REASON, "map");
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const revoke = useMutation({
    mutationFn: (share: geo.LiveShare) => revokeShare(queryClient, locationClient, share.id),
    onSuccess: () => {
      setRevoking(null);
      say(MAP_ANSWERS, "shares.revoked");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "map" })),
  });

  const running = runningShares(shares.data, now);
  // What is not read from the phone yet (`loading`) is not said.
  const shows =
    sharing === "sharing" ||
    sharing === "starting" ||
    sharing === "undelivered" ||
    sharing === "loading";
  return (
    <View testID="shares-panel" className="gap-4">
      <PanelSection title={t("shares.new")}>
        <View className="gap-3 rounded-2xl bg-surface-2 p-3">
          <SentFields sending={submitting} className="gap-3">
            <form.AppField name="seconds">
              {(field) => (
                <field.Field label={t("shares.duration")}>
                  {(seconds: number, change) => (
                    <ChoiceChips
                      testID="share-duration"
                      label={t("shares.duration")}
                      value={seconds}
                      onChange={change}
                      options={SHARE_DURATIONS.map((option) => ({
                        value: option.seconds,
                        label: t(`shares.durations.${option.key}`),
                      }))}
                    />
                  )}
                </field.Field>
              )}
            </form.AppField>
            <form.AppField name="label" validators={{ onChange: shareLabelRule }}>
              {(field) => (
                <field.TextField
                  namespace="map"
                  testID="share-label"
                  label={t("shares.label")}
                  placeholder={t("shares.labelPlaceholder")}
                  maxLength={SHARE_LABEL_MAX}
                />
              )}
            </form.AppField>
          </SentFields>
          <FormError testID="share-not-sharing">{shows ? null : t("shares.notSharing")}</FormError>
          <form.AppForm>
            <form.SubmitButton
              testID="share-create"
              block
              icon={<Link2 size={16} color={colors["on-brand"]} />}
            >
              {t("shares.create")}
            </form.SubmitButton>
          </form.AppForm>
        </View>
      </PanelSection>
      <PanelSection title={t("shares.active")}>
        {notRead(shares) ? (
          <NotRead compact query={shares} namespace="map" loading={<PanelLoading />} />
        ) : running.length === 0 ? (
          <EmptyState
            compact
            emoji="🔗"
            title={t("shares.emptyTitle")}
            body={t("shares.emptyBody")}
          />
        ) : (
          running.map((share) => (
            <View
              key={share.id}
              testID="share-row"
              className="gap-1.5 rounded-2xl bg-surface-2 p-3"
            >
              <Text numberOfLines={1} className="text-sm font-black text-ink">
                {share.label || t("shares.untitled")}
              </Text>
              <View className="flex-row items-center gap-2">
                <Text className="text-xs font-bold text-ink-soft">
                  {t("shares.endsIn", {
                    time: compactDuration(i18n.language, toMillis(share.expiresAt) - now),
                  })}
                </Text>
                <Eye size={12} color={colors["ink-soft"]} />
                <Text className="text-xs font-bold text-ink-soft">
                  {t("shares.views", { count: share.viewCount })}
                </Text>
              </View>
              <Text
                testID="share-url"
                numberOfLines={1}
                className="rounded-lg bg-surface px-2 py-1 text-xs text-ink-soft"
              >
                {shareLink(share)}
              </Text>
              <View className="flex-row flex-wrap items-center gap-2">
                {canCopy() && (
                  <Button
                    testID="share-copy"
                    variant="secondary"
                    icon={<Copy size={14} color={colors.ink} />}
                    onPress={() => void copyAndSay(shareLink(share))}
                  >
                    {t("shares.copy")}
                  </Button>
                )}
                <Button
                  testID="share-send"
                  variant="secondary"
                  icon={<Send size={14} color={colors.ink} />}
                  onPress={() =>
                    router.push({
                      pathname: "/share-chat",
                      params: { url: shareLink(share), title: t("shares.chatTitle") },
                    })
                  }
                >
                  {t("shares.sendInChat")}
                </Button>
                <View className="ml-auto">
                  <IconButton
                    look="bar"
                    testID="share-revoke"
                    label={t("shares.revoke")}
                    icon={<Trash2 size={18} color={colors.danger} />}
                    onPress={() => setRevoking(share)}
                  />
                </View>
              </View>
            </View>
          ))
        )}
      </PanelSection>
      <ConfirmDialog
        testID="share-revoke-confirm"
        open={revoking !== null}
        onOpenChange={(open) => !open && setRevoking(null)}
        title={t("shares.revokeTitle")}
        description={t("shares.revokeBody")}
        confirmLabel={t("shares.revoke")}
        danger
        loading={revoke.isPending}
        onConfirm={() => revoking && revoke.mutate(revoking)}
      />
    </View>
  );
}
