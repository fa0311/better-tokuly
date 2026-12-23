import { common, media } from "@tokuly/api";
import { durationLimit } from "@tokuly/core/errors";
import {
  type CreateSearch,
  circleOf,
  clock,
  DEFAULT_SETTINGS,
  type ShortSettings,
  type SoundChoice,
  soundInput,
} from "@tokuly/core/shorts";
import { router } from "expo-router";
import { Camera, Film, Shuffle } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { SelectField, SwitchRow } from "#/components/form-rows";
import { useLeaveGuard } from "#/components/leave-guard";
import { EmptyState, Section, Spinner } from "#/components/page";
import { toast } from "#/components/toast";
import { useAddMedia } from "#/features/media/add-media";
import { useRecordingLimit } from "#/features/media/limits";
import { type LocalMedia, submitPost } from "#/features/media/posts";
import { errorMessage } from "#/lib/errors";
import i18n from "#/lib/i18n";
import { useTheme } from "#/lib/theme";
import { CaptionField } from "./caption-field";
import { type CoverChoice, CoverPicker } from "./cover-picker";
import { useMyChannels, useShort, useSound } from "./data";
import { SettingsFields } from "./settings-fields";
import { SoundField } from "./sound-field";

/**
 * Posting a short: a vertical video recorded here or picked from the
 * library, cut down to the server's limit when it is longer, a caption with
 * hashtags (suggested while typing), the channel, its cover, its sound, who sees
 * it and what others may do with it. It goes up in the background; "my shorts"
 * shows how it is doing. A link can start it from a sound, a remix or a
 * hashtag (`search`).
 */
export function CreateShortScreen({ search = {} }: { search?: CreateSearch }) {
  const { t } = useTranslation("shorts");
  const { t: tm } = useTranslation("mobile");
  const { colors } = useTheme();
  const limit = useRecordingLimit(media.AssetPurpose.SHORT);
  const channels = useMyChannels();
  const [channelId, setChannelId] = useState("");
  const [video, setVideo] = useState<LocalMedia | null>(null);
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

  const myChannels = channels.data?.channels ?? [];
  const channel = myChannels.find((entry) => entry.summary?.id === channelId) ?? myChannels[0];

  // Leaving gives up the video and what was typed, so it asks first. Once posted it does not:
  // the guard goes off through state, and the form leaves in the effect below, after that
  // render (leaving while the guard is still on would be held back again, without end).
  useLeaveGuard(
    video !== null && !posted,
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
    onAdd: ([picked]) => {
      setVideo(picked);
      // A moment of another video says nothing about this one.
      setCover({ kind: "poster" });
    },
  });

  const post = async () => {
    if (!video || !channel?.summary) return;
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
            notifySubscribers: notify,
            sound: soundDraft,
            cover:
              cover.kind === "frame"
                ? { kind: "frame", offsetMs: Math.round(cover.seconds * 1000) }
                : cover.kind === "image"
                  ? { kind: "image" }
                  : undefined,
            remix:
              search.remix && remixOf.data
                ? { shortId: remixOf.data.id, kind: search.kind ?? "remix" }
                : undefined,
          },
        },
        cover.kind === "image"
          ? [
              video,
              {
                uri: cover.file.uri,
                name: cover.file.name,
                contentType: cover.file.type,
                kind: "image",
              },
            ]
          : [video],
      );
      setPosted(true);
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "shorts" }));
    } finally {
      setBusy(false);
    }
  };

  if (channels.isPending) return <Spinner />;
  if (!channel)
    return (
      <View className="flex-1 justify-center bg-bg">
        <EmptyState
          emoji="📡"
          title={t("create.needChannel")}
          body={t("create.needChannelBody")}
          action={
            <Button testID="short-make-channel" onPress={() => router.push("/studio/channels/new")}>
              {t("create.makeChannel")}
            </Button>
          }
        />
      </View>
    );

  const canPost =
    Boolean(video) &&
    (settings.visibility !== common.Visibility.CIRCLE || settings.circleId) &&
    !busy;
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID="short-composer">
      <ScrollView
        contentContainerClassName="gap-4 px-4 pt-4 pb-12"
        keyboardShouldPersistTaps="handled"
      >
        {search.remix && remixOf.data && (
          <View
            testID="short-remix-banner"
            className="flex-row items-center gap-2 rounded-card bg-brand-soft px-4 py-3"
          >
            <Shuffle color={colors.ink} size={20} />
            <Text className="flex-1 font-bold text-ink">
              {t(search.kind === "duet" ? "create.duetOf" : "create.remixOf", {
                name: remixOf.data.channel?.name ?? "",
              })}
            </Text>
          </View>
        )}
        {video ? (
          <View className="flex-row items-center gap-3 rounded-card bg-surface p-3">
            <Text className="text-3xl">🎬</Text>
            <Text testID="short-video" className="flex-1 font-bold text-ink" numberOfLines={1}>
              {video.duration ? clock(video.duration) : video.name}
            </Text>
            <Button size="sm" variant="ghost" onPress={() => setVideo(null)}>
              {t("create.remove")}
            </Button>
          </View>
        ) : (
          <View className="gap-3">
            <Text className="text-sm text-ink-soft">
              {tm("shorts.pickHint", { limit: durationLimit(i18n, limit) })}
            </Text>
            <View className="flex-row gap-3">
              <Button
                testID="short-pick"
                variant="secondary"
                icon={<Film color={colors.ink} size={18} />}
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
            </View>
          </View>
        )}
        <CaptionField value={caption} onChange={setCaption} />
        {myChannels.length > 1 && (
          <Section>
            <SelectField
              testID="short-channel"
              label={t("form.channel")}
              value={channel.summary?.id ?? ""}
              options={myChannels.map((entry) => ({
                value: entry.summary?.id ?? "",
                label: entry.summary?.name ?? "",
                hint: `@${entry.summary?.handle ?? ""}`,
              }))}
              onChange={setChannelId}
            />
          </Section>
        )}
        {video && (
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
        )}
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
      </ScrollView>
      {adder.node}
    </SafeAreaView>
  );
}
