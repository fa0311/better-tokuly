import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { spaces } from "@tokuly/api";
import { answerSpace, parseTags, spacesKeys } from "@tokuly/core/spaces";
import { UserPlus } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { Button } from "#/components/button";
import { SelectField } from "#/components/form-rows";
import { UserRow } from "#/components/identity";
import { LoadMore } from "#/components/load-more";
import { NotRead, notRead } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { FriendPicker } from "#/features/friends/friend-picker";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { spaceClient, useSpaceInvites, useSpacesConfig } from "./data";

const fail = (error: unknown) => toast.error(errorMessage(error, { namespace: "spaces" }));

/** Pins a note, a link or both at the top of the room; both empty unpins (the web's `PinDialog`). */
export function PinSheet({
  space,
  visible,
  onClose,
}: {
  space: spaces.Space;
  visible: boolean;
  onClose(): void;
}) {
  return (
    <Sheet visible={visible} onClose={onClose} testID="space-pin-sheet">
      {visible && <PinFields space={space} onDone={onClose} />}
    </Sheet>
  );
}

function PinFields({ space, onDone }: { space: spaces.Space; onDone(): void }) {
  const { t } = useTranslation("spaces");
  const queryClient = useQueryClient();
  const [text, setText] = useState(space.pin?.text ?? "");
  const [url, setUrl] = useState(space.pin?.url ?? "");
  const save = useMutation({
    mutationFn: (pin: { text: string; url: string }) =>
      answerSpace(queryClient, space.id, spaceClient().setPin({ spaceId: space.id, ...pin })),
    onSuccess: (_response, pin) => {
      onDone();
      toast.success(t(pin.text || pin.url ? "toast.pinned" : "toast.unpinned"));
    },
    onError: fail,
  });
  return (
    <View className="gap-4 px-3 pt-1 pb-2">
      <View className="gap-1">
        <Text className="text-xl font-black text-ink">{t("pin.title")}</Text>
        <Text className="text-sm text-ink-soft">{t("pin.body")}</Text>
      </View>
      <TextField
        testID="space-pin-text"
        label={t("pin.text")}
        placeholder={t("pin.textPlaceholder")}
        value={text}
        maxLength={200}
        multiline
        onChangeText={setText}
      />
      <TextField
        testID="space-pin-url"
        label={t("pin.url")}
        placeholder="https://"
        value={url}
        maxLength={2000}
        keyboardType="url"
        autoCapitalize="none"
        onChangeText={setUrl}
      />
      <Button
        testID="space-pin-save"
        size="lg"
        block
        loading={save.isPending}
        disabled={!text.trim() && !url.trim()}
        onPress={() => save.mutate({ text: text.trim(), url: url.trim() })}
      >
        {t("pin.save")}
      </Button>
      {space.pin && (space.pin.text || space.pin.url) ? (
        <Button
          testID="space-pin-remove"
          variant="ghost"
          block
          disabled={save.isPending}
          onPress={() => save.mutate({ text: "", url: "" })}
        >
          {t("pin.unpin")}
        </Button>
      ) : null}
    </View>
  );
}

type Language = "none" | "ja" | "en";

/** The host's settings of a room that is on: its title, tags and language (the web's `SpaceForm`). */
export function RoomSettingsSheet({
  space,
  visible,
  onClose,
}: {
  space: spaces.Space;
  visible: boolean;
  onClose(): void;
}) {
  return (
    <Sheet visible={visible} onClose={onClose} testID="space-settings-sheet">
      {visible && <SettingsFields space={space} onDone={onClose} />}
    </Sheet>
  );
}

