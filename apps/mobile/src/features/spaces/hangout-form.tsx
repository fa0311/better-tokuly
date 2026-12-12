import { useMutation, useQueryClient } from "@tanstack/react-query";
import { spaces } from "@tokuly/api";
import { rememberHangout, spacesKeys } from "@tokuly/core/spaces";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { SwitchRow } from "#/components/form-rows";
import { Sheet } from "#/components/sheet";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { EmojiPicker } from "#/features/emoji/picker";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { sticker, useTheme } from "#/lib/theme";

const DEFAULT_EMOJI = "🛋️";
const NAME_MAX = 40;

/** Makes a hangout, as the web's `HangoutForm`: a name, one emoji and who may invite. */
export function HangoutForm({ visible, onClose }: { visible: boolean; onClose(): void }) {
  return (
    <Sheet visible={visible} onClose={onClose} testID="hangout-form">
      {/* Mounted on every opening, so it starts empty. */}
      {visible && <Fields onDone={onClose} />}
    </Sheet>
  );
}

function Fields({ onDone }: { onDone(): void }) {
  const { t } = useTranslation("spaces");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState(DEFAULT_EMOJI);
  const [membersCanInvite, setMembersCanInvite] = useState(true);
  const [picking, setPicking] = useState(false);

  const save = useMutation({
    mutationFn: () =>
      asAccount(
        async (account) =>
          (
            await account.api
              .service(spaces.HangoutService)
              .createHangout({ name: name.trim(), emoji, membersCanInvite, inviteeIds: [] })
          ).hangout,
      ),
    onSuccess: (saved) => {
      if (!saved) return;
      // A hangout just made: nothing reads it yet.
      rememberHangout(queryClient, saved);
      void queryClient.invalidateQueries({ queryKey: spacesKeys.hangouts });
      toast.success(t("toast.hangoutCreated"));
      onDone();
      router.push(`/spaces/hangouts/${saved.id}`);
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "spaces" })),
  });

  return (
    <View className="gap-5 px-3 pt-1 pb-2">
      <View className="gap-1">
        <Text className="text-xl font-black text-ink">{t("hangoutForm.createTitle")}</Text>
        <Text className="text-sm text-ink-soft">{t("hangoutForm.body")}</Text>
      </View>
      <View className="flex-row items-end gap-3">
        <Pressable
          testID="hangout-form-emoji"
          accessibilityRole="button"
          accessibilityLabel={t("hangoutForm.emoji")}
          onPress={() => setPicking(true)}
          className="size-12 items-center justify-center rounded-2xl bg-surface"
          style={sticker(colors, "sm")}
        >
          <Text className="text-2xl">{emoji}</Text>
        </Pressable>
        <View className="min-w-0 flex-1">
          <TextField
            testID="hangout-form-name"
            label={t("hangoutForm.name")}
            placeholder={t("hangoutForm.namePlaceholder")}
            value={name}
            maxLength={NAME_MAX}
            onChangeText={setName}
            autoFocus
          />
        </View>
      </View>
      <SwitchRow
        testID="hangout-form-members-can-invite"
        label={t("hangoutForm.membersCanInvite")}
        hint={t("hangoutForm.membersCanInviteHint")}
        value={membersCanInvite}
        onChange={setMembersCanInvite}
      />
      <Button
        testID="hangout-form-create"
        size="lg"
        block
        loading={save.isPending}
        disabled={!name.trim()}
        onPress={() => save.mutate()}
      >
        {t("hangoutForm.create")}
      </Button>
      <EmojiPicker
        visible={picking}
        onClose={() => setPicking(false)}
        onPick={(picked) => {
          setEmoji(picked);
          setPicking(false);
        }}
      />
    </View>
  );
}
