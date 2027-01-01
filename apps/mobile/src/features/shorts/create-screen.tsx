import { common, type live, media } from "@tokuly/api";
import { durationLimit } from "@tokuly/core/errors";
import { ownLiveOf } from "@tokuly/core/live";
import {
  type CreateSearch,
  canMakeShort,
  circleOf,
  clock,
  DEFAULT_SETTINGS,
  type ShortSettings,
  type SoundChoice,
  soundInput,
  tooWide,
} from "@tokuly/core/shorts";
import { SHORTS_ANSWERS } from "@tokuly/core/shorts/answers";
import { router } from "expo-router";
import { Camera, Film, Scissors, Shuffle } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { SelectField, SwitchRow } from "#/components/form-rows";
import { useHandleOf, useNameOf } from "#/components/identity";
import { KeyboardAwareScrollView } from "#/components/keyboard";
import { useLeaveGuard } from "#/components/leave-guard";
import { Notice } from "#/components/notice";
import { NotRead, notRead, Section } from "#/components/page";
import { Row } from "#/components/row";
import { SafeAreaView } from "#/components/safe-area";
import { toast } from "#/components/toast";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { useClip } from "#/features/live/clips";
import { useAddMedia } from "#/features/media/add-media";
import { useRecordingLimit } from "#/features/media/limits";
import { type LocalMedia, submitPost } from "#/features/media/posts";
import { useMe } from "#/features/session/store";
import { OnTheMapSwitch, useOnTheMap } from "#/features/settings/on-the-map";
import { useMyChannels } from "#/features/video/studio/data";
import { NoChannel } from "#/features/video/studio/no-channel";
import { mediaUrl } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import i18n from "#/lib/i18n";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { CaptionField } from "./caption-field";
import { ClipChooser } from "./clip-chooser";
import { type CoverChoice, CoverPicker } from "./cover-picker";
import { useShort, useSound } from "./data";
import { SettingsFields } from "./settings-fields";
import { SoundField } from "./sound-field";

/** The video a short is made from: a file of the creator's, or a clip they cut. */
type Source = { kind: "file"; file: LocalMedia } | { kind: "clip"; clip: live.Clip };

/** What the cover's frames are taken from, and its length. */
function videoOf(source: Source): { uri: string; duration?: number } {
  if (source.kind === "file") return source.file;
  const { playback, durationSeconds } = source.clip;
  return {
    uri: mediaUrl(playback?.mp4Url || playback?.hlsUrl) ?? "",
    duration: durationSeconds,
  };
}

/**
 * Posting a short. First the video: a vertical one recorded here or picked from the
 * library, cut down to the server's limit when it is longer, or a clip the creator
 * cut from a stream or a video. Once it is there, what goes with it: a caption with
 * hashtags (suggested while typing), the channel, its cover, its sound, who sees
 * it and what others may do with it. It goes up in the background; "my shorts"
 * shows how it is doing. A link can start it from a sound, a remix, a
 * clip or a hashtag (`search`).
 */
