import { useQueryClient } from "@tanstack/react-query";
import { community } from "@tokuly/api";
import {
  AUTO_HIDE_REPORTS,
  communityKeys,
  MUTED_WORD_LENGTH,
  MUTED_WORDS_MAX,
  offeredWith,
  SLOW_MODES,
} from "@tokuly/core/community";
import { Plus, X } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { SelectField } from "#/components/form-rows";
import { LoadFailed, Section, Skeleton } from "#/components/page";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { useTheme } from "#/lib/theme";
import { NS, useChannels, useSafetySettings } from "../data";
import { Notice, useDurationLabel } from "../parts";
import { useStaffWrite } from "./write";

type Change = { add: string } | { remove: string } | { autoHideReports: number };

/** Muted words, how many reports hide a post, and each channel's slow mode. */
export function SafetySection({ community: c }: { community: community.Community }) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const durationLabel = useDurationLabel();
  const queryClient = useQueryClient();
  const safety = useSafetySettings(c.id);
  const channels = useChannels(c.id);
  const [word, setWord] = useState("");

  const update = useStaffWrite(
    `safety-${c.id}`,
    (account, change: Change): Promise<{ settings?: community.SafetySettings }> => {
      const moderation = account.api.service(community.CommunityModerationService);
      if ("add" in change) return moderation.addMutedWord({ communityId: c.id, word: change.add });
      if ("remove" in change)
        return moderation.removeMutedWord({ communityId: c.id, word: change.remove });
      return moderation.updateSafetySettings({ communityId: c.id, ...change });
    },
    ({ settings }, change) => {
      queryClient.setQueryData(communityKeys.safety(c.id), settings);
      // A word typed while this one was stored stays.
      if ("add" in change) setWord((typed) => (typed.trim() === change.add ? "" : typed));
      toast.success(t("saved"));
    },
  );
  const slow = useStaffWrite(
    `slow-${c.id}`,
    (account, asked: { channelId: string; seconds: number }) =>
      account.api.service(community.CommunityModerationService).setSlowMode(asked),
    () => {
      void queryClient.invalidateQueries({ queryKey: communityKeys.channels(c.id) });
      toast.success(t("saved"));
    },
  );

  if (safety.isPending) return <Skeleton className="h-48 w-full" />;
  if (safety.isLoadingError)
    return (
      <LoadFailed
        testID="safety-error"
        error={safety.error}
        namespace={NS}
        retry={() => void safety.refetch()}
      />
    );
  const words = safety.data?.mutedWords ?? [];
  const threshold = safety.data?.autoHideReports ?? 0;
  const add = () => {
    const next = word.trim();
    // Also a word this list shows: another moderator may have removed it since.
    if (next && !update.isPending) update.write({ add: next });
  };
  return (
    <>
      <Section title={t("manage.safety.words")} lead={t("manage.safety.wordsHint")}>
        <View className="gap-3 p-4">
          {words.length < MUTED_WORDS_MAX && (
            <View className="flex-row items-end gap-2">
              <View className="flex-1">
                <TextField
                  testID="muted-word"
                  label={t("manage.safety.word")}
                  value={word}
                  maxLength={MUTED_WORD_LENGTH}
                  autoCapitalize="none"
                  returnKeyType="done"
                  submitBehavior="submit"
                  onSubmitEditing={add}
                  onChangeText={setWord}
                />
              </View>
              <View className="pb-1">
                <Button
                  testID="muted-word-add"
                  icon={<Plus size={16} color={colors["on-brand"]} />}
                  loading={update.asked && "add" in update.asked}
                  disabled={!word.trim() || update.isPending}
                  onPress={add}
                >
                  {t("manage.safety.addWord")}
                </Button>
              </View>
            </View>
          )}
          {words.length === 0 ? (
            <Text className="text-sm text-ink-faint">{t("manage.safety.noWords")}</Text>
          ) : (
            <View className="flex-row flex-wrap gap-2">
              {words.map((each) => (
                <View
                  key={each}
                  className="h-9 flex-row items-center gap-1 rounded-full bg-surface-2 pr-1.5 pl-3"
                >
                  <Text className="text-sm font-bold text-ink">{each}</Text>
                  <Pressable
                    testID={`muted-word-remove-${each}`}
                    accessibilityRole="button"
                    accessibilityLabel={t("manage.safety.removeWord", { word: each })}
                    disabled={update.isPending}
                    hitSlop={8}
                    onPress={() => update.write({ remove: each })}
                  >
                    <X size={16} color={colors["ink-soft"]} />
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </View>
      </Section>
      <Section>
        <SelectField
          testID="auto-hide"
          label={t("manage.safety.autoHide")}
          hint={t("manage.safety.autoHideHint", {
            count: safety.data?.effectiveAutoHideReports ?? 0,
          })}
          value={String(threshold)}
          onChange={(next) => update.write({ autoHideReports: Number(next) })}
          options={offeredWith(AUTO_HIDE_REPORTS, threshold).map((value) => ({
            value: String(value),
            label:
              value === 0
                ? t("manage.safety.autoHideDefault")
                : t("manage.safety.autoHideCount", { count: value }),
          }))}
        />
      </Section>
      <Section title={t("manage.safety.slow")} lead={t("manage.safety.slowHint")}>
        {channels.isPending ? (
          <Skeleton className="h-24 w-full" />
        ) : channels.isLoadingError ? (
          <LoadFailed
            compact
            testID="slow-error"
            error={channels.error}
            namespace={NS}
            retry={() => void channels.refetch()}
          />
        ) : (
          channels.data?.map((channel) => (
            <SelectField
              key={channel.id}
              testID={`slow-${channel.id}`}
              label={`${channel.emoji} ${channel.name}`.trim()}
              value={String(channel.slowModeSeconds)}
              onChange={(next) => slow.write({ channelId: channel.id, seconds: Number(next) })}
              options={offeredWith(SLOW_MODES, channel.slowModeSeconds).map((value) => ({
                value: String(value),
                label: value === 0 ? t("manage.safety.slowOff") : durationLabel(value),
              }))}
            />
          ))
        )}
      </Section>
      <Notice>{t("manage.safety.slowStaff")}</Notice>
    </>
  );
}
