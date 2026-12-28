import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { identity, live, toMillis } from "@tokuly/api";
import {
  appointModerator,
  BANNED_WORD_LENGTH,
  BANNED_WORDS_MAX,
  changeBannedWords,
  checkStanding,
  liveKeys,
  moderationPage,
  RAID_POLICIES,
  raidPolicyKey,
} from "@tokuly/core/live";
import { LIVE_ANSWERS } from "@tokuly/core/live/answers";
import { BANNED_WORD_FIELD_OF_REASON, bannedWordRule } from "@tokuly/core/live/rules";
import { router } from "expo-router";
import { Plus, X } from "lucide-react-native";
import { Fragment, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { refuseField, showRefusal, useAppForm } from "#/components/form";
import { SelectField } from "#/components/form-rows";
import { UserRow, useNameOf } from "#/components/identity";
import { LoadMore } from "#/components/load-more";
import { LoadFailed, Page, Section, Skeleton, Spinner } from "#/components/page";
import { FieldRow } from "#/components/text-field";
import { toast } from "#/components/toast";
import { ChannelPicker } from "#/features/video/studio/channel-picker";
import { useStudioChannel } from "#/features/video/studio/data";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import {
  useBannedWords,
  useModeratedChannels,
  useModerators,
  useRaidSettings,
  useRestrictions,
} from "../data";
import { formatMoment } from "../parts";
import { NoChannel } from "./parts";
import { useWrite } from "./write";

/**
 * `/studio/live/moderation?channel=<id>`: a channel's moderators, timeouts and bans, banned words and
 * whose raids it takes. A moderator who is not the streamer gets what the server lets them do on it.
 */
export function ModerationScreen({ asked }: { asked?: string }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("live");
  const queryClient = useQueryClient();
  const { query: own, channels: ownChannels, channel: studioChannel, select } = useStudioChannel();
  const moderated = useModeratedChannels();
  const page = moderationPage({
    own,
    ownChannels,
    moderated,
    moderatedChannels: moderated.data ?? [],
    asked,
    studioChannelId: studioChannel?.summary?.id,
  });
  if (page.state === "failed") {
    const { query } = page;
    return (
      <LoadFailed
        testID="moderation-error"
        error={query.error}
        namespace="live"
        retry={() => void query.refetch()}
      />
    );
  }
  if (page.state === "none")
    return (
      <Page>
        <NoChannel />
      </Page>
    );
  if (page.state !== "channel") return <Spinner />;
  const { summary, own: streamer } = page.channel;
  const channelId = summary.id;
  return (
    <Page
      testID="live-moderation"
      refresh={() =>
        Promise.all([
          moderated.refetch(),
          queryClient.refetchQueries({ queryKey: liveKeys.moderation(channelId) }),
        ])
      }
    >
      {page.channels.length > 1 && (
        <View className="-mx-4">
          <ChannelPicker
            channels={page.channels}
            selectedId={channelId}
            onSelect={(id) => {
              // The rest of the studio works on the person's own channels only.
              if (ownChannels.some((channel) => channel.summary?.id === id)) select(id);
              router.setParams({ channel: id });
            }}
          />
        </View>
      )}
      {page.incomplete && (
        <View className="gap-2">
          <Text className="px-1 text-sm font-bold text-ink-soft">
            {t("moderation.moderatedFailed")}
          </Text>
          <LoadFailed
            compact
            testID="moderated-error"
            error={moderated.error}
            namespace="live"
            retry={() => void moderated.refetch()}
          />
        </View>
      )}
      {!streamer && (
        <Text testID="as-moderator" className="px-1 text-sm font-bold text-ink-soft">
          {t("moderation.asModerator", { name: nameOf({ channel: summary }) })}
        </Text>
      )}
      <Fragment key={channelId}>
        {streamer && <Moderators channelId={channelId} />}
        <Restrictions channelId={channelId} />
        <BannedWords channelId={channelId} canChange={streamer} />
        {streamer && <Raids channelId={channelId} />}
      </Fragment>
    </Page>
  );
}

/** What stands in a section until its list is there: the wait, the failure, or that it is empty. */
function Waiting({
  query,
  testID,
  empty,
}: {
  query: { isPending: boolean; isLoadingError: boolean; error: unknown; refetch(): unknown };
  testID: string;
  empty: string;
}) {
  if (query.isPending) return <Skeleton className="h-14 w-full" />;
  if (query.isLoadingError)
    return (
      <LoadFailed
        compact
        testID={`${testID}-error`}
        error={query.error}
        namespace="live"
        retry={() => void query.refetch()}
      />
    );
  return (
    <Text testID={`${testID}-empty`} className="px-4 py-4 text-sm font-bold text-ink-faint">
      {empty}
    </Text>
  );
}

/** A field with its button beside it: what is typed is added to the list under it. */
function AddRow({
  action,
  disabled,
  testID,
  form,
  children,
}: {
  action: string;
  disabled: boolean;
  testID: string;
  form: Pick<ReturnType<typeof useAppForm>, "AppForm" | "SubmitButton">;
  children: ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <FieldRow className="flex-row items-end gap-2 border-b border-line p-4">
      <View className="flex-1">{children}</View>
      <View className="pb-1">
        <form.AppForm>
          <form.SubmitButton
            testID={`${testID}-add`}
            icon={<Plus size={16} color={colors["on-brand"]} />}
            disabled={disabled}
          >
            {action}
          </form.SubmitButton>
        </form.AppForm>
      </View>
    </FieldRow>
  );
}

/** The people who help keep the channel's chats in order: appointed by handle, dismissed. */
function Moderators({ channelId }: { channelId: string }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("live");
  const queryClient = useQueryClient();
  const query = useModerators(channelId);
  const refresh = () =>
    void queryClient.invalidateQueries({ queryKey: liveKeys.moderators(channelId) });
  const add = useWrite(
    `moderators-${channelId}`,
    (account, wanted: string) =>
      appointModerator(
        () => account.api.service(identity.ProfileService),
        () => account.api.service(live.LiveChatService),
        channelId,
        wanted,
      ),
    (response) => {
      if (!response) return;
      say(LIVE_ANSWERS, "moderation.added", { name: nameOf({ user: response.moderator?.user }) });
      refresh();
    },
  );
  const form = useAppForm({
    defaultValues: { handle: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        const answer = await add.send(value.handle);
        if (answer === null) refuseField(formApi, "handle", t("moderation.noSuchUser"));
        // What was typed for the next one meanwhile stays.
        else if (answer && formApi.state.values.handle === value.handle) formApi.reset();
      } catch (error) {
        showRefusal(formApi, error, {}, "live");
      }
    },
  });
  const typed = useStore(form.store, (state) => state.values.handle.trim() !== "");
  const remove = useWrite(
    `moderators-${channelId}`,
    (account, userId: string) =>
      account.api.service(live.LiveChatService).removeModerator({ channelId, userId }),
    () => {
      say(LIVE_ANSWERS, "moderation.removed");
      refresh();
    },
  );
  return (
    <Section title={t("moderation.moderators")} lead={t("moderation.moderatorsLead")}>
      <AddRow testID="moderator-handle" action={t("moderation.add")} form={form} disabled={!typed}>
        {/* The rule is that there is one, which the button says; a refusal needs its line. */}
        <form.AppField name="handle" validators={{ onChange: () => undefined }}>
          {(field) => (
            <field.TextField
              namespace="live"
              testID="moderator-handle"
              label={t("moderation.handle")}
              placeholder="@handle"
              autoCapitalize="none"
              autoCorrect={false}
              sends
              returnKeyType="done"
            />
          )}
        </form.AppField>
      </AddRow>
      {query.data?.length ? (
        query.data.map((moderator) => (
          <UserRow key={moderator.user?.id} user={moderator.user} size="sm">
            <RowButton
              testID={`moderator-remove-${moderator.user?.handle}`}
              loading={remove.isPending && remove.asked === moderator.user?.id}
              onPress={() => remove.write(moderator.user?.id ?? "")}
            >
              {t("moderation.remove")}
            </RowButton>
          </UserRow>
        ))
      ) : (
        <Waiting testID="moderators" query={query} empty={t("moderation.noModerators")} />
      )}
    </Section>
  );
}

