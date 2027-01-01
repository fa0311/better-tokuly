import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { community } from "@tokuly/api";
import {
  AUTO_HIDE_REPORTS,
  communityKeys,
  MUTED_WORD_LENGTH,
  offeredWith,
  SLOW_MODES,
} from "@tokuly/core/community";
import { COMMUNITY_ANSWERS } from "@tokuly/core/community/answers";
import { communityMutedWordRule, MUTED_WORD_FIELD_OF_REASON } from "@tokuly/core/community/rules";
import { Plus, X } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { showRefusal, useAppForm } from "#/components/form";
import { SelectField } from "#/components/form-rows";
import { Held } from "#/components/held";
import { Notice } from "#/components/notice";
import { NotRead, notRead, Section, Skeleton } from "#/components/page";
import { FieldRow } from "#/components/text-field";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { NS, useChannels, useSafetySettings } from "../data";
import { useDurationLabel } from "../parts";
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

  const update = useStaffWrite(
    `safety-${c.id}`,
    (account, change: Change): Promise<{ settings?: community.SafetySettings }> => {
      const moderation = account.api.service(community.CommunityModerationService);
      if ("add" in change) return moderation.addMutedWord({ communityId: c.id, word: change.add });
      if ("remove" in change)
        return moderation.removeMutedWord({ communityId: c.id, word: change.remove });
      return moderation.updateSafetySettings({ communityId: c.id, ...change });
    },
    ({ settings }) => {
      queryClient.setQueryData(communityKeys.safety(c.id), settings);
      say(COMMUNITY_ANSWERS, "saved");
    },
  );
  const slow = useStaffWrite(
    `slow-${c.id}`,
    (account, asked: { channelId: string; seconds: number }) =>
      account.api.service(community.CommunityModerationService).setSlowMode(asked),
    () => {
      void queryClient.invalidateQueries({ queryKey: communityKeys.channels(c.id) });
      say(COMMUNITY_ANSWERS, "saved");
    },
  );

  if (notRead(safety))
    return (
      <NotRead
        query={safety}
        loading={
          <Held>
            <Skeleton className="h-48 w-full" />
          </Held>
        }
        testID="safety-error"
        namespace={NS}
      />
    );
  const words = safety.data?.mutedWords ?? [];
  const threshold = safety.data?.autoHideReports ?? 0;
  return (
    <>
      <Section title={t("manage.safety.words")} lead={t("manage.safety.wordsHint")}>
        <View className="gap-3 p-4">
          <AddMutedWord busy={update.isPending} onAdd={(word) => update.send({ add: word })} />
          {words.length === 0 ? (
            // As high as a word, so that the first one moves nothing under it.
            <View className="h-9 justify-center">
              <Text className="text-sm text-ink-faint">{t("manage.safety.noWords")}</Text>
            </View>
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
        {notRead(channels) ? (
          <NotRead
            query={channels}
            loading={
              <Held>
                <Skeleton className="h-24 w-full" />
              </Held>
            }
            compact
            testID="slow-error"
            namespace={NS}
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

/** One more muted word: also one the list shows, another moderator may have removed it since. */
function AddMutedWord({
  busy,
  onAdd,
}: {
  /** The settings are being written. */
  busy: boolean;
  /** Rejects when the server refuses it. */
  onAdd(word: string): Promise<unknown>;
}) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const form = useAppForm({
    defaultValues: { word: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        await onAdd(value.word.trim());
        // A word typed while this one was stored stays.
        if (formApi.state.values.word === value.word) formApi.reset();
      } catch (error) {
        showRefusal(formApi, error, MUTED_WORD_FIELD_OF_REASON, NS);
      }
    },
  });
  const empty = useStore(form.store, (state) => !state.values.word.trim());
  return (
    <FieldRow>
      <View className="flex-1">
        <form.AppField name="word" validators={{ onChange: communityMutedWordRule }}>
          {(field) => (
            <field.TextField
              kind="verbatim"
              namespace={NS}
              testID="muted-word"
              label={t("manage.safety.word")}
              maxLength={MUTED_WORD_LENGTH}
              sends
              returnKeyType="done"
            />
          )}
        </form.AppField>
      </View>
      <View className="pb-1">
        <form.AppForm>
          <form.SubmitButton
            testID="muted-word-add"
            icon={<Plus size={16} color={colors["on-brand"]} />}
            disabled={empty || busy}
          >
            {t("manage.safety.addWord")}
          </form.SubmitButton>
        </form.AppForm>
      </View>
    </FieldRow>
  );
}
