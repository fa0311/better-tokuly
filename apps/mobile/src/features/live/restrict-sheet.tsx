import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type common, live } from "@tokuly/api";
import { liveKeys, RESTRICT_DURATIONS, RESTRICT_REASON_LENGTH } from "@tokuly/core/live";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { SwitchRow } from "#/components/form-rows";
import { nameOf } from "#/components/identity";
import { Sheet } from "#/components/sheet";
import { Field, TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { type Account, currentAccount } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";

interface Asked {
  durationSeconds: number;
  reason: string;
  deleteMessages: boolean;
}

/**
 * Times a person out of a channel's chats, or bans them for good. For the streamer and the
 * channel's moderators; mounted for one person, it starts fresh for the next.
 */
export function RestrictSheet({
  channelId,
  user,
  onClose,
}: {
  channelId: string;
  user: common.UserSummary;
  onClose(): void;
}) {
  const { t } = useTranslation("live");
  const queryClient = useQueryClient();
  const [seconds, setSeconds] = useState<number>(600);
  const [reason, setReason] = useState("");
  const [deleteMessages, setDeleteMessages] = useState(false);
  const ban = seconds === 0;
  const mutationKey = [...liveKeys.restrictions(channelId), user.id];
  const restrict = useMutation({
    mutationKey,
    // Offline it fails at once and says so: a ban never waits for the network to be sent later.
    networkMode: "always",
    mutationFn: ({ asked, owner }: { asked: Asked; owner: Account | null }) =>
      asAccount(
        (account) =>
          account.api
            .service(live.LiveChatService)
            .restrictChatUser({ channelId, userId: user.id, ...asked }),
        owner,
      ),
    onSuccess: (answer, { asked }) => {
      onClose();
      if (!answer) return;
      toast.success(
        t(asked.durationSeconds === 0 ? "moderation.banned" : "moderation.timedOut", {
          name: nameOf({ user }),
        }),
      );
      void queryClient.invalidateQueries({ queryKey: liveKeys.restrictions(channelId) });
    },
  });
  const send = () => {
    // A second tap before the button shows it is busy.
    if (queryClient.isMutating({ mutationKey }) > 0) return;
    restrict.mutate({
      asked: { durationSeconds: seconds, reason: reason.trim(), deleteMessages },
      owner: currentAccount(),
    });
  };
  return (
    <Sheet visible onClose={onClose} dismissible={!restrict.isPending} testID="restrict-sheet">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-4 px-2 pt-1 pb-2"
      >
        <View className="gap-1">
          <Text accessibilityRole="header" className="text-center text-base font-black text-ink">
            {t("moderation.restrictTitle", { name: nameOf({ user }) })}
          </Text>
          <Text className="text-center text-sm text-ink-soft">{t("moderation.restrictLead")}</Text>
        </View>
        {/* What the sheet shows while the answer is on its way is what was sent: nothing changes then. */}
        <View pointerEvents={restrict.isPending ? "none" : "auto"} className="gap-4">
          <Field label={t("moderation.durationLabel")}>
            <ChoiceChips
              testID="restrict-for"
              label={t("moderation.durationLabel")}
              value={seconds}
              onChange={setSeconds}
              options={RESTRICT_DURATIONS.map((option) => ({
                value: option.seconds,
                label: t(`moderation.duration.${option.key}`),
              }))}
            />
          </Field>
          <TextField
            testID="restrict-reason"
            editable={!restrict.isPending}
            label={t("moderation.reason")}
            hint={t("moderation.reasonHint")}
            value={reason}
            maxLength={RESTRICT_REASON_LENGTH}
            onChangeText={setReason}
          />
          <View className="overflow-hidden rounded-card bg-surface-2">
            <SwitchRow
              testID="restrict-delete"
              label={t("moderation.deleteMessages")}
              hint={t("moderation.deleteMessagesHint")}
              value={deleteMessages}
              onChange={setDeleteMessages}
            />
          </View>
        </View>
        {restrict.isError && (
          // Above the button, not a toast: one is drawn under an open sheet.
          <Text
            testID="restrict-error"
            accessibilityLiveRegion="polite"
            className="text-center text-sm font-bold text-danger"
          >
            {errorMessage(restrict.error, { namespace: "live" })}
          </Text>
        )}
        <Button
          testID="restrict-send"
          block
          variant="danger"
          loading={restrict.isPending}
          onPress={send}
        >
          {t(ban ? "moderation.ban" : "moderation.timeout")}
        </Button>
      </ScrollView>
    </Sheet>
  );
}
