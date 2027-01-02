import {
  type InfiniteData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { create, engagement, toDate } from "@tokuly/api";
import { COMMENTS_ANSWERS } from "@tokuly/core/comments/answers";
import {
  BLOCKED_WORDS_FIELD_OF_REASON,
  blockedWordsRule,
  newWords,
  parseBlockedWords,
} from "@tokuly/core/engagement/rules";
import { formatDate } from "@tokuly/core/format";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";
import { UserRow, useNameOf } from "#/components/identity";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { FieldRow } from "#/components/ui/field";
import { sentFields, showRefusal, useAppForm } from "#/components/ui/form";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { SwitchRow } from "#/components/ui/switch";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { commentKeys, moderationClient } from "./api";

/** The owner's screening rules: hold everything, hold links, and the words that send a comment to review. */
export function Rules() {
  const { t } = useTranslation("comments");
  const queryClient = useQueryClient();
  const rules = useQuery({
    queryKey: commentKeys.rules,
    queryFn: async () =>
      (await moderationClient().getModerationSettings({})).settings ??
      create(engagement.ModerationSettingsSchema),
  });

  const save = useMutation({
    mutationFn: (settings: engagement.ModerationSettings) =>
      moderationClient().updateModerationSettings({ settings }),
    // The switch answers at once; if the server refuses, what it has comes back.
    onMutate: (settings) => {
      const previous = queryClient.getQueryData<engagement.ModerationSettings>(commentKeys.rules);
      queryClient.setQueryData(commentKeys.rules, settings);
      return { previous };
    },
    onSuccess: ({ settings }) => {
      if (settings) queryClient.setQueryData(commentKeys.rules, settings);
    },
    onError: (_error, _settings, context) => {
      queryClient.setQueryData(commentKeys.rules, context?.previous);
    },
  });

  if (notRead(rules))
    return (
      <NotRead
        query={rules}
        namespace="comments"
        loading={<Skeleton className="h-64 rounded-card" />}
      />
    );
  const settings = rules.data;
  const change = (patch: Partial<engagement.ModerationSettings>) =>
    save.mutate(
      { ...settings, ...patch },
      { onError: (error) => toast.error(errorMessage(error, { namespace: "comments" })) },
    );

  return (
    <div className="flex flex-col gap-6">
      <section>
        <Heading className="px-1">{t("rules.reviewTitle")}</Heading>
        <p className="mt-0.5 px-1 text-sm leading-relaxed text-ink-soft">{t("rules.reviewLead")}</p>
        <div className="sticker mt-3 rounded-card bg-surface p-2">
          <SwitchRow
            label={t("rules.holdAll")}
            hint={t("rules.holdAllHint")}
            checked={settings.holdAll}
            onChange={(holdAll) => change({ holdAll })}
          />
          <SwitchRow
            label={t("rules.holdLinks")}
            hint={t("rules.holdLinksHint")}
            checked={settings.holdLinks}
            onChange={(holdLinks) => change({ holdLinks })}
          />
        </div>
      </section>

      <section>
        <Heading className="px-1">{t("rules.wordsTitle")}</Heading>
        <p className="mt-0.5 px-1 text-sm leading-relaxed text-ink-soft">{t("rules.wordsLead")}</p>
        <div className="sticker mt-3 rounded-card bg-surface p-4">
          <AddWords
            held={settings.blockedWords}
            onAdd={(words) =>
              save.mutateAsync({ ...settings, blockedWords: [...settings.blockedWords, ...words] })
            }
          />
          {settings.blockedWords.length === 0 ? (
            <p className="mt-3 text-sm text-ink-faint">{t("rules.noWords")}</p>
          ) : (
            <ul className="mt-3 flex flex-wrap gap-2" aria-label={t("rules.wordsTitle")}>
              {settings.blockedWords.map((word) => (
                <li
                  key={word}
                  className="inline-flex h-8 items-center gap-1 rounded-full bg-surface-2 pr-1 pl-3 text-sm font-bold"
                >
                  {word}
                  <button
                    type="button"
                    aria-label={t("rules.removeWord", { word })}
                    className="grid size-6 place-items-center rounded-full hover:bg-surface-3"
                    onClick={() =>
                      change({
                        blockedWords: settings.blockedWords.filter((existing) => existing !== word),
                      })
                    }
                  >
                    <X className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}

/** Adds blocked words, several at once if they are separated by commas or new lines. */
function AddWords({
  held,
  onAdd,
}: {
  held: readonly string[];
  /** Rejects when the server refuses them. */
  onAdd(words: string[]): Promise<unknown>;
}) {
  const { t } = useTranslation("comments");
  const form = useAppForm({
    defaultValues: { words: "" },
    onSubmit: async ({ value, formApi }) => {
      const words = newWords(parseBlockedWords(value.words), held);
      try {
        if (words.length > 0) await onAdd(words);
        sentFields(formApi, value, ["words"]);
      } catch (error) {
        showRefusal(formApi, error, BLOCKED_WORDS_FIELD_OF_REASON, "comments");
      }
    },
  });
  return (
    <form.AppForm>
      <form.Form>
        <FieldRow>
          <form.AppField name="words" validators={{ onChange: blockedWordsRule(held) }}>
            {(field) => (
              <field.TextField
                className="min-w-0 flex-1"
                namespace="comments"
                placeholder={t("rules.wordPlaceholder")}
                aria-label={t("rules.wordPlaceholder")}
              />
            )}
          </form.AppField>
          <form.Subscribe selector={(state) => state.values.words.trim() === ""}>
            {(empty) => (
              <form.SubmitButton
                variant="secondary"
                icon={<Plus className="size-4" />}
                disabled={empty}
              >
                {t("rules.addWord")}
              </form.SubmitButton>
            )}
          </form.Subscribe>
        </FieldRow>
      </form.Form>
    </form.AppForm>
  );
}

/** People the owner stopped from commenting, each with "unblock". */
export function BlockedCommenters() {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("comments");
  const queryClient = useQueryClient();
  const list = useInfiniteQuery({
    queryKey: commentKeys.blocked,
    queryFn: ({ pageParam }) =>
      moderationClient().listBlockedCommenters({ page: { limit: 30, cursor: pageParam } }),
    initialPageParam: "",
    getNextPageParam: (last) => last.page?.nextCursor || undefined,
  });
  const unblock = useMutation({
    mutationFn: (blocked: engagement.BlockedCommenter) =>
      moderationClient().unblockCommenter({ blockId: blocked.id }),
    onSuccess: (_response, blocked) => {
      queryClient.setQueryData<InfiniteData<engagement.ListBlockedCommentersResponse>>(
        commentKeys.blocked,
        (data) =>
          data
            ? {
                ...data,
                pages: data.pages.map((page) => ({
                  ...page,
                  commenters: page.commenters.filter((entry) => entry.id !== blocked.id),
                })),
              }
            : data,
      );
      say(COMMENTS_ANSWERS, "toast.unblocked", { name: nameOf({ author: blocked.commenter }) });
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "comments" })),
  });
  const commenters = list.data?.pages.flatMap((page) => page.commenters) ?? [];

  return (
    <div className="flex flex-col gap-3">
      <p className="px-1 text-sm leading-relaxed text-ink-soft">{t("blocked.lead")}</p>
      {notRead(list) ? (
        <NotRead query={list} loading={<Skeleton className="h-16" />} namespace="comments" />
      ) : commenters.length === 0 ? (
        <EmptyState emoji="🕊️" title={t("blocked.empty")} body={t("blocked.emptyBody")} />
      ) : (
        <div className="sticker rounded-card bg-surface p-2">
          {commenters.map((blocked) => (
            <UserRow
              key={blocked.id}
              author={blocked.commenter}
              className="px-3 py-2.5"
              detail={formatDate(i18n.language, toDate(blocked.createdAt), "dateNumeric")}
            >
              <Button
                size="sm"
                variant="secondary"
                loading={unblock.isPending && unblock.variables?.id === blocked.id}
                onClick={() => unblock.mutate(blocked)}
              >
                {t("blocked.unblock")}
              </Button>
            </UserRow>
          ))}
          <LoadMore query={list} />
        </div>
      )}
    </div>
  );
}
