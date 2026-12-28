import { useQueryClient } from "@tanstack/react-query";
import { emoji } from "@tokuly/api";
import { emojiKeys, shortcode } from "@tokuly/core/emoji";
import { EMOJI_ANSWERS } from "@tokuly/core/emoji/answers";
import { router } from "expo-router";
import { Pencil, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { toast } from "#/components/toast";
import { currentAccount } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { NS } from "./data";

const { EmojiState } = emoji;

const STATES: Partial<Record<emoji.EmojiState, { key: string; box: string; text: string }>> = {
  [EmojiState.PENDING]: { key: "pending", box: "bg-sun", text: "text-[#17122b]" },
  [EmojiState.APPROVED]: { key: "approved", box: "bg-mint", text: "text-[#17122b]" },
  [EmojiState.REJECTED]: { key: "rejected", box: "bg-danger", text: "text-white" },
  [EmojiState.DISABLED]: { key: "disabled", box: "bg-surface-3", text: "text-ink-soft" },
};

/** Where an emoji stands with the moderators, spelled out. */
export function StateChip({ state }: { state: emoji.EmojiState }) {
  const { t } = useTranslation(NS);
  const look = STATES[state];
  if (!look) return null;
  return (
    <View className={`h-6 justify-center rounded-full px-2.5 ${look.box}`}>
      <Text className={`text-xs font-black ${look.text}`}>{t(`state.${look.key}`)}</Text>
    </View>
  );
}

/** What the moderators wrote about it. */
export function ReviewNote({ note }: { note: string }) {
  const { t } = useTranslation(NS);
  return (
    <View className="gap-0.5 self-stretch rounded-2xl bg-surface-2 px-3 py-2">
      <Text className="text-xs font-black text-ink-soft">{t("submissions.note")}</Text>
      <Text className="text-sm text-ink">{note}</Text>
    </View>
  );
}

/** What its author may do while an emoji waits or was declined: change it, or take it back after a question. */
export function OwnerActions({
  detail,
  emojiId,
  name,
  onWithdrawn,
}: {
  detail: emoji.EmojiDetail;
  emojiId: string;
  name: string;
  /** After it is gone (the emoji's own page leaves). */
  onWithdrawn?(): void;
}) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const withdraw = async () => {
    const owner = currentAccount();
    const yes = await confirm({
      title: t("submissions.withdrawTitle", { code: shortcode(name) }),
      description: t("submissions.withdrawBody"),
      confirmLabel: t("submissions.withdraw"),
      danger: true,
    });
    if (!yes) return;
    setBusy(true);
    try {
      const done = await asAccount(
        (account) =>
          account.api.service(emoji.EmojiSubmissionService).withdrawSubmission({ emojiId }),
        owner,
      );
      if (!done) return;
      say(EMOJI_ANSWERS, "submissions.withdrawn");
      onWithdrawn?.();
      void queryClient.invalidateQueries({ queryKey: emojiKeys.submissions });
      void queryClient.invalidateQueries({ queryKey: emojiKeys.submitter });
      queryClient.removeQueries({ queryKey: emojiKeys.detail(emojiId), type: "inactive" });
    } catch (error) {
      toast.error(errorMessage(error, { namespace: NS }));
    } finally {
      setBusy(false);
    }
  };
  return (
    <View className="flex-row flex-wrap gap-2">
      <Button
        testID={`submission-edit-${name}`}
        size="sm"
        variant="secondary"
        icon={<Pencil size={16} color={colors.ink} />}
        onPress={() =>
          router.push({ pathname: "/emoji/submissions/[emojiId]", params: { emojiId } })
        }
      >
        {t(detail.state === EmojiState.REJECTED ? "submissions.fix" : "submissions.edit")}
      </Button>
      <Button
        testID={`submission-withdraw-${name}`}
        size="sm"
        variant="ghost"
        icon={<Trash2 size={16} color={colors.danger} />}
        loading={busy}
        onPress={() => void withdraw()}
      >
        {t("submissions.withdraw")}
      </Button>
    </View>
  );
}