function SettingsFields({ space, onDone }: { space: spaces.Space; onDone(): void }) {
  const { t } = useTranslation("spaces");
  const queryClient = useQueryClient();
  const maxTags = useSpacesConfig().data?.maxTags || 5;
  const [title, setTitle] = useState(space.title);
  const [tags, setTags] = useState(space.tags.map((tag) => `#${tag}`).join(" "));
  const [language, setLanguage] = useState<Language>(
    space.language === "ja" || space.language === "en" ? space.language : "none",
  );
  const save = useMutation({
    mutationFn: () =>
      answerSpace(
        queryClient,
        space.id,
        spaceClient().updateSpace({
          spaceId: space.id,
          title: title.trim(),
          tags: parseTags(tags),
          setTags: true,
          language: language === "none" ? "" : language,
        }),
      ),
    onSuccess: () => {
      onDone();
      toast.success(t("toast.saved"));
    },
    onError: fail,
  });
  return (
    <View className="gap-4 px-3 pt-1 pb-2">
      <Text className="text-xl font-black text-ink">{t("form.editTitle")}</Text>
      <TextField
        testID="space-settings-title"
        label={t("form.title")}
        placeholder={t("form.titlePlaceholder")}
        value={title}
        maxLength={80}
        onChangeText={setTitle}
      />
      <TextField
        testID="space-settings-tags"
        label={t("form.tags")}
        placeholder={t("form.tagsPlaceholder")}
        hint={t("form.tagsHint", { count: maxTags })}
        value={tags}
        autoCapitalize="none"
        onChangeText={setTags}
      />
      <SelectField<Language>
        testID="space-settings-language"
        label={t("form.language")}
        value={language}
        options={[
          { value: "none", label: t("language.none") },
          { value: "ja", label: t("language.ja") },
          { value: "en", label: t("language.en") },
        ]}
        onChange={setLanguage}
      />
      <Button
        testID="space-settings-save"
        size="lg"
        block
        loading={save.isPending}
        disabled={!title.trim()}
        onPress={() => save.mutate()}
      >
        {t("form.save")}
      </Button>
    </View>
  );
}

/**
 * Invites friends to the room (the web's `InvitesDialog`): moderators see who
 * holds an invitation and can take it back; anyone else goes straight to
 * choosing friends.
 */
export function InvitesSheet({
  space,
  moderator,
  visible,
  onClose,
}: {
  space: spaces.Space;
  moderator: boolean;
  visible: boolean;
  onClose(): void;
}) {
  const { t } = useTranslation("spaces");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [picking, setPicking] = useState(false);
  const invites = useSpaceInvites(space.id, visible && moderator);
  const invited = invites.data?.pages.flatMap((page) => page.invites) ?? [];
  const refresh = () =>
    void queryClient.invalidateQueries({ queryKey: spacesKeys.invites(space.id) });

  const invite = useMutation({
    mutationFn: (userIds: string[]) => spaceClient().inviteToSpace({ spaceId: space.id, userIds }),
    onSuccess: (response) => {
      setPicking(false);
      refresh();
      toast.success(
        response.invitedCount > 0
          ? t("toast.invited", { count: response.invitedCount })
          : t("toast.invitedNone"),
      );
      if (!moderator) onClose();
    },
    onError: fail,
  });
  const revoke = useMutation({
    mutationFn: (userId: string) => spaceClient().revokeSpaceInvite({ spaceId: space.id, userId }),
    onSuccess: refresh,
    onError: fail,
  });

  const picker = (
    <FriendPicker
      visible={moderator ? visible && picking : visible}
      testID="space-invite"
      title={t("invites.pick")}
      lead={t("invites.pickBody")}
      initial={[]}
      taken={invited.flatMap((entry) => (entry.user ? [entry.user.id] : []))}
      confirmLabel={t("invites.send")}
      busy={invite.isPending}
      onConfirm={(users) => {
        if (users.length === 0) return moderator ? setPicking(false) : onClose();
        invite.mutate(users.map((user) => user.id));
      }}
      onClose={() => (moderator ? setPicking(false) : onClose())}
    />
  );
  if (!moderator) return picker;

  return (
    <>
      <Sheet visible={visible && !picking} onClose={onClose} testID="space-invites-sheet">
        <View className="gap-3 px-3 pt-1 pb-2">
          <Text className="text-xl font-black text-ink">{t("invites.title")}</Text>
          {notRead(invites) ? (
            <NotRead query={invites} compact />
          ) : invited.length === 0 ? (
            <Text className="py-6 text-center text-sm font-bold text-ink-faint">
              {t("invites.empty")}
            </Text>
          ) : (
            <ScrollView className="max-h-80">
              {invited.map((entry) => (
                <UserRow key={entry.user?.id} user={entry.user}>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={revoke.isPending}
                    onPress={() => entry.user && revoke.mutate(entry.user.id)}
                  >
                    {t("invites.revoke")}
                  </Button>
                </UserRow>
              ))}
              <LoadMore query={invites} />
            </ScrollView>
          )}
          <Button
            testID="space-invites-add"
            block
            icon={<UserPlus size={18} color={colors["on-brand"]} />}
            onPress={() => setPicking(true)}
          >
            {t("invites.add")}
          </Button>
        </View>
      </Sheet>
      {picker}
    </>
  );
}
