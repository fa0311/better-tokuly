import { useQueryClient } from "@tanstack/react-query";
import type { video } from "@tokuly/api";
import { videoKeys } from "@tokuly/core/video";
import { router } from "expo-router";
import { PartyPopper } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { SwitchRow } from "#/components/form-rows";
import { Sheet } from "#/components/sheet";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { useTheme } from "#/lib/theme";
import { alertError } from "../data";
import { Thumbnail } from "../video-card";
import { partyClient } from "./data";

/**
 * "Watch together", as on the web: starts a party for a video, with the
 * caller as host, and goes to its room. The party picks up where the host's
 * player is.
 */
export function StartPartySheet({
  visible,
  onClose,
  video: summary,
  playlistId,
  position,
}: {
  visible: boolean;
  onClose(): void;
  video: video.VideoSummary;
  /** The playlist being played, so the party can go on to its next video. */
  playlistId?: string;
  /** Where the host's player is right now, in seconds. */
  position(): number;
}) {
  const { t } = useTranslation("video");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  // Under 16 a host lets no guests in, so there is nothing to choose.
  const limited = useMe()?.publicPostingLimited ?? false;
  const [guests, setGuests] = useState(true);
  const allowGuests = guests && !limited;
  const [starting, setStarting] = useState(false);

  const start = async () => {
    setStarting(true);
    try {
      const answer = await asAccount(() =>
        partyClient().createParty({
          videoId: summary.id,
          playlistId: playlistId ?? "",
          allowGuests,
          positionSeconds: Math.min(position(), Math.max(0, summary.durationSeconds - 1)),
        }),
      );
      const session = answer?.session;
      const code = session?.party?.code;
      if (!session || !code) return;
      // The room opens straight away with the seat this call already gave us.
      queryClient.setQueryData(videoKeys.party(code), session);
      onClose();
      // In the video's place: its player does not go on playing under the party's.
      router.replace(`/party/${code}`);
    } catch (error) {
      alertError(error);
    } finally {
      setStarting(false);
    }
  };

  return (
    <Sheet visible={visible} onClose={onClose} dismissible={!starting} testID="party-start-sheet">
      <View className="gap-3 px-2 pt-1">
        <View className="gap-1">
          <Text className="text-center text-lg font-black text-ink">{t("party.startTitle")}</Text>
          <Text className="text-center text-sm text-ink-soft">{t("party.startLead")}</Text>
        </View>
        <View className="flex-row items-center gap-3 rounded-2xl bg-surface-2 p-2">
          <Thumbnail summary={summary} width={112} />
          <Text numberOfLines={2} className="min-w-0 flex-1 text-sm font-black text-ink">
            {summary.title}
          </Text>
        </View>
        {limited ? (
          <Text testID="party-start-limited" className="text-xs text-ink-soft">
            {t("party.guestsLimited")}
          </Text>
        ) : (
          <View className="overflow-hidden rounded-card bg-surface-2">
            <SwitchRow
              testID="party-start-guests"
              label={t("party.allowGuests")}
              hint={t("party.allowGuestsHint")}
              value={allowGuests}
              disabled={starting}
              onChange={setGuests}
            />
          </View>
        )}
        <View className="flex-row justify-end gap-2">
          <Button testID="party-start-cancel" variant="ghost" disabled={starting} onPress={onClose}>
            {t("actions.cancel")}
          </Button>
          <Button
            testID="party-start"
            icon={<PartyPopper size={16} color={colors["on-brand"]} />}
            loading={starting}
            onPress={() => void start()}
          >
            {t("party.startAction")}
          </Button>
        </View>
      </View>
    </Sheet>
  );
}