function RowButton({
  children,
  ...button
}: {
  children: string;
  testID: string;
  loading: boolean;
  onPress(): void;
}): ReactNode {
  return (
    <Button size="sm" variant="secondary" {...button}>
      {children}
    </Button>
  );
}

/** Who is timed out or banned on the channel, and the way to let them back in. */
function Restrictions({ channelId }: { channelId: string }) {
  const { t, i18n } = useTranslation("live");
  const queryClient = useQueryClient();
  const query = useRestrictions(channelId);
  const lift = useWrite(
    `restrictions-${channelId}`,
    (account, userId: string) =>
      account.api.service(live.LiveChatService).unrestrictChatUser({ channelId, userId }),
    () => {
      say(LIVE_ANSWERS, "moderation.lifted");
      void queryClient.invalidateQueries({ queryKey: liveKeys.restrictions(channelId) });
    },
    {
      failed: (error) => {
        toast.error(errorMessage(error, { namespace: "live" }));
        checkStanding(queryClient, error);
      },
    },
  );
  const restrictions = query.data?.pages.flatMap((page) => page.restrictions) ?? [];
  return (
    <Section title={t("moderation.restrictions")} lead={t("moderation.restrictionsLead")}>
      {restrictions.length > 0 ? (
        restrictions.map((restriction) => (
          <UserRow
            key={restriction.user?.id}
            user={restriction.user}
            size="sm"
            note={[
              restriction.expiresAt
                ? t("moderation.until", {
                    time: formatMoment(toMillis(restriction.expiresAt), i18n.language),
                  })
                : t("moderation.forGood"),
              restriction.reason,
            ]
              .filter(Boolean)
              .join(" · ")}
          >
            <RowButton
              testID={`restriction-lift-${restriction.user?.handle}`}
              loading={lift.isPending && lift.asked === restriction.user?.id}
              onPress={() => lift.write(restriction.user?.id ?? "")}
            >
              {t("moderation.lift")}
            </RowButton>
          </UserRow>
        ))
      ) : (
        <Waiting testID="restrictions" query={query} empty={t("moderation.noRestrictions")} />
      )}
      <LoadMore button testID="restrictions-more" query={query} />
    </Section>
  );
}

