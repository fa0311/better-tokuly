import { useMutation, useQueryClient } from "@tanstack/react-query";
import { spaces } from "@tokuly/api";
import { answerHangout, rememberHangout, spacesKeys } from "@tokuly/core/spaces";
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

/**
 * Makes a hangout, or changes its name, emoji and who may invite (the owner's
 * settings), as the web's `HangoutForm`.
 */
export function HangoutForm({
  visible,
  onClose,
  hangout,
}: {
  visible: boolean;
  onClose(): void;
  /** The hangout being changed; without it the form makes one. */
  hangout?: spaces.Hangout;
}) {
  return (
    <Sheet visible={visible} onClose={onClose} testID="hangout-form">
      {/* Mounted on every opening, so it starts from the hangout as it is now. */}
      {visible && <Fields hangout={hangout} onDone={onClose} />}
    </Sheet>
  );
}

function Fields({ hangout, onDone }: { hangout?: spaces.Hangout; onDone(): void }) {
  const { t } = useTranslation("spaces");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [name, setName] = useState(hangout?.name ?? "");
  const [emoji, setEmoji] = useState(hangout?.emoji || DEFAULT_EMOJI);
  const [membersCanInvite, setMembersCanInvite] = useState(hangout?.membersCanInvite ?? true);
  const [picking, setPicking] = useState(false);

  const save = useMutation({
    mutationFn: () =>
      asAccount(async (account) => {
        const client = account.api.service(spaces.HangoutService);
        const fields = { name: name.trim(), emoji, membersCanInvite };
        if (hangout)
          return (
            await answerHangout(
              queryClient,
              hangout.id,
              client.updateHangout({ hangoutId: hangout.id, ...fields }),
            )
          ).hangout;
        return (await client.createHangout({ ...fields, inviteeIds: [] })).hangout;
      }),
    onSuccess: (saved) => {
      if (!saved) return;
      void queryClient.invalidateQueries({ queryKey: spacesKeys.hangouts });
      onDone();
      if (hangout) return void toast.success(t("toast.saved"));
      // A hangout just made: nothing reads it yet (an edit's answer was stored as it came).
      rememberHangout(queryClient, saved);
      toast.success(t("toast.hangoutCreated"));
      router.push(`/spaces/hangouts/${saved.id}`);
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "spaces" })),
  });

  return (
    <View className="gap-5 px-3 pt-1 pb-2">
      <View className="gap-1">
        <Text className="text-xl font-black text-ink">
          {t(hangout ? "hangoutForm.editTitle" : "hangoutForm.createTitle")}
        </Text>
        {!hangout && <Text className="text-sm text-ink-soft">{t("hangoutForm.body")}</Text>}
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
            autoFocus={!hangout}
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
        {t(hangout ? "form.save" : "hangoutForm.create")}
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
