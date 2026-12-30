import { useStore } from "@tanstack/react-form";
import { type common, media } from "@tokuly/api";
import {
  createGroupRequest,
  membersCanInviteWords,
  newGroupDraft,
  newGroupMembersRule,
  OWNERS_SWITCHES,
} from "@tokuly/core/chat/group-form";
import { GROUP_FIELD_OF_REASON, GROUP_NAME_MAX, groupNameRule } from "@tokuly/core/chat/rules";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Camera, SmilePlus } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { SentFields, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { SwitchRow } from "#/components/form-rows";
import { useUnsavedGuard } from "#/components/leave-guard";
import { Section } from "#/components/page";
import { PeopleField } from "#/components/people-picker";
import { FormScrollView } from "#/components/reveal";
import { FieldRow } from "#/components/text-field";
import { EmojiPicker } from "#/features/emoji/picker";
import { noteMade } from "#/features/engagement/next-step";
import { useAddMedia } from "#/features/media/add-media";
import { usePictureUpload } from "#/features/media/picture-upload";
import type { LocalMedia } from "#/features/media/posts";
import type { Account } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { AVATAR_FRAME } from "#/features/settings/profile-image";
import { useGroupCalls } from "#/features/spaces/data";
import { sticker, useTheme } from "#/lib/theme";
import { useCapabilities } from "./data";

/**
 * The one form of a new group, as the web's: its icon or emoji, its name, who is in it and how it is
 * run. What it starts with is `newGroupDraft`'s to say; a refusal lands under its field.
 */
export function NewGroupFields({
  together = false,
  invited,
  lead,
  page = false,
  submitLabel,
  onMade,
}: {
  /** It opens as a たまり場: every switch on. */
  together?: boolean;
  /** Who is chosen already. */
  invited?: common.UserSummary[];
  lead?: string;
  /** It is a page of its own, which asks before it is left; a sheet asks by itself. */
  page?: boolean;
  submitLabel: string;
  onMade(conversationId: string): void;
}) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const calls = useGroupCalls();
  // The creator is a member too.
  const room = useCapabilities().maxGroupMembers - 1;
  const [picking, setPicking] = useState(false);
  const [icon, setIcon] = useState<{ assetId: string; uri: string }>();
  const upload = usePictureUpload({
    purpose: media.AssetPurpose.AVATAR,
    namespace: "chat",
    frame: AVATAR_FRAME,
  });
  const choose = async (picture: LocalMedia, account: Account) => {
    const sent = await upload.send(picture, account);
    if (sent) setIcon({ assetId: sent.asset.id, uri: sent.uri });
  };
  const picture = useAddMedia({
    rules: { kinds: ["image"], max: 1, aspect: 1 },
    onAdd: ([chosen], account) => void (chosen && choose(chosen, account)),
  });
  const form = useAppForm({
    defaultValues: newGroupDraft(together, invited),
    onSubmit: async ({ value, formApi }) => {
      try {
        const made = await asAccount(() => calls.make(createGroupRequest(value, icon?.assetId)));
        if (made) guard.leave(() => onMade(made.id));
      } catch (error) {
        showRefusal(formApi, error, GROUP_FIELD_OF_REASON, "chat");
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const changed = useStore(form.store, (state) => !state.isDefaultValue);
  const guard = useUnsavedGuard(page && (changed || icon !== undefined));
  const { emoji, members, asksFirst } = useStore(form.store, ({ values }) => values);
  const membersCanInvite = membersCanInviteWords(asksFirst);
  const shown = upload.sending ?? icon?.uri;
  return (
    <FormScrollView
      contentContainerClassName="gap-5 px-3 pt-1 pb-4"
      footer={
        <form.AppForm>
          <form.SubmitButton testID="group-create" size="lg" block disabled={upload.busy}>
            {submitLabel}
          </form.SubmitButton>
        </form.AppForm>
      }
    >
      {lead && <Text className="text-sm text-ink-soft">{lead}</Text>}
      <SentFields sending={submitting} className="gap-5">
        <FieldRow className="flex-row items-end gap-3">
          <Pressable
            testID="group-icon"
            accessibilityRole="button"
            accessibilityLabel={t("group.chooseIcon")}
            disabled={upload.busy}
            onPress={picture.open}
            className="size-20 items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-ink-faint bg-surface active:bg-surface-2"
          >
            {shown ? (
              <Image
                testID="group-icon-chosen"
                source={{ uri: shown }}
                contentFit="cover"
                style={{ width: 76, height: 76, borderRadius: 14 }}
              />
            ) : (
              <Camera size={26} color={colors["ink-soft"]} />
            )}
            {upload.veil}
          </Pressable>
          <View className="min-w-0 flex-1">
            <form.AppField name="name" validators={{ onChange: groupNameRule }}>
              {(field) => (
                <field.TextField
                  namespace="chat"
                  testID="group-name"
                  label={t("group.name")}
                  placeholder={t("group.namePlaceholder")}
                  maxLength={GROUP_NAME_MAX}
                />
              )}
            </form.AppField>
          </View>
          <Pressable
            testID="group-emoji"
            accessibilityRole="button"
            accessibilityLabel={t("group.emoji")}
            onPress={() => setPicking(true)}
            className="size-12 items-center justify-center rounded-2xl bg-surface"
            style={sticker(colors, "sm")}
          >
            {emoji ? (
              <Text className="text-2xl">{emoji}</Text>
            ) : (
              <SmilePlus size={20} color={colors["ink-soft"]} />
            )}
          </Pressable>
        </FieldRow>
        <form.AppField
          name="members"
          validators={{
            onChangeListenTo: ["asksFirst"],
            onChange: newGroupMembersRule(room, asksFirst),
          }}
        >
          {(field) => (
            <View className="gap-1.5">
              <PeopleField
                testID="group-people"
                label={t("group.people")}
                addLabel={t("group.addPeople")}
                title={t("group.pickPeople")}
                limit={room}
                empty="groupPeople"
                picked={members}
                onChange={(people) => form.setFieldValue("members", people)}
              />
              <field.Errors namespace="chat" />
            </View>
          )}
        </form.AppField>
        <Section>
          <form.AppField name="membersCanInvite">
            {(field) => (
              <field.Control>
                {(on: boolean, change) => (
                  <SwitchRow
                    testID="group-switch-membersCanInvite"
                    label={t(membersCanInvite.label)}
                    hint={t(membersCanInvite.hint)}
                    value={on}
                    onChange={change}
                  />
                )}
              </field.Control>
            )}
          </form.AppField>
          {OWNERS_SWITCHES.map(({ key, label, hint }) => (
            <form.AppField key={key} name={key}>
              {(field) => (
                <field.Control>
                  {(on: boolean, change) => (
                    <SwitchRow
                      testID={`group-switch-${key}`}
                      label={t(label)}
                      hint={t(hint)}
                      value={on}
                      onChange={change}
                    />
                  )}
                </field.Control>
              )}
            </form.AppField>
          ))}
        </Section>
      </SentFields>
      <EmojiPicker
        visible={picking}
        once
        custom={false}
        title={t("group.emoji")}
        onPick={(picked) => form.setFieldValue("emoji", picked)}
        onClose={() => setPicking(false)}
      />
      {picture.node}
    </FormScrollView>
  );
}

/** Makes a たまり場, which is a group with its voice room, and goes to its page. */
export function NewTogetherGroup({
  invited,
  onDone,
}: {
  invited?: common.UserSummary[];
  onDone(): void;
}) {
  const { t } = useTranslation("spaces");
  return (
    <NewGroupFields
      together
      invited={invited}
      lead={t("hangout.formLead")}
      submitLabel={t("hangouts.create")}
      onMade={(id) => {
        onDone();
        // Its page says that it was made, with what can be done next.
        noteMade(id);
        router.push({ pathname: "/chat/[id]/info", params: { id } });
      }}
    />
  );
}
