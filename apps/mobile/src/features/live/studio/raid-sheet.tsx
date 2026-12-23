import { useMutation, useQueryClient } from "@tanstack/react-query";
import { live } from "@tokuly/api";
import { compactCount } from "@tokuly/core/engagement";
import { liveKeys, raidTargetGone, storeStream } from "@tokuly/core/live";
import { Image } from "expo-image";
import { Radio, Swords } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Button } from "#/components/button";
import { UserName } from "#/components/identity";
import { EmptyState, LoadFailed, Spinner } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { toast } from "#/components/toast";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { useRaidTargets } from "../data";
import { thumbnailOf, ViewerCount } from "../parts";

/**
 * Ends the stream by sending its viewers to another one that is on air. Picking one and the button
 * are the two steps; mounted when it opens, so nothing is picked from the last time.
 */
export function RaidSheet({ streamId, onClose }: { streamId: string; onClose(): void }) {
  const { t, i18n } = useTranslation("live");
  const queryClient = useQueryClient();
  const targets = useRaidTargets(streamId);
  const [picked, setPicked] = useState("");
  // Only one that is still on the list can be raided.
  const target = targets.data?.find((candidate) => candidate.id === picked);
  const raid = useMutation({
    mutationFn: (targetStreamId: string) =>
      asAccount((account) =>
        account.api.service(live.LiveStreamService).raidStream({ streamId, targetStreamId }),
      ),
    onSuccess: (answer) => {
      onClose();
      if (!answer) return;
      storeStream(queryClient, answer.stream);
      toast.success(
        t("raid.done", {
          count: Number(answer.viewerCount),
          name: answer.target?.channel?.name ?? "",
          formatted: compactCount(Number(answer.viewerCount), i18n.language),
        }),
      );
    },
    onError: (error) => {
      // It went off air since the list was read: not offered again.
      if (!raidTargetGone(error)) return;
      setPicked("");
      void queryClient.invalidateQueries({ queryKey: liveKeys.raidTargets(streamId) });
    },
  });
  return (
    <Sheet visible onClose={onClose} dismissible={!raid.isPending} testID="raid-sheet">
      <View className="max-h-[560px] flex-shrink gap-4 px-4 pt-1 pb-4">
        <View className="gap-1">
          <Text accessibilityRole="header" className="text-center text-base font-black text-ink">
            {t("raid.title")}
          </Text>
          <Text className="text-center text-sm text-ink-soft">{t("raid.lead")}</Text>
        </View>
        {targets.isPending ? (
          <Spinner />
        ) : targets.isLoadingError ? (
          <LoadFailed
            compact
            testID="raid-error-read"
            error={targets.error}
            namespace="live"
            retry={() => void targets.refetch()}
          />
        ) : targets.data?.length ? (
          <ScrollView
            pointerEvents={raid.isPending ? "none" : "auto"}
            className="flex-shrink"
            contentContainerClassName="gap-2"
            accessibilityRole="radiogroup"
          >
            {targets.data.map((candidate) => (
              <Candidate
                key={candidate.id}
                stream={candidate}
                picked={candidate.id === picked}
                onPick={() => {
                  setPicked(candidate.id);
                  // What was said of the one picked before is not about this one.
                  raid.reset();
                }}
              />
            ))}
          </ScrollView>
        ) : (
          <EmptyState emoji="🛰️" title={t("raid.emptyTitle")} body={t("raid.emptyBody")} />
        )}
        {raid.isError && (
          // Above the button, not a toast: one is drawn under an open sheet.
          <Text
            testID="raid-error"
            accessibilityLiveRegion="polite"
            className="text-center text-sm font-bold text-danger"
          >
            {errorMessage(raid.error, { namespace: "live" })}
          </Text>
        )}
        <Button
          testID="raid-send"
          block
          variant="danger"
          icon={<Swords size={16} color="#ffffff" />}
          disabled={!target}
          loading={raid.isPending}
          onPress={() => target && raid.mutate(target.id)}
        >
          {t("raid.confirm")}
        </Button>
      </View>
    </Sheet>
  );
}

/** A stream the viewers could be sent to: its picture, title, channel and audience. */
function Candidate({
  stream,
  picked,
  onPick,
}: {
  stream: live.StreamSummary;
  picked: boolean;
  onPick(): void;
}) {
  const emojiText = useEmojiText();
  const picture = thumbnailOf(stream, 240);
  return (
    <Pressable
      testID={`raid-target-${stream.shortId}`}
      accessibilityRole="radio"
      accessibilityState={{ checked: picked }}
      onPress={onPick}
      className={`flex-row items-center gap-3 rounded-2xl border-2 p-2 ${picked ? "border-ink bg-brand-soft" : "border-line"}`}
    >
      <View className="aspect-video w-28 items-center justify-center overflow-hidden rounded-xl bg-[#17122b]">
        {picture ? (
          <Image source={picture} style={{ width: "100%", height: "100%" }} contentFit="cover" />
        ) : (
          <Radio size={22} color="#ffffff80" />
        )}
      </View>
      <View className="min-w-0 flex-1 gap-0.5">
        <Text numberOfLines={2} className="text-sm leading-snug font-black text-ink">
          {emojiText(stream.title, 14)}
        </Text>
        <UserName
          channel={stream.channel}
          size="xs"
          className="font-bold text-ink-soft"
          link={false}
        />
        <ViewerCount count={stream.viewerCount} />
      </View>
    </Pressable>
  );
}
