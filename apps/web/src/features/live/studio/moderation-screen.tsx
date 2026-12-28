import { useStore } from "@tanstack/react-form";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { identity, type live, toMillis } from "@tokuly/api";
import {
  appointModerator,
  BANNED_WORD_LENGTH,
  BANNED_WORDS_MAX,
  changeBannedWords,
  checkStanding,
  liveQueries,
  moderationPage,
  RAID_POLICIES,
  raidPolicyKey,
} from "@tokuly/core/live";
import { LIVE_ANSWERS } from "@tokuly/core/live/answers";
import { BANNED_WORD_FIELD_OF_REASON, bannedWordRule } from "@tokuly/core/live/rules";
import { Plus, UserMinus, X } from "lucide-react";
import { Fragment } from "react";
import { toast } from "sonner";
import { UserName, UserRow, useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { FieldRow } from "#/components/ui/field";
import { refuseField, showRefusal, useAppForm } from "#/components/ui/form";
import { Held } from "#/components/ui/held";
import { LoadFailed } from "#/components/ui/load-failed";
import { LoadMore } from "#/components/ui/load-more";
import { Page } from "#/components/ui/page";
import { SelectField } from "#/components/ui/select";
import { PaneSpinner } from "#/components/ui/spinner";
import { ChannelPicker } from "#/features/creator-studio/channel-picker";
import { selectStudioChannel, useStudioChannel } from "#/features/creator-studio/channel-selection";
import { api } from "#/lib/api";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { chatClient, liveKeys, streamClient, useModeratedChannels } from "../api";
import { formatMoment } from "../parts";
import { NoChannel, Section } from "./shared";

const profileClient = () => api().service(identity.ProfileService);
const fail = (error: unknown) => toast.error(errorMessage(error, { namespace: "live" }));

/** An empty list says so once it is read, and a failed read offers another go. */
function Nothing({
  query,
  children,
}: {
  query: { isPending: boolean; isLoadingError: boolean; error: unknown; refetch(): unknown };
  children: string;
}) {
  if (query.isPending) return <Held />;
  if (query.isLoadingError)
    return <LoadFailed error={query.error} namespace="live" retry={() => void query.refetch()} />;
  return <p className="text-sm font-bold text-ink-faint">{children}</p>;
}

/** The people who help keep the channel's chats in order: appoint by handle, dismiss. */
function Moderators({ channelId }: { channelId: string }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("live");
  const queryClient = useQueryClient();
  const query = useQuery(liveQueries.moderators(chatClient, channelId));
  const refresh = () => queryClient.invalidateQueries({ queryKey: liveKeys.moderators(channelId) });
  const form = useAppForm({
    defaultValues: { handle: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        const response = await appointModerator(profileClient, chatClient, channelId, value.handle);
        if (!response) {
          refuseField(formApi, "handle", t("moderation.noSuchUser"));
          return;
        }
        // What was typed for the next one meanwhile stays.
        if (formApi.state.values.handle === value.handle) formApi.reset();
        say(LIVE_ANSWERS, "moderation.added", { name: nameOf({ user: response.moderator?.user }) });
        void refresh();
      } catch (error) {
        showRefusal(formApi, error, {}, "live");
      }
    },
  });
  const typed = useStore(form.store, (state) => state.values.handle.trim() !== "");
  const remove = useMutation({
    mutationFn: (userId: string) => chatClient().removeModerator({ channelId, userId }),
    onSuccess: () => {
      say(LIVE_ANSWERS, "moderation.removed");
      void refresh();
    },
    onError: fail,
  });
  return (
    <Section title={t("moderation.moderators")} lead={t("moderation.moderatorsLead")}>
      <form.AppForm>
        <form.Form>
          <FieldRow className="flex items-end gap-2">
            {/* The rule is that there is one, which the button says; a refusal needs its line. */}
            <form.AppField name="handle" validators={{ onChange: () => undefined }}>
              {(field) => (
                <field.TextField
                  className="min-w-0 flex-1"
                  namespace="live"
                  label={t("moderation.handle")}
                  placeholder="@handle"
                  autoCapitalize="none"
                />
              )}
            </form.AppField>
            <form.SubmitButton disabled={!typed} icon={<Plus className="size-4" />}>
              {t("moderation.add")}
            </form.SubmitButton>
          </FieldRow>
        </form.Form>
      </form.AppForm>
      {query.data?.length ? (
        <ul className="flex flex-col" data-testid="moderators">
          {query.data.map((moderator) => (
            <li key={moderator.user?.id}>
              <UserRow user={moderator.user} size="sm" className="py-2">
                <Button
                  variant="ghost"
                  size="sm"
                  icon={<UserMinus className="size-4" />}
                  onClick={() => remove.mutate(moderator.user?.id ?? "")}
                >
                  {t("moderation.remove")}
                </Button>
              </UserRow>
            </li>
          ))}
        </ul>
      ) : (
        <Nothing query={query}>{t("moderation.noModerators")}</Nothing>
      )}
    </Section>
  );
}

