import { useQueryClient } from "@tanstack/react-query";
import { type common, errorReason, media } from "@tokuly/api";
import { putConversation } from "@tokuly/core/chat";
import { GROUP_NAME_MAX, groupMembersRule, groupNameRule } from "@tokuly/core/chat/rules";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Camera, Check } from "lucide-react-native";
import { type ComponentRef, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, ScrollView, Text, type TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as v from "valibot";
import { Button } from "#/components/button";
import { UserRow } from "#/components/identity";
import { KeyboardAvoidingView } from "#/components/keyboard";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { SearchField } from "#/components/search-field";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { useFriends } from "#/features/friends/data";
import { useAddMedia } from "#/features/media/add-media";
import type { LocalMedia } from "#/features/media/posts";
import { openTab } from "#/features/navigation/tabs-under";
import { type Account, isActive } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { AVATAR_FRAME, fitToFrame } from "#/features/settings/profile-image";
import { errorMessage, reasonText } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { uploadAndProcess } from "#/lib/upload";
import { conversationClient, useCapabilities } from "./data";

/** Which field a refusal belongs under. */
const FIELD_OF_REASON: Record<string, "name" | "members"> = {
  GROUP_NAME_INVALID: "name",
  NO_MEMBERS: "members",
  TOO_MANY_MEMBERS: "members",
};

/**
 * A new group: its picture, its name and who is in it, by the rules of `@tokuly/core/chat/rules`.
 * What is refused is said under its field.
 */
export function NewGroupScreen() {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const { maxGroupMembers } = useCapabilities();
  // The creator is a member too.
  const room = maxGroupMembers - 1;
  const [name, setName] = useState("");
  const [query, setQuery] = useState("");
  const [members, setMembers] = useState<common.UserSummary[]>([]);
  const [icon, setIcon] = useState<{ assetId: string; uri: string } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problems, setProblems] = useState<{ name?: string; members?: string }>({});
  const nameField = useRef<ComponentRef<typeof TextInput>>(null);
  const friends = useFriends(query.trim().replace(/^@/, ""));
  const people = (friends.data?.friends ?? []).flatMap((friend) =>
    friend.user ? [friend.user] : [],
  );

  // The picture is the account's that chose it: after a switch nothing is uploaded or shown.
  const choose = async (picture: LocalMedia, account: Account) => {
    setUploading(true);
    try {
      const file = await fitToFrame(picture, AVATAR_FRAME);
      if (!isActive(account)) return;
      const asset = await uploadAndProcess(file, {
        purpose: media.AssetPurpose.AVATAR,
        api: account.api,
      });
      if (isActive(account)) setIcon({ assetId: asset.id, uri: file.uri });
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "chat" }));
    } finally {
      setUploading(false);
    }
  };
  const picker = useAddMedia({
    rules: { kinds: ["image"], max: 1, aspect: 1 },
    onAdd: ([picture], account) => void (picture && choose(picture, account)),
  });

  const toggle = (user: common.UserSummary) => {
    setProblems((held) => ({ ...held, members: undefined }));
    setMembers((held) =>
      held.some((other) => other.id === user.id)
        ? held.filter((other) => other.id !== user.id)
        : [...held, user],
    );
  };

  const refuse = (field: "name" | "members", reason: string) => {
    setProblems((held) => ({ ...held, [field]: reasonText(reason, { namespace: "chat" }) }));
    if (field === "name") nameField.current?.focus();
  };

  const make = async () => {
    const named = v.safeParse(groupNameRule, name);
    const chosen = v.safeParse(groupMembersRule<common.UserSummary>(room), members);
    if (!chosen.success) refuse("members", chosen.issues[0].message);
    if (!named.success) refuse("name", named.issues[0].message);
    if (!named.success || !chosen.success) return;
    setBusy(true);
    try {
      const answer = await asAccount(() =>
        conversationClient().createGroup({
          name: named.output,
          memberIds: chosen.output.map((user) => user.id),
          iconAssetId: icon?.assetId ?? "",
        }),
      );
      if (!answer?.conversation) return;
      putConversation(queryClient, answer.conversation);
      toast.success(t("group.created"));
      // Back leads from the group to the list, not to the steps that made it.
      openTab("chats");
      router.push({ pathname: "/chat/[id]", params: { id: answer.conversation.id } });
    } catch (error) {
      const reason = errorReason(error);
      const field = reason ? FIELD_OF_REASON[reason] : undefined;
      if (reason && field) refuse(field, reason);
      else toast.error(errorMessage(error, { namespace: "chat" }));
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID="new-group-screen">
      <KeyboardAvoidingView className="flex-1">
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerClassName="pb-6"
          stickyHeaderIndices={[1]}
        >
          {/* Room for what is said under the name: the members below keep their place. */}
          <View className="min-h-[124px] flex-row items-start gap-4 px-4 pt-4 pb-3">
            <Pressable
              testID="group-icon"
              accessibilityRole="button"
              accessibilityLabel={t("group.chooseIcon")}
              disabled={uploading}
              onPress={picker.open}
              className="size-20 items-center justify-center rounded-2xl border-2 border-dashed border-ink-faint bg-surface active:bg-surface-2"
            >
              {uploading ? (
                <ActivityIndicator color={colors.brand} />
              ) : icon ? (
                <Image
                  testID="group-icon-chosen"
                  source={{ uri: icon.uri }}
                  contentFit="cover"
                  style={{ width: 76, height: 76, borderRadius: 14 }}
                />
              ) : (
                <Camera size={26} color={colors["ink-soft"]} />
              )}
            </Pressable>
            <View className="min-w-0 flex-1">
              <TextField
                ref={nameField}
                testID="group-name"
                label={t("group.name")}
                placeholder={t("group.namePlaceholder")}
                value={name}
                onChangeText={(text) => {
                  setName(text);
                  setProblems((held) => ({ ...held, name: undefined }));
                }}
                maxLength={GROUP_NAME_MAX}
                error={problems.name}
              />
            </View>
          </View>
          <View className="gap-2 bg-bg px-4 pt-1 pb-2">
            {/* One line, whichever of the two it says: the list under it keeps its place. */}
            <Text
              testID="group-members-line"
              numberOfLines={1}
              accessibilityLiveRegion="polite"
              className={`px-1 text-sm font-bold ${problems.members ? "text-danger" : "text-ink-soft"}`}
            >
              {problems.members ?? t("group.members", { count: members.length })}
            </Text>
            <View className="flex-row">
              <SearchField
                testID="group-search"
                value={query}
                onChange={setQuery}
                placeholder={t("picker.search")}
              />
            </View>
          </View>
          {notRead(friends) ? (
            <NotRead query={friends} namespace="friends" />
          ) : people.length === 0 ? (
            <EmptyState
              emoji={query ? "🔍" : "🫂"}
              title={t(query ? "picker.noMatch" : "picker.noFriends")}
              body={query ? undefined : t("picker.noFriendsBody")}
            />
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
        </ScrollView>
        <View className="border-t border-line bg-surface px-4 py-3">
          <Button
            testID="group-create"
            block
            loading={busy}
            disabled={uploading}
            onPress={() => void make()}
          >
            {t("group.create")}
          </Button>
        </View>
        {picker.node}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
