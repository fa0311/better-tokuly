import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { type common, media } from "@tokuly/api";
import { putConversation } from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import {
  GROUP_FIELD_OF_REASON,
  GROUP_NAME_MAX,
  groupMembersRule,
  groupNameRule,
  secretGroupNameRule,
} from "@tokuly/core/chat/rules";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Camera, Lock } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import * as v from "valibot";
import { showRefusal, useAppForm, useFieldError, useFieldPlace } from "#/components/form";
import { KeyboardAvoidingView } from "#/components/keyboard";
import { useUnsavedGuard } from "#/components/leave-guard";
import { usePeoplePicker } from "#/components/people-picker";
import { FormScrollView } from "#/components/reveal";
import { SafeAreaView } from "#/components/safe-area";
import { FieldRow } from "#/components/text-field";
import { toast } from "#/components/toast";
import { useAddMedia } from "#/features/media/add-media";
import { usePictureUpload } from "#/features/media/picture-upload";
import type { LocalMedia } from "#/features/media/posts";
import { openTab } from "#/features/navigation/tabs-under";
import type { Account } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { AVATAR_FRAME } from "#/features/settings/profile-image";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { AnonymousNotice } from "./anonymous";
import { conversationClient, useCapabilities } from "./data";
import { NewGroupFields } from "./group-form";
import { secretClient } from "./secret/start";
import { secretTalks } from "./secret/talk";

/** Back leads from a new group to the list, not to the steps that made it. */
const goToMade = (id: string) => {
  say(CHAT_ANSWERS, "group.created");
  openTab("chats");
  router.push({ pathname: "/chat/[id]", params: { id } });
};

