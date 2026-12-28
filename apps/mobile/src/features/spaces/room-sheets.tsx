import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { spaces } from "@tokuly/api";
import { answerSpace, spacesKeys } from "@tokuly/core/spaces";
import { SPACES_ANSWERS } from "@tokuly/core/spaces/answers";
import {
  PIN_FIELD_OF_REASON,
  PIN_TEXT_MAX,
  PIN_URL_MAX,
  pinTextRule,
  pinUrlRule,
} from "@tokuly/core/spaces/rules";
import { UserPlus } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { Button } from "#/components/button";
import { SentFields, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { UserRow } from "#/components/identity";
import { LoadMore } from "#/components/load-more";
import { NotRead, notRead } from "#/components/page";
import { PeoplePickerSheet } from "#/components/people-picker";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { toast } from "#/components/toast";
import { useWrite } from "#/features/session/use-write";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { spaceClient, useBans, useSpaceInvites } from "./data";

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
  const save = useMutation({
    mutationFn: (pin: { text: string; url: string }) =>
      answerSpace(queryClient, space.id, spaceClient().setPin({ spaceId: space.id, ...pin })),
    onSuccess: (_response, pin) => {
      onDone();
      say(SPACES_ANSWERS, pin.text || pin.url ? "toast.pinned" : "toast.unpinned");
    },
  });
  const form = useAppForm({
    defaultValues: { text: space.pin?.text ?? "", url: space.pin?.url ?? "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        await save.mutateAsync({ text: value.text.trim(), url: value.url.trim() });
      } catch (error) {
        showRefusal(formApi, error, PIN_FIELD_OF_REASON, "spaces");
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const empty = useStore(form.store, ({ values }) => !values.text.trim() && !values.url.trim());
  return (
    <FormScrollView contentContainerClassName="gap-4 px-3 pt-1 pb-2">
      <View className="gap-1">
        <Text className="text-xl font-black text-ink">{t("pin.title")}</Text>
        <Text className="text-sm text-ink-soft">{t("pin.body")}</Text>
      </View>
      <SentFields sending={save.isPending}>
        <form.AppField name="text" validators={{ onChange: pinTextRule }}>
          {(field) => (
            <field.TextField
              namespace="spaces"
              testID="space-pin-text"
              label={t("pin.text")}
              placeholder={t("pin.textPlaceholder")}
              maxLength={PIN_TEXT_MAX}
              multiline
            />
          )}
        </form.AppField>
        <form.AppField name="url" validators={{ onChange: pinUrlRule }}>
          {(field) => (
            <field.TextField
              namespace="spaces"
              testID="space-pin-url"
              label={t("pin.url")}
              placeholder="https://"
              maxLength={PIN_URL_MAX}
              keyboardType="url"
              autoCapitalize="none"
            />
          )}
        </form.AppField>
      </SentFields>
      <form.AppForm>
        <form.SubmitButton
          testID="space-pin-save"
          size="lg"
          block
          disabled={empty || (save.isPending && !submitting)}
        >
          {t("pin.save")}
        </form.SubmitButton>
      </form.AppForm>
      {space.pin && (space.pin.text || space.pin.url) ? (
        <Button
          testID="space-pin-remove"
          variant="ghost"
          block
          disabled={save.isPending}
          onPress={() => save.mutate({ text: "", url: "" }, { onError: fail })}
        >
          {t("pin.unpin")}
        </Button>
      ) : null}
    </FormScrollView>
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
      say(SPACES_ANSWERS, response.invitedCount > 0 ? "toast.invited" : "toast.invitedNone", {
        count: response.invitedCount,
      });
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
    <PeoplePickerSheet
      visible={moderator ? visible && picking : visible}
      testID="space-invite"
      title={t("invites.pick")}
      description={t("invites.pickBody")}
      taken={invited.flatMap((entry) => (entry.user ? [entry.user.id] : []))}
      confirmLabel={t("invites.send")}
      loading={invite.isPending}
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

/** The people banned from the room, with a way to let them back in (the web's `BansDialog`). */
export function BansSheet({
  space,
  visible,
  onClose,
}: {
  space: spaces.Space;
  visible: boolean;
  onClose(): void;
}) {
  const { t } = useTranslation("spaces");
  const queryClient = useQueryClient();
  const bans = useBans(space.id, visible);
  const banned = bans.data?.pages.flatMap((page) => page.bans) ?? [];
  const unban = useWrite({
    scope: `spaces:bans:${space.id}`,
    namespace: "spaces",
    send: (account, userId: string) =>
      account.api.service(spaces.SpaceService).unbanUser({ spaceId: space.id, userId }),
    done: () => {
      void queryClient.invalidateQueries({ queryKey: spacesKeys.bans(space.id) });
      say(SPACES_ANSWERS, "toast.unbanned");
    },
  });
  return (
    <Sheet visible={visible} onClose={onClose} testID="space-bans-sheet">
      <View className="gap-3 px-3 pt-1 pb-2">
        <Text className="text-xl font-black text-ink">{t("bans.title")}</Text>
        {notRead(bans) ? (
          <NotRead query={bans} compact />
        ) : banned.length === 0 ? (
          <Text className="py-6 text-center text-sm font-bold text-ink-faint">
            {t("bans.empty")}
          </Text>
        ) : (
          <ScrollView className="max-h-80">
            {banned.map((ban) => (
              <UserRow key={ban.user?.id} user={ban.user}>
                <Button
                  testID={`unban-${ban.user?.handle}`}
                  size="sm"
                  variant="secondary"
                  disabled={unban.isPending}
                  onPress={() => ban.user && unban.write(ban.user.id)}
                >
                  {t("bans.unban")}
                </Button>
              </UserRow>
            ))}
            <LoadMore query={bans} />
          </ScrollView>
        )}
      </View>
    </Sheet>
  );
}
