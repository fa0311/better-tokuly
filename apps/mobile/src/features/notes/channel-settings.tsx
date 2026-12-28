import { useQuery, useQueryClient } from "@tanstack/react-query";
import { identity, notes } from "@tokuly/api";
import { channelKeys, channelQueries, storeChannel } from "@tokuly/core/notes";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { requiredRule } from "@tokuly/core/text-rules";
import { router } from "expo-router";
import { UserPlus } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { showRefusal, useAppForm } from "#/components/form";
import { UserRow } from "#/components/identity";
import { EmptyState, NotRead, notRead, Page } from "#/components/page";
import { Tabs } from "#/components/tabs";
import { useMe } from "#/features/session/store";
import { useWrite } from "#/features/session/use-write";
import { api } from "#/lib/api";
import { notThere } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { ChannelForm } from "./channel-form";

const NS = "channels";
const channelClient = () => api().service(notes.NoteChannelService);

type ManageTab = "edit" | "moderators" | "archive";

const leave = () => (router.canGoBack() ? router.back() : router.replace("/notes/channels"));

/**
 * `/notes/channel-settings/<id>`: a channel's settings for its owner and moderators, as the web's
 * dialog: editing it (not while archived), its moderators (the owner names and removes them; a
 * moderator may step down) and, for the owner, archiving it.
 */
export function ChannelSettingsScreen({ channelId }: { channelId: string }) {
  const { t } = useTranslation(NS);
  const channel = useQuery(channelQueries.channel(channelClient, channelId));
  const [chosen, setTab] = useState<ManageTab>();
  const data = channel.data;
  if (notThere(channel.error) || (data && !data.isOwner && !data.isModerator))
    return <EmptyState emoji="📺" title={t("notFound")} body={t("notFoundBody")} />;
  if (notRead(channel) || !data) return <NotRead query={channel} namespace={NS} />;
  const tabs: ManageTab[] = [
    ...(data.archived ? [] : (["edit"] as const)),
    "moderators",
    ...(data.isOwner ? (["archive"] as const) : []),
  ];
  const tab = tabs.find((each) => each === chosen) ?? tabs[0];
  return (
    <Page testID="channel-settings">
      <Tabs
        testID="channel-settings-tab"
        value={tab ?? "moderators"}
        onChange={setTab}
        items={tabs.map((value) => ({ value, label: t(`manage.tabs.${value}`) }))}
      />
      {tab === "edit" && <ChannelForm channel={data} onSaved={leave} />}
      {tab === "moderators" && <Moderators channel={data} />}
      {tab === "archive" && <Archive channel={data} />}
    </Page>
  );
}

