import { peaksOf, playTime } from "@tokuly/core/chat";
import { CHAT_ANSWERS } from "@tokuly/core/chat/answers";
import { Mic, SendHorizontal, Trash2 } from "lucide-react-native";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { AppState, Pressable, Text, View } from "react-native";
import { Gesture, GestureDetector, State } from "react-native-gesture-handler";
import { DragArea } from "#/components/drag-area";
import { askPermission } from "#/components/permission";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { voiceHeld } from "#/lib/livekit";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { VoiceRecorder } from "#/platform/recorder";
import type { OutgoingFile } from "./outbox";

/** A voice message is cut off (and sent) at this length. */
const MAX_SECONDS = 300;
/** Holding the button longer than this makes it "hold to talk": letting go sends. */
const HOLD_MS = 450;
/** Recordings shorter than this are a slip of the finger, not a message. */
const MIN_SECONDS = 0.6;
/** Bars of the live waveform. */
const LIVE_BARS = 28;
/** Sliding this far away from the button while holding it throws the recording away. */
const SLIDE_AWAY = 80;

/**
 * Voice messages in the composer, as on the web: tap the microphone to start and tap send when
 * done, or hold it while talking and let go to send (sliding away cancels). `button` stands where
 * the send button does and is the same view before and during the recording, so that the finger
 * that started it can end it; `bar` takes the text field's place while recording. In the
 * background the microphone is off: the recording waits and goes on when the app is back.
 */
