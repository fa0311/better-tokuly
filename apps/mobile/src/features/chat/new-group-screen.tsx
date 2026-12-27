import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { type common, media } from "@tokuly/api";
import { putConversation } from "@tokuly/core/chat";
import {
  GROUP_FIELD_OF_REASON,
  GROUP_NAME_MAX,
  groupMembersRule,
  groupNameRule,
  secretGroupNameRule,
} from "@tokuly/core/chat/rules";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Camera, Check, Lock } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as v from "valibot";
import { showRefusal, useAppForm, useFieldError, useFieldPlace } from "#/components/form";
import { UserRow } from "#/components/identity";
import { KeyboardAvoidingView } from "#/components/keyboard";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { FormScrollView } from "#/components/reveal";
import { SearchField } from "#/components/search-field";
import { FieldRow } from "#/components/text-field";
import { toast } from "#/components/toast";
import { Nothing } from "#/features/create/nothing";
import { useFriends } from "#/features/friends/data";
import { useAddMedia } from "#/features/media/add-media";
import { usePictureUpload } from "#/features/media/picture-upload";
import type { LocalMedia } from "#/features/media/posts";
import { openTab } from "#/features/navigation/tabs-under";
import type { Account } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { AVATAR_FRAME } from "#/features/settings/profile-image";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { AnonymousNotice } from "./anonymous";
import { conversationClient, useCapabilities } from "./data";
import { secretClient } from "./secret/start";
import { secretTalks } from "./secret/talk";

/**
 * A new group: its picture, its name and who is in it, by the rules of `@tokuly/core/chat/rules`.
 * What is refused is said under its field. Into an anonymous one nobody is put: whoever comes joins
 * by its link. A secret one has no picture, which the server would read; its name, if it is given one,
 * this phone gives it once its keys are there.
 */
export function NewGroupScreen({ kind = "group" }: { kind?: "group" | "anonymous" | "secret" }) {
  const anonymous = kind === "anonymous";
  const secret = kind === "secret";
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const myId = useMe()?.user?.id ?? "";
  const { maxGroupMembers, maxSecretGroupMembers } = useCapabilities();
  // The creator is a member too.
  const room = (secret ? maxSecretGroupMembers : maxGroupMembers) - 1;
  const [query, setQuery] = useState("");
  const [icon, setIcon] = useState<{ assetId: string; uri: string } | null>(null);
  const friends = useFriends(query.trim().replace(/^@/, ""));
  const people = (friends.data?.friends ?? []).flatMap((friend) =>
    friend.user ? [friend.user] : [],
  );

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
        const memberIds = value.members.map((user) => user.id);
        const answer = await asAccount(async (account) => {
          const { conversation } = secret
            ? await secretClient().startSecretGroup({ memberIds })
            : await conversationClient().createGroup({
                name: v.parse(groupNameRule, value.name),
                memberIds,
                iconAssetId: icon?.assetId ?? "",
                anonymous,
              });
          return { conversation, account };
        });
        if (!answer?.conversation) return;
        putConversation(queryClient, answer.conversation);
        toast.success(t("group.created"));
        // Back leads from the group to the list, not to the steps that made it.
        openTab("chats");
        router.push({ pathname: "/chat/[id]", params: { id: answer.conversation.id } });
        const { id } = answer.conversation;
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
  const members = useStore(form.store, (state) => state.values.members);
  const toggle = (user: common.UserSummary) =>
    form.setFieldValue("members", (held) =>
      held.some((other) => other.id === user.id)
        ? held.filter((other) => other.id !== user.id)
        : [...held, user],
    );

  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID="new-group-screen">
      <KeyboardAvoidingView className="flex-1">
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
              <View className="flex-row">
                <SearchField
                  testID="group-search"
                  value={query}
                  onChange={setQuery}
                  placeholder={t("picker.search")}
                />
              </View>
            </View>
          )}
          {anonymous ? null : notRead(friends) ? (
            <NotRead query={friends} namespace="friends" />
          ) : people.length === 0 ? (
            query ? (
              <EmptyState emoji="🔍" title={t("picker.noMatch")} />
            ) : (
              <Nothing of="groupPeople" />
            )
          ) : (
            <View className="px-2">
              {people.map((user) => {
                const selected = members.some((other) => other.id === user.id);
                return (
                  <UserRow
                    key={user.id}
                    testID={`pick-${user.handle}`}
                    user={user}
                    choice="checkbox"
                    selected={selected}
                    disabled={!selected && members.length >= room}
                    onPress={() => toggle(user)}
                  >
                    <View
                      className={`size-7 items-center justify-center rounded-full border-2 ${
                        selected ? "border-brand bg-brand" : "border-line"
                      }`}
                    >
                      {selected && <Check size={16} color={colors["on-brand"]} />}
                    </View>
                  </UserRow>
                );
              })}
            </View>
          )}
        </FormScrollView>
        <View className="border-t border-line bg-surface px-4 py-3">
          <form.AppForm>
            <form.SubmitButton testID="group-create" block disabled={upload.busy}>
              {t(
                anonymous
                  ? "anonymous.createTitle"
                  : secret
                    ? "secret.group.createTitle"
                    : "group.create",
              )}
            </form.SubmitButton>
          </form.AppForm>
        </View>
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