/** Who is timed out or banned on the channel, and the way to let them back in. */
function Restrictions({ channelId }: { channelId: string }) {
  const { t, i18n } = useTranslation("live");
  const queryClient = useQueryClient();
  const query = useInfiniteQuery(liveQueries.restrictions(chatClient, channelId));
  const lift = useMutation({
    mutationFn: (userId: string) => chatClient().unrestrictChatUser({ channelId, userId }),
    onSuccess: () => {
      say(LIVE_ANSWERS, "moderation.lifted");
      void queryClient.invalidateQueries({ queryKey: liveKeys.restrictions(channelId) });
    },
    onError: (error) => {
      fail(error);
      checkStanding(queryClient, error);
    },
  });
  const restrictions = query.data?.pages.flatMap((page) => page.restrictions) ?? [];
  return (
    <Section title={t("moderation.restrictions")} lead={t("moderation.restrictionsLead")}>
      {restrictions.length === 0 ? (
        <Nothing query={query}>{t("moderation.noRestrictions")}</Nothing>
      ) : (
        <ul className="flex flex-col" data-testid="restrictions">
          {restrictions.map((restriction) => (
            <li key={restriction.user?.id} className="flex items-center gap-3 py-2">
              <Avatar user={restriction.user} size="sm" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold">
                  <UserName user={restriction.user} link={false} />
                </span>
                <span className="block truncate text-sm text-ink-soft">
                  {restriction.expiresAt
                    ? t("moderation.until", {
                        time: formatMoment(toMillis(restriction.expiresAt), i18n.language),
                      })
                    : t("moderation.forGood")}
                  {restriction.reason && ` · ${restriction.reason}`}
                </span>
              </span>
              <Button
                variant="ghost"
                size="sm"
                loading={lift.isPending && lift.variables === restriction.user?.id}
                onClick={() => lift.mutate(restriction.user?.id ?? "")}
              >
                {t("moderation.lift")}
              </Button>
            </li>
          ))}
        </ul>
      )}
      <LoadMore query={query} />
    </Section>
  );
}

