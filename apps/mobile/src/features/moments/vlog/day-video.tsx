import { useQueryClient } from "@tanstack/react-query";
import { moments } from "@tokuly/api";
import { dayVideoLabel, makeVlogDayVideo } from "@tokuly/core/moments";
import { MOMENTS_ANSWERS } from "@tokuly/core/moments/answers";
import { Clapperboard, Download, Share2 } from "lucide-react-native";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Button } from "#/components/button";
import { IconButton } from "#/components/icon-button";
import { toast } from "#/components/toast";
import { keep, keepFailure, sendOut } from "#/features/media/keep";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { useVlogDayVideo, vlogClient } from "./data";

const { READY, MAKING } = moments.VlogDayVideoStatus;

/** Has the caller's day made into one video on the server, then saves it or sends it to another app. */
export function DayVideo({ date, empty }: { date: string; empty: boolean }) {
  const { t } = useTranslation("moments");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const video = useVlogDayVideo(date, !empty).data;
  const [busy, setBusy] = useState(false);
  const running = useRef(false);
  const ready = !empty && video?.status === READY;

  const press = async (take: typeof keep) => {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    try {
      // Asked anew each time: the address of the file works for an hour only.
      const made = await makeVlogDayVideo(queryClient, vlogClient, date).catch((error) => {
        say(MOMENTS_ANSWERS, "vlog.dayVideo.failed", {}, { detail: errorMessage(error) });
      });
      if (made?.status === READY)
        await take({ url: made.url, video: true, extension: "mp4" }, Number(made.sizeBytes));
    } catch (error) {
      toast.error(keepFailure(error));
    } finally {
      running.current = false;
      setBusy(false);
    }
  };

  const icon = { size: 16, color: colors.ink };
  return (
    <View className="flex-row items-center gap-2">
      <View className="min-w-0 flex-1">
        <Button
          testID="vlog-day-video"
          variant="secondary"
          block
          disabled={empty}
          loading={!empty && (busy || video?.status === MAKING)}
          icon={ready ? <Download {...icon} /> : <Clapperboard {...icon} />}
          onPress={() => void press(keep)}
        >
          {t(dayVideoLabel(empty ? undefined : video))}
        </Button>
      </View>
      <IconButton
        testID="vlog-day-video-send"
        look="bar"
        label={t("vlog.dayVideo.send")}
        disabled={!ready || busy}
        icon={<Share2 size={22} color={ready ? colors.ink : colors["ink-faint"]} />}
        onPress={() => void press(sendOut)}
      />
    </View>
  );
}