/** Words that may not appear in the channel's chats: the streamer changes them, moderators read them. */
function BannedWords({ channelId, canChange }: { channelId: string; canChange: boolean }) {
  const { t } = useTranslation("live");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const query = useBannedWords(channelId);
  const words = query.data ?? [];
  const save = useWrite(
    `banned-words-${channelId}`,
    (account, change: { add: string } | { remove: string }) =>
      changeBannedWords(() => account.api.service(live.LiveChatService), channelId, change),
    (stored) => {
      queryClient.setQueryData(liveKeys.bannedWords(channelId), stored);
    },
  );
  const form = useAppForm({
    defaultValues: { word: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        const stored = await save.send({ add: value.word.trim() });
        // What was typed for the next one meanwhile stays.
        if (stored && formApi.state.values.word === value.word) formApi.reset();
      } catch (error) {
        showRefusal(formApi, error, BANNED_WORD_FIELD_OF_REASON, "live");
      }
    },
  });
  const typed = useStore(form.store, (state) => state.values.word.trim() !== "");
  return (
    <Section title={t("moderation.words")} lead={t("moderation.wordsLead")}>
      {canChange && (
        <AddRow
          testID="banned-word"
          action={t("moderation.addWord")}
          form={form}
          disabled={!typed || save.isPending || words.length >= BANNED_WORDS_MAX}
        >
          <form.AppField name="word" validators={{ onChange: bannedWordRule }}>
            {(field) => (
              <field.TextField
                namespace="live"
                testID="banned-word"
                label={t("moderation.word")}
                maxLength={BANNED_WORD_LENGTH}
                autoCapitalize="none"
                autoCorrect={false}
                sends
                returnKeyType="done"
              />
            )}
          </form.AppField>
        </AddRow>
      )}
      {words.length > 0 ? (
        <View testID="banned-words" className="flex-row flex-wrap gap-2 p-4">
          {words.map((existing) => (
            <View
              key={existing}
              className={`h-10 flex-row items-center gap-1 rounded-full bg-surface-2 pl-3 ${canChange ? "pr-1" : "pr-3"}`}
            >
              <Text className="text-sm font-bold text-ink">{existing}</Text>
              {canChange && (
                <Pressable
                  testID={`banned-word-remove-${existing}`}
                  accessibilityRole="button"
                  accessibilityLabel={t("moderation.removeWord", { word: existing })}
                  disabled={save.isPending}
                  hitSlop={6}
                  onPress={() => save.write({ remove: existing })}
                  className="size-8 items-center justify-center rounded-full active:bg-surface-3"
                >
                  <X size={14} color={colors["ink-soft"]} />
                </Pressable>
              )}
            </View>
          ))}
        </View>
      ) : (
        <Waiting testID="banned-words" query={query} empty={t("moderation.noWords")} />
      )}
    </Section>
  );
}

/** Whose raids the channel takes; the server's hourly limit is told with it. */
function Raids({ channelId }: { channelId: string }) {
  const { t } = useTranslation("live");
  const queryClient = useQueryClient();
  const query = useRaidSettings(channelId);
  const save = useWrite(
    `raids-${channelId}`,
    (account, acceptFrom: live.RaidPolicy) =>
      account.api.service(live.LiveStreamService).setRaidSettings({ channelId, acceptFrom }),
    (response) => {
      queryClient.setQueryData(liveKeys.raidSettings(channelId), response.settings ?? null);
      say(LIVE_ANSWERS, "raid.saved");
    },
  );
  const settings = query.data;
  return (
    <Section
      title={t("raid.settingsTitle")}
      lead={settings ? t("raid.settingsLead", { max: settings.maxPerHour }) : undefined}
    >
      {settings ? (
        <SelectField
          testID="raid-policy"
          label={t("raid.settingsLabel")}
          // The choice being saved while it is; afterwards the stored one.
          value={raidPolicyKey(save.asked ?? settings.acceptFrom)}
          onChange={(key) => {
            const choice = RAID_POLICIES.find((option) => option.key === key);
            if (choice) save.write(choice.value);
          }}
          options={RAID_POLICIES.map((option) => ({
            value: option.key,
            label: t(`raid.from.${option.key}`),
          }))}
        />
      ) : (
        <Waiting testID="raid-settings" query={query} empty="" />
      )}
    </Section>
  );
}
