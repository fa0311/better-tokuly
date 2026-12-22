import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type live, toMillis } from "@tokuly/api";
import {
  appointModerator,
  BANNED_WORD_LENGTH,
  BANNED_WORDS_MAX,
  changeBannedWords,
  liveKeys,
  liveQueries,
  RAID_POLICIES,
  raidPolicyKey,
} from "@tokuly/core/live";
import { Plus, UserMinus, X } from "lucide-react";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "#/components/button";
import { chatClient, profileClient, streamClient } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { SelectInput, TextInput } from "../overlays/fields";

const fail = (error: unknown) => toast.error(errorMessage(error));

/**
 * The channel's chat rules that outlast a stream: who helps moderate, who is
 * timed out or banned (and letting them back in), and the words its chats
 * refuse, and whose raids it takes. Restricting someone happens on a chat
 * line (`restrict-dialog`).
 */
export function ModerationView({ channelId }: { channelId: string }) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-5" data-testid="moderation">
      <div className="mx-auto flex max-w-3xl flex-col gap-4">
        <Moderators channelId={channelId} />
        <Restrictions channelId={channelId} />
        <BannedWords channelId={channelId} />
        <RaidSettings channelId={channelId} />
      </div>
    </div>
  );
}

function Section({ title, lead, children }: { title: string; lead: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 rounded-card bg-surface p-4" aria-label={title}>
      <header>
        <h2 className="font-black">{title}</h2>
        <p className="mt-1 text-sm text-ink-soft">{lead}</p>
      </header>
      {children}
    </section>
  );
}

/** An empty list says so once it is read, and a failed read offers another go. */
function Nothing({
  query,
  children,
}: {
  query: { isPending: boolean; isLoadingError: boolean; error: unknown; refetch(): unknown };
  children?: string;
}) {
  const { t } = useTranslation("common");
  if (query.isPending) return null;
  if (query.isLoadingError)
    return (
      <div role="alert" className="flex flex-wrap items-center gap-3">
        <p className="text-sm font-bold text-ink-soft">{errorMessage(query.error)}</p>
        <Button variant="ghost" size="sm" onClick={() => void query.refetch()}>
          {t("actions.retry")}
        </Button>
      </div>
    );
  return <p className="text-sm font-bold text-ink-faint">{children}</p>;
}

/** A person in a list: their name, and a second line about them. */
function Person({ name, detail, action }: { name: string; detail: string; action: ReactNode }) {
  return (
    <li className="flex items-center gap-3 py-2">
      <span className="min-w-0 flex-1">
        <span className="block truncate font-bold">{name}</span>
        <span className="block truncate text-sm text-ink-soft">{detail}</span>
      </span>
      {action}
    </li>
  );
}

/** Appoints by handle (a subscriber or a friend, the server checks), dismisses. */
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
      toast.success(t("moderation.added", { name: response.moderator?.user?.displayName ?? "" }));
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
  const moderators = query.data ?? [];
  return (
    <Section title={t("moderation.moderators")} lead={t("moderation.moderatorsLead")}>
      <form
        className="flex items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (handle.trim()) add.mutate(handle);
        }}
      >
        <div className="min-w-0 flex-1">
          <TextInput
            label={t("moderation.handle")}
            placeholder="@handle"
            value={handle}
            autoCapitalize="none"
            spellCheck={false}
            onChange={(event) => setHandle(event.target.value)}
          />
        </div>
        <Button type="submit" icon={<Plus />} loading={add.isPending} disabled={!handle.trim()}>
          {t("moderation.add")}
        </Button>
      </form>
      {moderators.length > 0 ? (
        <ul className="flex flex-col" data-testid="moderators">
          {moderators.map((moderator) => (
            <Person
              key={moderator.user?.id}
              name={moderator.user?.displayName ?? ""}
              detail={`@${moderator.user?.handle ?? ""}`}
              action={
                <Button
                  variant="ghost"
                  size="sm"
                  icon={<UserMinus />}
                  loading={remove.isPending && remove.variables === moderator.user?.id}
                  onClick={() => remove.mutate(moderator.user?.id ?? "")}
                >
                  {t("moderation.remove")}
                </Button>
              }
            />
          ))}
        </ul>
      ) : (
        <Nothing query={query}>{t("moderation.noModerators")}</Nothing>
      )}
    </Section>
  );
}

/** Who is timed out or banned now, newest first, and letting them back in. */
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
  const until = (ms: number) =>
    new Date(ms).toLocaleString(i18n.language, { dateStyle: "medium", timeStyle: "short" });
  return (
    <Section title={t("moderation.restrictions")} lead={t("moderation.restrictionsLead")}>
      {restrictions.length > 0 ? (
        <ul className="flex flex-col" data-testid="restrictions">
          {restrictions.map((restriction) => (
            <Person
              key={restriction.user?.id}
              name={restriction.user?.displayName ?? ""}
              detail={[
                restriction.expiresAt
                  ? t("moderation.until", { time: until(toMillis(restriction.expiresAt)) })
                  : t("moderation.forGood"),
                restriction.reason,
              ]
                .filter(Boolean)
                .join(" · ")}
              action={
                <Button
                  variant="secondary"
                  size="sm"
                  loading={lift.isPending && lift.variables === restriction.user?.id}
                  onClick={() => lift.mutate(restriction.user?.id ?? "")}
                >
                  {t("moderation.lift")}
                </Button>
              }
            />
          ))}
        </ul>
      ) : (
        <Nothing query={query}>{t("moderation.noRestrictions")}</Nothing>
      )}
      {query.hasNextPage && (
        <Button
          variant="ghost"
          size="sm"
          className="self-center"
          loading={query.isFetchingNextPage}
          onClick={() => void query.fetchNextPage()}
        >
          {t("common:actions.more")}
        </Button>
      )}
    </Section>
  );
}

/** Words the channel's chats refuse: at most 200, each up to 30 characters. */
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
        <div className="min-w-0 flex-1">
          <TextInput
            label={t("moderation.word")}
            value={word}
            maxLength={BANNED_WORD_LENGTH}
            onChange={(event) => setWord(event.target.value)}
          />
        </div>
        <Button
          type="submit"
          icon={<Plus />}
          loading={save.isPending}
          disabled={!word.trim() || words.length >= BANNED_WORDS_MAX}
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
      {query.isLoadingError && <Nothing query={query} />}
      {settings && (
        <SelectInput
          label={t("raid.settingsLabel")}
          // The choice being saved while it is; afterwards the stored one (a refused save keeps
          // the old, though the mutation still holds what was asked).
          value={raidPolicyKey(save.isPending ? save.variables : settings.acceptFrom)}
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
    </Section>
  );
}
