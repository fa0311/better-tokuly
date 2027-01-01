import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { community } from "@tokuly/api";
import {
  AUTO_HIDE_REPORTS,
  communityKeys,
  MUTED_WORD_LENGTH,
  offeredWith,
  SLOW_MODES,
} from "@tokuly/core/community";
import { COMMUNITY_ANSWERS } from "@tokuly/core/community/answers";
import { communityMutedWordRule, MUTED_WORD_FIELD_OF_REASON } from "@tokuly/core/community/rules";
import { X } from "lucide-react";
import { toast } from "sonner";
import { Heading } from "#/components/ui/block";
import { FieldRow } from "#/components/ui/field";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { Held } from "#/components/ui/held";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Notice } from "#/components/ui/notice";
import { Skeleton } from "#/components/ui/page";
import { PlainButton } from "#/components/ui/plain-button";
import { SelectField } from "#/components/ui/select";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { moderationClient, NS, useChannels, useSafetySettings } from "../api";
import { useDurationLabel } from "../parts";

/** Muted words, the auto-hide threshold and each channel's slow mode. */
export function SafetySection({ community: c }: { community: community.Community }) {
  const { t } = useTranslation(NS);
  const durationLabel = useDurationLabel();
  const queryClient = useQueryClient();
  const safety = useSafetySettings(c.id);
  const channels = useChannels(c.id);
  const onError = (error: unknown) => toast.error(errorMessage(error, { namespace: NS }));

  const stored = ({ settings }: { settings?: community.SafetySettings }) => {
    queryClient.setQueryData(communityKeys.safety(c.id), settings);
    say(COMMUNITY_ANSWERS, "saved");
  };
  const update = useMutation({
    mutationFn: (
      change: { remove: string } | { autoHideReports: number },
    ): Promise<{ settings?: community.SafetySettings }> => {
      const moderation = moderationClient();
      if ("remove" in change)
        return moderation.removeMutedWord({ communityId: c.id, word: change.remove });
      return moderation.updateSafetySettings({ communityId: c.id, ...change });
    },
    onSuccess: stored,
    onError,
  });
  const slow = useMutation({
    mutationFn: (input: { channelId: string; seconds: number }) =>
      moderationClient().setSlowMode(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: communityKeys.channels(c.id) });
      say(COMMUNITY_ANSWERS, "saved");
    },
    onError,
  });

  if (notRead(safety))
    return (
      <NotRead
        query={safety}
        loading={
          <Held>
            <Skeleton className="h-48" />
          </Held>
        }
        namespace={NS}
      />
    );
  const words = safety.data?.mutedWords ?? [];
  return (
    <div>
      <Heading level={3} className="mt-6 mb-2 px-1">
        {t("manage.safety.words")}
      </Heading>
      <p className="px-1 text-sm text-ink-soft">{t("manage.safety.wordsHint")}</p>
      <AddMutedWord communityId={c.id} onAdded={stored} />
      {words.length === 0 ? (
        // As high as a word, so that the first one moves nothing under it.
        <p className="mt-3 flex min-h-8 items-center px-1 text-sm text-ink-faint">
          {t("manage.safety.noWords")}
        </p>
      ) : (
        <ul className="mt-3 flex flex-wrap gap-2">
          {words.map((each) => (
            <li
              key={each}
              className="inline-flex h-8 items-center gap-1 rounded-full bg-surface pr-1 pl-3 text-sm font-bold"
            >
              {each}
              <PlainButton
                aria-label={t("manage.safety.removeWord", { word: each })}
                sending={update.isPending}
                onClick={() => update.mutate({ remove: each })}
                className="grid size-6 place-items-center rounded-full hover:bg-surface-2"
              >
                <X className="size-3.5" />
              </PlainButton>
            </li>
          ))}
        </ul>
      )}

      <Heading level={3} className="mt-6 mb-2 px-1">
        {t("manage.safety.autoHide")}
      </Heading>
      <SelectField
        hint={t("manage.safety.autoHideHint", {
          count: safety.data?.effectiveAutoHideReports ?? 0,
        })}
        value={String(safety.data?.autoHideReports ?? 0)}
        onChange={(next) => update.mutate({ autoHideReports: Number(next) })}
        options={offeredWith(AUTO_HIDE_REPORTS, safety.data?.autoHideReports ?? 0).map((value) => ({
          value: String(value),
          label:
            value === 0
              ? t("manage.safety.autoHideDefault")
              : t("manage.safety.autoHideCount", { count: value }),
        }))}
      />

      <Heading level={3} className="mt-6 mb-2 px-1">
        {t("manage.safety.slow")}
      </Heading>
      <p className="px-1 text-sm text-ink-soft">{t("manage.safety.slowHint")}</p>
      <div className="mt-2 flex flex-col gap-2">
        {notRead(channels) && (
          <NotRead query={channels} namespace={NS} loading={<Held />} compact />
        )}
        {channels.data?.map((channel) => (
          <div key={channel.id} className="flex items-center gap-3 rounded-card bg-surface p-3">
            <p className="min-w-0 flex-1 truncate font-bold">
              {channel.emoji} {channel.name}
            </p>
            <SelectField
              className="w-36"
              value={String(channel.slowModeSeconds)}
              onChange={(next) => slow.mutate({ channelId: channel.id, seconds: Number(next) })}
              options={offeredWith(SLOW_MODES, channel.slowModeSeconds).map((value) => ({
                value: String(value),
                label: value === 0 ? t("manage.safety.slowOff") : durationLabel(value),
              }))}
            />
          </div>
        ))}
      </div>
      <Notice className="mt-3">{t("manage.safety.slowStaff")}</Notice>
    </div>
  );
}

/** One more muted word: also one the list shows, another moderator may have removed it since. */
function AddMutedWord({
  communityId,
  onAdded,
}: {
  communityId: string;
  onAdded(response: { settings?: community.SafetySettings }): void;
}) {
  const { t } = useTranslation(NS);
  const form = useAppForm({
    defaultValues: { word: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        onAdded(await moderationClient().addMutedWord({ communityId, word: value.word.trim() }));
        // A word typed meanwhile stays.
        if (formApi.state.values.word === value.word) formApi.reset();
      } catch (error) {
        showRefusal(formApi, error, MUTED_WORD_FIELD_OF_REASON, NS);
      }
    },
  });
  const empty = useStore(form.store, (state) => !state.values.word.trim());
  return (
    <form.AppForm>
      <form.Form className="mt-2">
        <FieldRow>
          <form.AppField name="word" validators={{ onChange: communityMutedWordRule }}>
            {(field) => (
              <field.TextField
                className="min-w-0 flex-1"
                namespace="community"
                aria-label={t("manage.safety.word")}
                placeholder={t("manage.safety.word")}
                maxLength={MUTED_WORD_LENGTH}
              />
            )}
          </form.AppField>
          <form.SubmitButton disabled={empty}>{t("manage.safety.addWord")}</form.SubmitButton>
        </FieldRow>
      </form.Form>
    </form.AppForm>
  );
}