function Moderators({ channel }: { channel: notes.NoteChannel }) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const myId = useMe()?.user?.id ?? "";
  const queryClient = useQueryClient();
  const moderators = useQuery(channelQueries.moderators(channelClient, channel.id));
  const reload = () => {
    void queryClient.invalidateQueries({ queryKey: channelKeys.moderators(channel.id) });
    void queryClient.invalidateQueries({ queryKey: channelKeys.channel(channel.id) });
    void queryClient.invalidateQueries({ queryKey: channelKeys.lists });
  };
  const scope = `channel-moderators-${channel.id}`;
  const add = useWrite({
    scope,
    namespace: NS,
    send: async (account, handle: string) => {
      const { profile } = await account.api
        .service(identity.ProfileService)
        .getProfile({ by: { case: "handle", value: handle } });
      return account.api
        .service(notes.NoteChannelService)
        .addChannelModerator({ channelId: channel.id, userId: profile?.user?.id ?? "" });
    },
    done: () => {
      form.reset();
      say(NOTES_ANSWERS, "channels:manage.added");
      reload();
    },
  });
  const remove = useWrite({
    scope,
    namespace: NS,
    once: true,
    send: (account, userId: string) =>
      account.api
        .service(notes.NoteChannelService)
        .removeChannelModerator({ channelId: channel.id, userId }),
    done: (_, userId) => {
      reload();
      say(
        NOTES_ANSWERS,
        userId === myId ? "channels:manage.stepDownDone" : "channels:manage.removed",
      );
      if (userId === myId) leave();
    },
  });
  const form = useAppForm({
    defaultValues: { handle: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        await add.send(value.handle.trim().replace(/^@/, ""));
      } catch (error) {
        showRefusal(formApi, error, { USER_NOT_FOUND: "handle" }, NS);
      }
    },
  });
  return (
    <View className="gap-4">
      <Text className="text-sm text-ink-soft">{t("manage.moderatorsLead")}</Text>
      {channel.isOwner && (
        <View className="gap-2">
          <form.AppField name="handle" validators={{ onChange: requiredRule("USER_NOT_FOUND") }}>
            {(field) => (
              <field.TextField
                namespace={NS}
                testID="channel-moderator-handle"
                label={t("manage.addLabel")}
                placeholder={t("manage.addPlaceholder")}
                autoCapitalize="none"
                autoCorrect={false}
              />
            )}
          </form.AppField>
          <form.AppForm>
            <form.SubmitButton
              testID="channel-moderator-add"
              block
              icon={<UserPlus size={16} color={colors["on-brand"]} />}
            >
              {t("manage.add")}
            </form.SubmitButton>
          </form.AppForm>
        </View>
      )}
      {notRead(moderators) ? (
        <NotRead query={moderators} compact namespace={NS} />
      ) : moderators.data?.length ? (
        <View className="overflow-hidden rounded-card bg-surface">
          {moderators.data.map((user) => (
            <UserRow key={user.id} testID={`moderator-${user.handle}`} user={user}>
              {channel.isOwner && (
                <Button
                  testID={`moderator-remove-${user.handle}`}
                  variant="ghost"
                  size="sm"
                  loading={remove.asked === user.id}
                  onPress={() => remove.write(user.id)}
                >
                  {t("manage.remove")}
                </Button>
              )}
            </UserRow>
          ))}
        </View>
      ) : (
        <Text className="rounded-2xl bg-surface-2 px-4 py-3 text-sm font-bold text-ink-soft">
          {t("manage.moderatorsEmpty")}
        </Text>
      )}
      {channel.isModerator && !channel.isOwner && (
        <Button
          testID="channel-step-down"
          variant="secondary"
          loading={remove.isPending}
          onPress={() =>
            remove.ask(
              {
                title: t("manage.stepDownTitle"),
                description: t("manage.stepDownBody"),
                confirmLabel: t("manage.stepDown"),
                danger: true,
              },
              myId,
            )
          }
        >
          {t("manage.stepDown")}
        </Button>
      )}
    </View>
  );
}

function Archive({ channel }: { channel: notes.NoteChannel }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const archive = useWrite({
    scope: `channel-${channel.id}`,
    namespace: NS,
    once: true,
    send: (account, archived: boolean) =>
      account.api
        .service(notes.NoteChannelService)
        .archiveChannel({ channelId: channel.id, archived }),
    done: ({ channel: updated }) => {
      if (updated) storeChannel(queryClient, updated);
      say(
        NOTES_ANSWERS,
        updated?.archived ? "channels:manage.archivedDone" : "channels:manage.unarchivedDone",
      );
      leave();
    },
  });
  return (
    <View className="gap-4">
      <Text className="text-sm text-ink-soft">{t("manage.archiveLead")}</Text>
      {channel.archived ? (
        <Button
          testID="channel-unarchive"
          variant="lime"
          loading={archive.isPending}
          onPress={() => archive.write(false)}
        >
          {t("manage.unarchive")}
        </Button>
      ) : (
        <Button
          testID="channel-archive"
          variant="danger"
          loading={archive.isPending}
          onPress={() =>
            archive.ask(
              {
                title: t("manage.archiveTitle"),
                description: t("manage.archiveBody"),
                confirmLabel: t("manage.archive"),
                danger: true,
              },
              true,
            )
          }
        >
          {t("manage.archive")}
        </Button>
      )}
    </View>
  );
}
