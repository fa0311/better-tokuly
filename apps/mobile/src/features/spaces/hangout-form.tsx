import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { type common, spaces } from "@tokuly/api";
import { answerHangout, rememberHangout, spacesKeys } from "@tokuly/core/spaces";
import {
  HANGOUT_FIELD_OF_REASON,
  HANGOUT_NAME_MAX,
  hangoutNameRule,
} from "@tokuly/core/spaces/rules";
import { router } from "expo-router";
import { UserPlus, X } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { SentFields, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { SwitchRow } from "#/components/form-rows";
import { UserFace, UserName, useNameOf } from "#/components/identity";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { toast } from "#/components/toast";
import { EmojiPicker } from "#/features/emoji/picker";
import { noteMade } from "#/features/engagement/next-step";
import { FriendPicker } from "#/features/friends/friend-picker";
import { asAccount } from "#/features/session/as-account";
import { sticker, useTheme } from "#/lib/theme";

const DEFAULT_EMOJI = "🛋️";

/**
 * Makes a hangout, or changes its name, emoji and who may invite (the owner's
 * settings), as the web's `HangoutForm`.
 */
export function HangoutForm({
  visible,
  onClose,
  hangout,
  invited,
}: {
  visible: boolean;
  onClose(): void;
  /** The hangout being changed; without it the form makes one. */
  hangout?: spaces.Hangout;
  /** Who a new one is started with: chosen already, and still to change. */
  invited?: common.UserSummary[];
}) {
  return (
    <Sheet visible={visible} onClose={onClose} testID="hangout-form">
      {/* Mounted on every opening, so it starts from the hangout as it is now. */}
      {visible && <Fields hangout={hangout} invited={invited} onDone={onClose} />}
    </Sheet>
  );
}

function Fields({
  hangout,
  invited = [],
  onDone,
}: {
  hangout?: spaces.Hangout;
  invited?: common.UserSummary[];
  onDone(): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation(["spaces", "plans"]);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [picking, setPicking] = useState<"emoji" | "invitees">();

  const form = useAppForm({
    defaultValues: {
      name: hangout?.name ?? "",
      emoji: hangout?.emoji || DEFAULT_EMOJI,
      membersCanInvite: hangout?.membersCanInvite ?? true,
      invitees: invited,
    },
    onSubmit: async ({ value: { name, emoji, membersCanInvite, invitees }, formApi }) => {
      const fields = { name: name.trim(), emoji, membersCanInvite };
      try {
        const answer = await asAccount(async (account) => {
          const client = account.api.service(spaces.HangoutService);
          return hangout
            ? answerHangout(
                queryClient,
                hangout.id,
                client.updateHangout({ hangoutId: hangout.id, ...fields }),
              )
            : client.createHangout({ ...fields, inviteeIds: invitees.map(({ id }) => id) });
        });
        const saved = answer?.hangout;
        if (!saved) return;
        void queryClient.invalidateQueries({ queryKey: spacesKeys.hangouts });
        onDone();
        if (hangout) return void toast.success(t("toast.saved"));
        // A hangout just made: nothing reads it yet (an edit's answer was stored as it came).
        rememberHangout(queryClient, saved);
        // Its screen says that it was made, with what can be done next.
        noteMade(saved.id);
        router.push(`/spaces/hangouts/${saved.id}`);
      } catch (error) {
        showRefusal(formApi, error, HANGOUT_FIELD_OF_REASON, "spaces");
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const { emoji, invitees } = useStore(form.store, (state) => state.values);
  const setInvitees = (users: common.UserSummary[]) => form.setFieldValue("invitees", users);

  return (
    <FormScrollView contentContainerClassName="gap-5 px-3 pt-1 pb-2">
      <View className="gap-1">
        <Text className="text-xl font-black text-ink">
          {t(hangout ? "hangoutForm.editTitle" : "hangoutForm.createTitle")}
        </Text>
        {!hangout && <Text className="text-sm text-ink-soft">{t("hangoutForm.body")}</Text>}
      </View>
      <SentFields sending={submitting} className="gap-5">
        <View className="flex-row items-end gap-3">
          <Pressable
            testID="hangout-form-emoji"
            accessibilityRole="button"
            accessibilityLabel={t("hangoutForm.emoji")}
            onPress={() => setPicking("emoji")}
            className="size-12 items-center justify-center rounded-2xl bg-surface"
            style={sticker(colors, "sm")}
          >
            <Text className="text-2xl">{emoji}</Text>
          </Pressable>
          <View className="min-w-0 flex-1">
            <form.AppField name="name" validators={{ onChange: hangoutNameRule }}>
              {(field) => (
                <field.TextField
                  namespace="spaces"
                  testID="hangout-form-name"
                  label={t("hangoutForm.name")}
                  placeholder={t("hangoutForm.namePlaceholder")}
                  maxLength={HANGOUT_NAME_MAX}
                  autoFocus={!hangout}
                />
              )}
            </form.AppField>
          </View>
        </View>
        <form.AppField name="membersCanInvite">
          {(field) => (
            <field.Control>
              {(on: boolean, change) => (
                <SwitchRow
                  testID="hangout-form-members-can-invite"
                  label={t("hangoutForm.membersCanInvite")}
                  hint={t("hangoutForm.membersCanInviteHint")}
                  value={on}
                  onChange={change}
                />
              )}
            </field.Control>
          )}
        </form.AppField>
        {!hangout && (
          <View className="gap-2">
            <Text className="px-1 text-sm font-bold text-ink-soft">
              {t("hangoutForm.invitees")}
            </Text>
            {invitees.map((user) => (
              <View
                key={user.id}
                testID={`hangout-invitee-${user.handle}`}
                className="flex-row items-center gap-3 rounded-2xl bg-surface-2 px-3 py-1.5"
              >
                <UserFace link={false} user={user} size="sm" />
                <UserName link={false} user={user} size="md" className="font-black text-ink" />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t("plans:picker.remove", { name: nameOf({ user }) })}
                  onPress={() => setInvitees(invitees.filter(({ id }) => id !== user.id))}
                  className="ml-auto size-9 items-center justify-center rounded-full active:bg-surface"
                >
                  <X size={18} color={colors["ink-soft"]} />
                </Pressable>
              </View>
            ))}
            <Button
              testID="hangout-form-invite"
              variant="secondary"
              icon={<UserPlus size={18} color={colors.ink} />}
              onPress={() => setPicking("invitees")}
            >
              {t("plans:plan.form.addInvitees")}
            </Button>
          </View>
        )}
      </SentFields>
      <form.AppForm>
        <form.SubmitButton testID="hangout-form-create" size="lg" block>
          {t(hangout ? "form.save" : "hangoutForm.create")}
        </form.SubmitButton>
      </form.AppForm>
      <EmojiPicker
        visible={picking === "emoji"}
        onClose={() => setPicking(undefined)}
        onPick={(picked) => {
          form.setFieldValue("emoji", picked);
          setPicking(undefined);
        }}
      />
      <FriendPicker
        testID="hangout-friend"
        visible={picking === "invitees"}
        title={t("hangoutForm.invitees")}
        initial={invitees}
        confirmLabel={t("plans:picker.confirm")}
        onConfirm={(chosen) => {
          setInvitees(chosen);
          setPicking(undefined);
        }}
        onClose={() => setPicking(undefined)}
      />
    </FormScrollView>
  );
}