/** A new group, with the one form of it (`NewGroupFields`). */
export function NewGroupScreen() {
  const { t } = useTranslation("chat");
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID="new-group-screen">
      <KeyboardAvoidingView className="flex-1 pt-3">
        <NewGroupFields page submitLabel={t("group.create")} onMade={goToMade} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/**
 * A new anonymous or secret group, by the rules of `@tokuly/core/chat/rules`. What is refused is
 * said under its field. Into an anonymous one nobody is put: whoever comes joins
 * by its link. A secret one has no picture, which the server would read; its name, if it is given one,
 * this phone gives it once its keys are there.
 */
export function NewHiddenGroupScreen({ kind }: { kind: "anonymous" | "secret" }) {
  const anonymous = kind === "anonymous";
  const secret = !anonymous;
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const myId = useMe()?.user?.id ?? "";
  // The creator is a member too.
  const room = useCapabilities().maxSecretGroupMembers - 1;
  const [icon, setIcon] = useState<{ assetId: string; uri: string } | null>(null);
  const upload = usePictureUpload({
    purpose: media.AssetPurpose.AVATAR,
    namespace: "chat",
    frame: AVATAR_FRAME,
  });
  const choose = async (picture: LocalMedia, account: Account) => {
    const sent = await upload.send(picture, account);
    if (sent) setIcon({ assetId: sent.asset.id, uri: sent.uri });
  };
  const shown = upload.sending ?? icon?.uri;
  const picker = useAddMedia({
    rules: { kinds: ["image"], max: 1, aspect: 1 },
    onAdd: ([picture], account) => void (picture && choose(picture, account)),
  });

  const form = useAppForm({
    defaultValues: { name: "", members: [] as common.UserSummary[] },
    onSubmit: async ({ value, formApi }) => {
      try {
        const answer = await asAccount(async (account) => {
          const { conversation } = secret
            ? await secretClient().startSecretGroup({
                memberIds: value.members.map((user) => user.id),
              })
            : await conversationClient().createGroup({
                name: v.parse(groupNameRule, value.name),
                iconAssetId: icon?.assetId ?? "",
                anonymous: true,
              });
          return { conversation, account };
        });
        if (!answer?.conversation) return;
        putConversation(queryClient, answer.conversation);
        const { id } = answer.conversation;
        guard.leave(() => goToMade(id));
        const name = secret && v.parse(secretGroupNameRule, value.name);
        // The group is there: that it has no name yet is said beside it.
        if (name)
          asAccount(() => secretTalks.rename(id, myId, name), answer.account).catch((refusal) =>
            toast.error(errorMessage(refusal, { namespace: "chat" })),
          );
      } catch (error) {
        showRefusal(formApi, error, GROUP_FIELD_OF_REASON, "chat");
      }
    },
  });
  const changed = useStore(form.store, (state) => !state.isDefaultValue);
  const guard = useUnsavedGuard(changed || icon !== null);
  const members = useStore(form.store, (state) => state.values.members);
  const people = usePeoplePicker({
    testID: "pick",
    limit: room,
    empty: "groupPeople",
    picked: members,
    onChange: (users) => form.setFieldValue("members", users),
  });

  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID="new-group-screen">
      <KeyboardAvoidingView
        className="flex-1"
        bar={
          <View className="border-t border-line bg-surface px-4 py-3">
            <form.AppForm>
              <form.SubmitButton testID="group-create" block disabled={upload.busy}>
                {t(anonymous ? "anonymous.createTitle" : "secret.group.createTitle")}
              </form.SubmitButton>
            </form.AppForm>
          </View>
        }
      >
        <FormScrollView contentContainerClassName="pb-6" stickyHeaderIndices={anonymous ? [] : [1]}>
          <View className="px-4 pt-4 pb-3">
            {secret ? (
              <View className="gap-3">
                <View className="flex-row items-start gap-2.5 rounded-2xl bg-surface-2 px-4 py-3">
                  <Lock size={16} color={colors.ink} style={{ marginTop: 2 }} />
                  <Text className="min-w-0 flex-1 text-sm leading-5 text-ink-soft">
                    {t("secret.group.notice")}
                  </Text>
                </View>
                <form.AppField name="name" validators={{ onChange: secretGroupNameRule }}>
                  {(field) => (
                    <field.TextField
                      namespace="chat"
                      testID="group-name"
                      label={t("secret.group.name")}
                      placeholder={t("group.namePlaceholder")}
                      maxLength={GROUP_NAME_MAX}
                    />
                  )}
                </form.AppField>
              </View>
            ) : (
              <FieldRow className="flex-row items-center gap-4">
                <Pressable
                  testID="group-icon"
                  accessibilityRole="button"
                  accessibilityLabel={t("group.chooseIcon")}
                  disabled={upload.busy}
                  onPress={picker.open}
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
              </FieldRow>
            )}
          </View>
          {anonymous ? (
            <View className="gap-3 px-4">
              <AnonymousNotice />
              <Text className="px-1 text-sm text-ink-soft">{t("anonymous.inviteLater")}</Text>
            </View>
          ) : (
            <View className="gap-2 bg-bg px-4 pt-1 pb-2">
              <form.AppField
                name="members"
                validators={{ onChange: groupMembersRule<common.UserSummary>(room) }}
              >
                {() => <MembersLine count={members.length} />}
              </form.AppField>
              {people.head}
            </View>
          )}
          {!anonymous && <View className="px-2">{people.rows}</View>}
        </FormScrollView>
        {picker.node}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/** How many are chosen, or what is wrong with them: one line for either, so the list under it keeps its place. */
function MembersLine({ count }: { count: number }) {
  const { t } = useTranslation("chat");
  const error = useFieldError({ namespace: "chat" });
  const { frame } = useFieldPlace(error);
  return (
    <View ref={frame} collapsable={false}>
      <Text
        testID="group-members-line"
        numberOfLines={1}
        accessibilityLiveRegion="polite"
        className={`px-1 text-sm font-bold ${error ? "text-danger" : "text-ink-soft"}`}
      >
        {error ?? t("group.members", { count })}
      </Text>
    </View>
  );
}
