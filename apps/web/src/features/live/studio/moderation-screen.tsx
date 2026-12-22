import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { identity, type live, toMillis } from "@tokuly/api";
import {
  appointModerator,
  BANNED_WORD_LENGTH,
  BANNED_WORDS_MAX,
  changeBannedWords,
  liveQueries,
  RAID_POLICIES,
  raidPolicyKey,
} from "@tokuly/core/live";
import { Plus, UserMinus, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { nameOf, UserName, UserRow } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { TextField } from "#/components/ui/field";
import { LoadFailed } from "#/components/ui/load-failed";
import { LoadMore } from "#/components/ui/load-more";
import { Page } from "#/components/ui/page";
import { SelectField } from "#/components/ui/select";
import { PaneSpinner } from "#/components/ui/spinner";
import { ChannelPicker } from "#/features/creator-studio/channel-picker";
import { useStudioChannel } from "#/features/creator-studio/channel-selection";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { chatClient, liveKeys, streamClient } from "../api";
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
  if (query.isPending) return null;
  if (query.isLoadingError)
    return <LoadFailed error={query.error} namespace="live" retry={() => void query.refetch()} />;
  return <p className="text-sm font-bold text-ink-faint">{children}</p>;
}

/** The people who help keep the channel's chats in order: appoint by handle, dismiss. */
function Moderators({ channelId }: { channelId: string }) {
  const { t } = useTranslation("live");
  const queryClient = useQueryClient();
  const [handle, setHandle] = useState("");
  const query = useQuery(liveQueries.moderators(chatClient, channelId));
  const refresh = () => queryClient.invalidateQueries({ queryKey: liveKeys.moderators(channelId) });
  const add = useMutation({
    mutationFn: (wanted: string) => appointModerator(profileClient, chatClient, channelId, wanted),
    onSuccess: (response, wanted) => {
      if (!response) {
        toast.error(t("moderation.noSuchUser"));
        return;
      }
      // What was typed for the next one meanwhile stays.
      setHandle((typed) => (typed === wanted ? "" : typed));
      toast.success(t("moderation.added", { name: nameOf({ user: response.moderator?.user }) }));
      void refresh();
    },
    onError: fail,
  });
  const remove = useMutation({
    mutationFn: (userId: string) => chatClient().removeModerator({ channelId, userId }),
    onSuccess: () => {
      toast.success(t("moderation.removed"));
      void refresh();
    },
    onError: fail,
  });
  return (
    <Section title={t("moderation.moderators")} lead={t("moderation.moderatorsLead")}>
      <form
        className="flex items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (handle.trim()) add.mutate(handle);
        }}
      >
        <TextField
          className="min-w-0 flex-1"
          label={t("moderation.handle")}
          placeholder="@handle"
          value={handle}
          autoCapitalize="none"
          onChange={(event) => setHandle(event.target.value)}
        />
        <Button
          type="submit"
          className="mb-0.5"
          loading={add.isPending}
          disabled={!handle.trim()}
          icon={<Plus className="size-4" />}
        >
          {t("moderation.add")}
        </Button>
      </form>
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
      toast.success(t("moderation.lifted"));
      void queryClient.invalidateQueries({ queryKey: liveKeys.restrictions(channelId) });
    },
    onError: fail,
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

/** Words that may not appear in the channel's chats. */
function BannedWords({ channelId }: { channelId: string }) {
  const { t } = useTranslation("live");
  const queryClient = useQueryClient();
  const [word, setWord] = useState("");
  const query = useQuery(liveQueries.bannedWords(chatClient, channelId));
  const words = query.data ?? [];
  const save = useMutation({
    mutationFn: (change: { add: string } | { remove: string }) =>
      changeBannedWords(chatClient, channelId, change),
    onSuccess: (stored, change) => {
      queryClient.setQueryData(liveKeys.bannedWords(channelId), stored);
      if ("add" in change) setWord((typed) => (typed.trim() === change.add ? "" : typed));
    },
    onError: fail,
  });
  return (
    <Section title={t("moderation.words")} lead={t("moderation.wordsLead")}>
      <form
        className="flex items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const next = word.trim();
          if (next) save.mutate({ add: next });
        }}
      >
        <TextField
          className="min-w-0 flex-1"
          label={t("moderation.word")}
          value={word}
          maxLength={BANNED_WORD_LENGTH}
          onChange={(event) => setWord(event.target.value)}
        />
        <Button
          type="submit"
          className="mb-0.5"
          loading={save.isPending}
          disabled={!word.trim() || words.length >= BANNED_WORDS_MAX}
          icon={<Plus className="size-4" />}
        >
          {t("moderation.addWord")}
        </Button>
      </form>
      {words.length > 0 ? (
        <ul className="flex flex-wrap gap-2" data-testid="banned-words">
          {words.map((existing) => (
            <li
              key={existing}
              className="flex h-9 items-center gap-1 rounded-full bg-surface-2 pr-1 pl-3 text-sm font-bold"
            >
              {existing}
              <button
                type="button"
                aria-label={t("moderation.removeWord", { word: existing })}
                disabled={save.isPending}
                onClick={() => save.mutate({ remove: existing })}
                className="grid size-7 place-items-center rounded-full hover:bg-surface-3"
              >
                <X className="size-3.5" />
              </button>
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
      toast.success(t("raid.saved"));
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

/** `/studio/live/moderation`: a channel's moderators, timeouts and bans, and banned words. */
export function ModerationScreen() {
  const { t } = useTranslation("live");
  const { query, channels, channel } = useStudioChannel();
  const channelId = channel?.summary?.id;
  return (
    <Page title={t("moderation.title")} back="/studio/live">
      {query.isPending ? (
        <PaneSpinner />
      ) : query.isLoadingError ? (
        <LoadFailed error={query.error} namespace="live" retry={() => void query.refetch()} />
      ) : !channelId ? (
        <NoChannel />
      ) : (
        <div className="flex flex-col gap-4" key={channelId}>
          <ChannelPicker className="mb-4" channels={channels} selectedId={channelId} />
          <Moderators channelId={channelId} />
          <Restrictions channelId={channelId} />
          <BannedWords channelId={channelId} />
          <RaidSettings channelId={channelId} />
        </div>
      )}
    </Page>
  );
}