export function useVoiceRecorder(onRecorded: (file: OutgoingFile) => void): {
  recording: boolean;
  bar: ReactNode;
  button: ReactNode;
} {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const session = useRef<VoiceRecorder | null>(null);
  /** The request for the microphone that is under way; cancelled when nobody waits for it any more. */
  const attempt = useRef<{ cancelled: boolean } | null>(null);
  const press = useRef<{ started: boolean; held: boolean } | null>(null);
  const gone = useRef(false);
  const [recording, setRecording] = useState(false);
  const [levels, setLevels] = useState<number[]>([]);
  const [elapsed, setElapsed] = useState(0);

  const finish = async (keep: boolean) => {
    const current = session.current;
    session.current = null;
    // Let go while the microphone was still being asked for: that recording must not start.
    if (attempt.current) attempt.current.cancelled = true;
    setRecording(false);
    setLevels([]);
    setElapsed(0);
    if (!current) return;
    if (!keep || current.elapsedSeconds < MIN_SECONDS) {
      await current.cancel();
      if (keep) say(CHAT_ANSWERS, "voice.tooShort");
      return;
    }
    try {
      const recorded = await current.stop();
      // The conversation was left, or the account, while the file was being closed.
      if (gone.current) return;
      onRecorded({
        kind: "audio",
        uri: recorded.uri,
        name: `voice-${Date.now()}.m4a`,
        type: "audio/mp4",
        durationSeconds: recorded.durationSeconds,
        waveform: peaksOf(recorded.levels),
      });
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const start = async () => {
    if (session.current || attempt.current) return;
    const mine = { cancelled: false };
    attempt.current = mine;
    try {
      if (!(await askPermission("microphone", { reason: t("voice.why") })) || mine.cancelled)
        return;
      const started = await VoiceRecorder.start(
        (level) => setLevels((current) => [...current.slice(-(LIVE_BARS - 1)), level]),
        { inCall: voiceHeld() },
      );
      // Nobody is waiting for it any more: free the microphone at once.
      if (mine.cancelled) return await started.cancel();
      session.current = started;
      setRecording(true);
    } catch (error) {
      if (!mine.cancelled) toast.error(errorMessage(error));
    } finally {
      if (attempt.current === mine) attempt.current = null;
    }
  };

  // The timer, and the cut-off at the maximum length.
  // `finish` only reads refs and what never changes while recording.
  useEffect(() => {
    if (!recording) return;
    const timer = setInterval(() => {
      const seconds = session.current?.elapsedSeconds ?? 0;
      setElapsed(seconds);
      if (seconds >= MAX_SECONDS) void finish(true);
    }, 200);
    const appState = AppState.addEventListener("change", (state) => {
      if (state === "background") session.current?.pause();
      else if (state === "active") session.current?.resume();
    });
    return () => {
      clearInterval(timer);
      appState.remove();
    };
  }, [recording]);

  // Leaving the conversation mid-recording throws the recording away and frees the microphone.
  useEffect(() => {
    gone.current = false;
    return () => {
      gone.current = true;
      if (attempt.current) attempt.current.cancelled = true;
      void session.current?.cancel();
      session.current = null;
    };
  }, []);

  // A quick tap leaves the recording running ("locked": send and the bin end it); holding makes it
  // "hold to talk", where letting go sends. Sliding away cancels, however quickly.
  const slide = Gesture.Pan()
    .withTestId("voice-press")
    .minDistance(0)
    .runOnJS(true)
    .onBegin(() => {
      const started = !session.current;
      press.current = { started, held: false };
      if (started) void start();
    })
    .onFinalize((event) => {
      const down = press.current;
      press.current = null;
      if (!down) return;
      // A finger that never moved ends as FAILED (the pan never became active), which is a tap or a hold.
      const slidAway = Math.hypot(event.translationX, event.translationY) > SLIDE_AWAY;
      const letGo = !slidAway && event.state !== State.CANCELLED;
      if (!down.started) {
        if (letGo) void finish(true);
      } else if (slidAway || down.held) void finish(letGo);
    });
  // How long the finger was down is the system's to say: a busy app hears of its going down and up
  // late, and would take a tap for a hold that was let go at once.
  const hold = Gesture.LongPress()
    .withTestId("voice-hold")
    .minDuration(HOLD_MS)
    .maxDistance(10_000)
    .shouldCancelWhenOutside(false)
    .runOnJS(true)
    .onStart(() => {
      if (press.current) press.current.held = true;
    });

  const button = (
    <DragArea>
      <GestureDetector gesture={Gesture.Simultaneous(slide, hold)}>
        <View
          testID={recording ? "voice-send" : "composer-voice"}
          accessible
          accessibilityRole="button"
          accessibilityLabel={recording ? t("voice.send") : t("voice.record")}
          accessibilityHint={recording ? undefined : t("voice.hint")}
          accessibilityActions={[{ name: "activate" }]}
          onAccessibilityAction={() => void (session.current ? finish(true) : start())}
          className={`h-11 w-11 items-center justify-center rounded-full ${recording ? "bg-brand" : "bg-surface-2"}`}
        >
          {recording ? (
            <SendHorizontal size={20} color={colors["on-brand"]} />
          ) : (
            <Mic size={22} color={colors.ink} />
          )}
        </View>
      </GestureDetector>
    </DragArea>
  );

  const bars = [
    ...Array.from({ length: Math.max(0, LIVE_BARS - levels.length) }, () => 0),
    ...levels,
  ];
  const bar = (
    <View testID="voice-recording" className="min-w-0 flex-1 flex-row items-center gap-2">
      <Pressable
        testID="voice-cancel"
        accessibilityRole="button"
        accessibilityLabel={t("voice.cancel")}
        onPress={() => void finish(false)}
        className="h-11 w-11 items-center justify-center rounded-full active:bg-surface-2"
      >
        <Trash2 size={20} color={colors["word-danger"]} />
      </Pressable>
      <View
        accessible
        accessibilityLabel={t("voice.recording", { time: playTime(elapsed) })}
        className="h-11 min-w-0 flex-1 flex-row items-center gap-2 rounded-full bg-surface-2 px-4"
      >
        <View className="size-2.5 rounded-full bg-live" />
        <Text style={{ fontVariant: ["tabular-nums"] }} className="text-sm font-black text-ink">
          {playTime(elapsed)}
        </Text>
        <View className="h-7 min-w-0 flex-1 flex-row items-center justify-end gap-[2px] overflow-hidden">
          {bars.map((level, index) => (
            <View
              key={index}
              className="w-[3px] rounded-full bg-brand"
              style={{ height: `${Math.max(10, Math.round(level * 100))}%` }}
            />
          ))}
        </View>
      </View>
    </View>
  );

  return { recording, bar, button };
}