export function CreateShortScreen({ search = {} }: { search?: CreateSearch }) {
  const handleOf = useHandleOf();
  const nameOf = useNameOf();
  const { t } = useTranslation("shorts");
  const { t: tm } = useTranslation("mobile");
  const { colors } = useTheme();
  const limit = useRecordingLimit(media.AssetPurpose.SHORT);
  const channels = useMyChannels();
  const [channelId, setChannelId] = useState("");
  const [source, setSource] = useState<Source | null>(null);
  const [choosingClip, setChoosingClip] = useState(false);
  const me = useMe();
  const emojiText = useEmojiText();
  const [cover, setCover] = useState<CoverChoice>({ kind: "poster" });
  const [caption, setCaption] = useState(search.tag ? `#${search.tag} ` : "");
  const [settings, setSettings] = useState<ShortSettings>(DEFAULT_SETTINGS);
  const [notify, setNotify] = useState(true);
  const [sound, setSound] = useState<SoundChoice>({ kind: "own", title: "" });
  const [busy, setBusy] = useState(false);
  const [posted, setPosted] = useState(false);

  // "Use this sound" and "remix this short": what the link asked for.
  const linkedSound = useSound(search.sound);
  const [soundApplied, setSoundApplied] = useState(false);
  if (linkedSound.data && !soundApplied) {
    setSoundApplied(true);
    if (linkedSound.data.reusable) setSound({ kind: "existing", sound: linkedSound.data });
  }
  const remixOf = useShort(search.remix);

  const take = (next: Source | null) => {
    setSource(next);
    // A moment of another video says nothing about this one.
    setCover({ kind: "poster" });
  };
  // "Make a short of this clip": taken once it is ready, unless something else was chosen by then.
  const linkedClip = useClip(search.clip ?? "").data;
  const [clipApplied, setClipApplied] = useState(false);
  if (linkedClip && !clipApplied && canMakeShort(linkedClip)) {
    setClipApplied(true);
    if (!source) take({ kind: "clip", clip: linkedClip });
  }

  const myChannels = channels.data?.channels ?? [];
  const map = useOnTheMap(ownLiveOf(source?.kind === "clip" ? source.clip : undefined, myChannels));
  const channel = myChannels.find((entry) => entry.summary?.id === channelId) ?? myChannels[0];

  // Leaving gives up the video and what was typed, so it asks first. Once posted it does not:
  // the guard goes off through state, and the form leaves in the effect below, after that
  // render (leaving while the guard is still on would be held back again, without end).
  useLeaveGuard(
    source !== null && !posted,
    (leave) =>
      void confirm({
        title: t("create.leaveTitle"),
        description: t("create.leaveBody"),
        confirmLabel: t("create.leave"),
        cancelLabel: t("create.keepEditing"),
        danger: true,
        onConfirm: leave,
      }),
  );
  useEffect(() => {
    if (posted) router.replace("/shorts/mine");
  }, [posted]);

  // The camera and the library; a video longer than the server takes is cut down first (or not taken).
  const adder = useAddMedia({
    rules: { kinds: ["video"], max: 1, maxVideoSeconds: limit, tools: ["trim"] },
    onAdd: ([file]) => {
      if (!file) return;
      // The server would refuse it once it is up, long after the person went on.
      if (tooWide(file)) say(SHORTS_ANSWERS, "errors:SHORT_NOT_VERTICAL");
      else take({ kind: "file", file });
    },
  });

  const post = async () => {
    if (!source || !channel?.summary) return;
    setBusy(true);
    try {
      const soundDraft = soundInput(sound)?.sound;
      await submitPost(
        {
          kind: "short",
          short: {
            caption: caption.trim(),
            visibility: settings.visibility,
            circleId: circleOf(settings),
            commentsEnabled: settings.commentsEnabled,
            channelId: channel.summary.id,
            allowRemix: settings.allowRemix,
            allowDuet: settings.allowDuet,
            adultsOnly: settings.adultsOnly,
            notifySubscribers: notify,
            onMap: map.onMap,
            sound: soundDraft,
            cover:
              cover.kind === "frame"
                ? { kind: "frame", offsetMs: Math.round(cover.seconds * 1000) }
                : cover.kind === "image"
                  ? { kind: "image" }
                  : undefined,
            clip:
              source.kind === "clip"
                ? { id: source.clip.id, assetId: source.clip.assetId }
                : undefined,
            remix:
              search.remix && remixOf.data
                ? { shortId: remixOf.data.id, kind: search.kind ?? "remix" }
                : undefined,
          },
        },
        [
          // A clip's media is on the server already.
          ...(source.kind === "file" ? [source.file] : []),
          ...(cover.kind === "image"
            ? [
                {
                  uri: cover.file.uri,
                  name: cover.file.name,
                  contentType: cover.file.type,
                  kind: "image" as const,
                },
              ]
            : []),
        ],
      );
      setPosted(true);
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "shorts" }));
    } finally {
      setBusy(false);
    }
  };

  if (notRead(channels)) return <NotRead query={channels} />;
  if (!channel)
    return (
      <View className="flex-1 justify-center bg-bg">
        <NoChannel to="shorts" />
      </View>
    );

  const canPost = (settings.visibility !== common.Visibility.CIRCLE || settings.circleId) && !busy;
  const video = source && videoOf(source);
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID="short-composer">
      <KeyboardAwareScrollView contentContainerClassName="gap-4 px-4 pt-4 pb-12">
        {search.remix && remixOf.data && (
          <Notice tone="good" icon={Shuffle} testID="short-remix-banner">
            {t(search.kind === "duet" ? "create.duetOf" : "create.remixOf", {
              name: nameOf({ channel: remixOf.data.channel }),
            })}
          </Notice>
        )}
        {source ? (
          <Row
            card
            testID="short-video"
            leading={<Text className="text-3xl">{source.kind === "clip" ? "✂️" : "🎬"}</Text>}
            title={
              <Text numberOfLines={1} className="shrink text-base font-bold text-ink">
                {source.kind === "clip"
                  ? emojiText(t("create.clipSource", { title: source.clip.title }), 16)
                  : source.file.duration
                    ? clock(source.file.duration)
                    : source.file.name}
              </Text>
            }
            note={source.kind === "clip" && clock(source.clip.durationSeconds)}
          >
            <Button size="sm" variant="ghost" onPress={() => take(null)}>
              {t("create.remove")}
            </Button>
          </Row>
        ) : (
          <View className="gap-3">
            <Text className="text-sm text-ink-soft">
              {tm("shorts.pickHint", { limit: durationLimit(i18n, limit) })}
            </Text>
            <View className="flex-row flex-wrap gap-3">
              <Button
                testID="short-pick"
                icon={<Film color={colors["on-brand"]} size={18} />}
                onPress={adder.openLibrary}
              >
                {t("create.choose")}
              </Button>
              <Button
                testID="short-record"
                variant="secondary"
                icon={<Camera color={colors.ink} size={18} />}
                onPress={adder.openCamera}
              >
                {tm("shorts.record")}
              </Button>
              <Button
                testID="short-from-clip"
                variant="secondary"
                icon={<Scissors color={colors.ink} size={18} />}
                onPress={() => setChoosingClip(true)}
              >
                {t("create.fromClip")}
              </Button>
            </View>
          </View>
        )}
        {video && (
          <>
            <CaptionField value={caption} onChange={setCaption} />
            {myChannels.length > 1 && (
              <Section>
                <SelectField
                  testID="short-channel"
                  label={t("form.channel")}
                  value={channel.summary?.id ?? ""}
                  options={myChannels.map((entry) => ({
                    value: entry.summary?.id ?? "",
                    label: nameOf({ channel: entry.summary }),
                    hint: handleOf({ channel: entry.summary }),
                  }))}
                  onChange={setChannelId}
                />
              </Section>
            )}
            <Section title={t("form.cover.title")}>
              <View className="p-4">
                <CoverPicker
                  // The player and its filmstrip are of one video.
                  key={video.uri}
                  src={video.uri}
                  duration={video.duration}
                  value={cover}
                  onChange={setCover}
                />
              </View>
            </Section>
            <Section title={t("form.sound.title")} lead={t("form.sound.lead")}>
              <SoundField value={sound} onChange={setSound} />
            </Section>
            <Section title={t("form.audience")}>
              <SettingsFields value={settings} onChange={setSettings} />
              <SwitchRow
                testID="short-notify-switch"
                label={t("form.notify")}
                hint={t("form.notifyHint")}
                value={notify}
                onChange={setNotify}
              />
            </Section>
            <OnTheMapSwitch place={map} disabled={busy} />
            <Button
              testID="short-post"
              block
              size="lg"
              loading={busy}
              disabled={!canPost}
              onPress={() => void post()}
            >
              {t("create.post")}
            </Button>
          </>
        )}
      </KeyboardAwareScrollView>
      {adder.node}
      {choosingClip && me?.user && (
        <ClipChooser
          userId={me.user.id}
          onPick={(clip) => {
            setChoosingClip(false);
            take({ kind: "clip", clip });
          }}
          onClose={() => setChoosingClip(false)}
        />
      )}
    </SafeAreaView>
  );
}