/** Words that may not appear in the channel's chats: the streamer changes them, moderators read them. */
function BannedWords({ channelId, canChange }: { channelId: string; canChange: boolean }) {
  const { t } = useTranslation("live");
  const queryClient = useQueryClient();
  const query = useQuery(liveQueries.bannedWords(chatClient, channelId));
  const words = query.data ?? [];
  const store = (stored: string[]) =>
    queryClient.setQueryData(liveKeys.bannedWords(channelId), stored);
  const remove = useMutation({
    mutationFn: (word: string) => changeBannedWords(chatClient, channelId, { remove: word }),
    onSuccess: store,
    onError: fail,
  });
  const form = useAppForm({
    defaultValues: { word: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        store(await changeBannedWords(chatClient, channelId, { add: value.word.trim() }));
        if (formApi.state.values.word === value.word) formApi.reset();
      } catch (error) {
        showRefusal(formApi, error, BANNED_WORD_FIELD_OF_REASON, "live");
      }
    },
  });
  const typed = useStore(form.store, (state) => state.values.word.trim() !== "");
  const adding = useStore(form.store, (state) => state.isSubmitting);
  return (
    <Section title={t("moderation.words")} lead={t("moderation.wordsLead")}>
      {canChange && (
        <form.AppForm>
          <form.Form>
            <FieldRow className="flex items-end gap-2">
              <form.AppField name="word" validators={{ onChange: bannedWordRule }}>
                {(field) => (
                  <field.TextField
                    namespace="live"
                    label={t("moderation.word")}
                    className="min-w-0 flex-1"
                    maxLength={BANNED_WORD_LENGTH}
                  />
                )}
              </form.AppField>

              <form.SubmitButton
                disabled={!typed || remove.isPending || words.length >= BANNED_WORDS_MAX}
                icon={<Plus className="size-4" />}
              >
                {t("moderation.addWord")}
              </form.SubmitButton>
            </FieldRow>
          </form.Form>
        </form.AppForm>
      )}
      {words.length > 0 ? (
        <ul className="flex flex-wrap gap-2" data-testid="banned-words">
          {words.map((existing) => (
            <li
              key={existing}
              className={cn(
                "flex h-9 items-center gap-1 rounded-full bg-surface-2 pl-3 text-sm font-bold",
                canChange ? "pr-1" : "pr-3",
              )}
            >
              {existing}
              {canChange && (
                <button
                  type="button"
                  aria-label={t("moderation.removeWord", { word: existing })}
                  disabled={remove.isPending || adding}
                  onClick={() => remove.mutate(existing)}
                  className="grid size-7 place-items-center rounded-full hover:bg-surface-3"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <Nothing query={query}>{t("moderation.noWords")}</Nothing>
      )}
    </Section>
  );
}

/** Whose raids the channel takes (#978); the server's hourly limit is told with it. */
function RaidSettings({ channelId }: { channelId: string }) {
  const { t } = useTranslation("live");
  const queryClient = useQueryClient();
  const query = useQuery(liveQueries.raidSettings(streamClient, channelId));
  const save = useMutation({
    mutationFn: (acceptFrom: live.RaidPolicy) =>
      streamClient().setRaidSettings({ channelId, acceptFrom }),
    onSuccess: ({ settings }) => {
      queryClient.setQueryData(liveKeys.raidSettings(channelId), settings ?? null);
      say(LIVE_ANSWERS, "raid.saved");
    },
    onError: fail,
  });
  const settings = query.data;
  return (
    <Section
      title={t("raid.settingsTitle")}
      lead={t("raid.settingsLead", { max: settings?.maxPerHour ?? 0 })}
    >
      {settings && (
        <SelectField
          label={t("raid.settingsLabel")}
          // The choice being saved while it is; afterwards the stored one (a refused save keeps
          // the old, though the mutation still holds what was asked).
          value={raidPolicyKey(save.isPending ? save.variables : settings.acceptFrom)}
          disabled={save.isPending}
          onChange={(key) => {
            const choice = RAID_POLICIES.find((option) => option.key === key);
            if (choice) save.mutate(choice.value);
          }}
          options={RAID_POLICIES.map((option) => ({
            value: option.key,
            label: t(`raid.from.${option.key}`),
          }))}
        />
      )}
      {query.isLoadingError && (
        <LoadFailed error={query.error} namespace="live" retry={() => void query.refetch()} />
      )}
    </Section>
  );
}

/**
 * `/studio/live/moderation?channel=<id>`: a channel's timeouts and bans, moderators, banned words and
 * raids. A moderator who is not the streamer gets what the server lets them do on it.
 */
export function ModerationScreen({ asked }: { asked: string | undefined }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("live");
  const navigate = useNavigate();
  const { query: own, channels: ownChannels, channel: studioChannel } = useStudioChannel();
  const moderated = useModeratedChannels();
  const page = moderationPage({
    own,
    ownChannels,
    moderated,
    moderatedChannels: moderated.data ?? [],
    asked,
    studioChannelId: studioChannel?.summary?.id,
  });
  const select = (channelId: string) => {
    // The rest of the studio works on the person's own channels only.
    if (ownChannels.some(({ summary }) => summary?.id === channelId))
      selectStudioChannel(channelId);
    void navigate({
      to: "/studio/live/moderation",
      search: { channel: channelId },
      replace: true,
    });
  };
  let content = <PaneSpinner />;
  if (page.state === "failed") {
    const { query } = page;
    content = (
      <LoadFailed error={query.error} namespace="live" retry={() => void query.refetch()} />
    );
  } else if (page.state === "none") {
    content = <NoChannel />;
  } else if (page.state === "channel") {
    const { summary, own: streamer } = page.channel;
    content = (
      <div className="flex flex-col gap-4">
        <ChannelPicker
          className="mb-4"
          channels={page.channels}
          selectedId={summary.id}
          onSelect={select}
        />
        {page.incomplete && (
          <div>
            <p className="text-sm font-bold text-ink-soft">{t("moderation.moderatedFailed")}</p>
            <LoadFailed
              error={moderated.error}
              namespace="live"
              retry={() => void moderated.refetch()}
            />
          </div>
        )}
        {!streamer && (
          <p className="text-sm font-bold text-ink-soft" data-testid="as-moderator">
            {t("moderation.asModerator", { name: nameOf({ channel: summary }) })}
          </p>
        )}
        <Fragment key={summary.id}>
          {streamer && <Moderators channelId={summary.id} />}
          <Restrictions channelId={summary.id} />
          <BannedWords channelId={summary.id} canChange={streamer} />
          {streamer && <RaidSettings channelId={summary.id} />}
        </Fragment>
      </div>
    );
  }
  return (
    // Opened from the studio and from any stream one moderates: back is where the person came from.
    <Page title={t("moderation.title")} back={{ fallback: "/studio/live" }}>
      {content}
    </Page>
  );
}
