import { useMutation, useQueryClient } from "@tanstack/react-query";
import { moments } from "@tokuly/api";
import { dayVideoLabel, makeVlogDayVideo } from "@tokuly/core/moments";
import { MOMENTS_ANSWERS } from "@tokuly/core/moments/answers";
import { Clapperboard, Download } from "lucide-react";
import { Button } from "#/components/ui/button";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useVlogDayVideo, vlogClient } from "./api";

const { READY, MAKING } = moments.VlogDayVideoStatus;

/** Has the caller's day made into one video on the server, then downloads it: one button for both. */
export function DayVideoButton({ date, empty }: { date: string; empty: boolean }) {
  const { t } = useTranslation("moments");
  const queryClient = useQueryClient();
  const video = useVlogDayVideo(date, !empty).data;
  // Asked anew each time: the address of the file works for an hour only.
  const make = useMutation({
    mutationFn: () => makeVlogDayVideo(queryClient, vlogClient, date),
    onSuccess: (made) => {
      if (made?.status !== READY) return;
      const link = document.createElement("a");
      link.href = made.url;
      link.download = "";
      link.click();
    },
    onError: (error) =>
      say(
        MOMENTS_ANSWERS,
        "vlog.dayVideo.failed",
        {},
        { detail: errorMessage(error, { namespace: "moments" }) },
      ),
  });
  const ready = !empty && video?.status === READY;
  return (
    <Button
      variant="secondary"
      block
      icon={ready ? <Download className="size-4" /> : <Clapperboard className="size-4" />}
      disabled={empty}
      loading={!empty && (make.isPending || video?.status === MAKING)}
      onClick={() => make.mutate()}
    >
      {t(dayVideoLabel(empty ? undefined : video))}
    </Button>
  );
}
