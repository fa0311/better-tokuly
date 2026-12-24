import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { community } from "@tokuly/api";
import {
  AUTO_HIDE_REPORTS,
  communityKeys,
  MUTED_WORD_LENGTH,
  offeredWith,
  SLOW_MODES,
} from "@tokuly/core/community";
import { X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { TextField } from "#/components/ui/field";
import { Held } from "#/components/ui/held";
import { LoadFailed } from "#/components/ui/load-failed";
import { Skeleton } from "#/components/ui/page";
import { SelectField } from "#/components/ui/select";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { moderationClient, NS, useChannels, useSafetySettings } from "../api";
import { Notice, SectionTitle, useDurationLabel } from "../parts";

/** Muted words, the auto-hide threshold and each channel's slow mode. */
export function SafetySection({ community: c }: { community: community.Community }) {
  const { t } = useTranslation(NS);
  const durationLabel = useDurationLabel();
  const queryClient = useQueryClient();
  const safety = useSafetySettings(c.id);
  const channels = useChannels(c.id);
  const [word, setWord] = useState("");
  const onError = (error: unknown) => toast.error(errorMessage(error, { namespace: NS }));

  const update = useMutation({
    mutationFn: (
      change: { add: string } | { remove: string } | { autoHideReports: number },
    ): Promise<{ settings?: community.SafetySettings }> => {
      const moderation = moderationClient();
      if ("add" in change) return moderation.addMutedWord({ communityId: c.id, word: change.add });
      if ("remove" in change)
        return moderation.removeMutedWord({ communityId: c.id, word: change.remove });
      return moderation.updateSafetySettings({ communityId: c.id, ...change });
    },
    onSuccess: ({ settings }) => {
      queryClient.setQueryData(communityKeys.safety(c.id), settings);
      toast.success(t("saved"));
    },
    onError,
  });
  const slow = useMutation({
    mutationFn: (input: { channelId: string; seconds: number }) =>
      moderationClient().setSlowMode(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: communityKeys.channels(c.id) });
      toast.success(t("saved"));
    },
    onError,
  });

  if (safety.isPending)
    return (
      <Held>
        <Skeleton className="h-48" />
      </Held>
    );
  if (safety.isLoadingError)
    return <LoadFailed error={safety.error} retry={() => void safety.refetch()} namespace={NS} />;
  const words = safety.data?.mutedWords ?? [];
  const add = () => {
    const next = word.trim();
    // Also a word this list shows: another moderator may have removed it since.
    if (!next || update.isPending) return;
    // Kept until it is stored: a word refused can be mended, one typed meanwhile stays.
    update.mutate(
      { add: next },
      { onSuccess: () => setWord((typed) => (typed.trim() === next ? "" : typed)) },
    );
  };
  return (
    <div>
      <SectionTitle>{t("manage.safety.words")}</SectionTitle>
      <p className="px-1 text-sm text-ink-soft">{t("manage.safety.wordsHint")}</p>
      <form
        method="post"
        className="mt-2 flex items-start gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          add();
        }}
      >
        <TextField
          className="min-w-0 flex-1"
          aria-label={t("manage.safety.word")}
          placeholder={t("manage.safety.word")}
          value={word}
          maxLength={MUTED_WORD_LENGTH}
          onChange={(event) => setWord(event.target.value)}
        />
        <Button type="submit" className="mt-0.5" disabled={!word.trim() || update.isPending}>
          {t("manage.safety.addWord")}
        </Button>
      </form>
      {words.length === 0 ? (
        <p className="mt-2 px-1 text-sm text-ink-faint">{t("manage.safety.noWords")}</p>
      ) : (
        <ul className="mt-3 flex flex-wrap gap-2">
          {words.map((each) => (
            <li
              key={each}
              className="inline-flex h-8 items-center gap-1 rounded-full bg-surface pr-1 pl-3 text-sm font-bold"
            >
              {each}
              <button
                type="button"
                aria-label={t("manage.safety.removeWord", { word: each })}
                disabled={update.isPending}
                onClick={() => update.mutate({ remove: each })}
                className="grid size-6 place-items-center rounded-full hover:bg-surface-2"
              >
                <X className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <SectionTitle>{t("manage.safety.autoHide")}</SectionTitle>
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

      <SectionTitle>{t("manage.safety.slow")}</SectionTitle>
      <p className="px-1 text-sm text-ink-soft">{t("manage.safety.slowHint")}</p>
      <div className="mt-2 flex flex-col gap-2">
        {channels.isLoading && <Held />}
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
