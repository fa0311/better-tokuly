import { create, notes, toMillis, media as uploads } from "@tokuly/api";
import { ageOrDay } from "@tokuly/core/format";
import { shownAccount, shownName } from "@tokuly/core/hosts";
import { hostOf } from "@tokuly/core/links";
import { remoteFileState } from "@tokuly/core/media";
import { noteSubject } from "@tokuly/core/notes";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import { Image } from "expo-image";
import { Music, Play } from "lucide-react-native";
import { memo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Linking, Pressable, Text, View } from "react-native";
import { Chip } from "#/components/card";
import { UserFace, UserName } from "#/components/identity";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { openRemoteProfile } from "#/features/federation/remote-account";
import { remoteEmojiText } from "#/features/federation/remote-emoji-text";
import { MediaViewer, picturesToView } from "#/features/media/viewer";
import i18n from "#/lib/i18n";
import { say } from "#/lib/say";
import { NotePoll } from "./poll";
import { NoteRichText } from "./rich-text";
import { useRemoteFile } from "./use-remote-file";

/**
 * A post from another server in the following timeline: who wrote it there and
 * when, its text, the way to its own server and a report. Read-only: no
 * likes, renotes or replies, only votes in its poll.
 */
export const RemoteNoteCard = memo(function RemoteNoteCard({ note }: { note: notes.Note }) {
  const { t } = useTranslation("federation");
  const [revealed, setRevealed] = useState(false);
  const [reporting, setReporting] = useState(false);
  const origin = note.remote;
  if (!origin) return null;
  const open = () => void Linking.openURL(origin.url);

  return (
    <View
      testID={`remote-note-${note.id}`}
      className="gap-2 border-b border-line bg-surface px-4 py-3"
    >
      <View className="flex-row gap-3">
        <UserFace user={note.author} size="md" onPress={() => openRemoteProfile(origin.address)} />
        <View className="min-w-0 flex-1 gap-1.5">
          <View className="flex-row items-center gap-1.5">
            <UserName
              user={note.author}
              drawName={(name, size) =>
                remoteEmojiText(name || shownAccount(origin.address), origin.authorEmojis, size)
              }
              onPress={() => openRemoteProfile(origin.address)}
            />
            <Text className="shrink text-sm text-ink-faint" numberOfLines={1}>
              {shownAccount(origin.address)}
            </Text>
            <Text className="ml-auto text-xs text-ink-faint">
              {ageOrDay(i18n, toMillis(note.createdAt))}
            </Text>
          </View>
          <Chip>{`🌐 ${t("remote.badge")}`}</Chip>
          {note.contentWarning && !revealed ? (
            <View className="gap-2 rounded-2xl bg-surface-2 p-3">
              <Text className="font-bold text-ink">
                ⚠️ {note.contentWarningText || t("remote.sensitive")}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => setRevealed(true)}
                className="self-start rounded-full bg-ink px-3 py-1.5"
              >
                <Text className="text-sm font-black text-surface">{t("remote.reveal")}</Text>
              </Pressable>
            </View>
          ) : (
            <>
              <NoteRichText note={note} />
              {origin.images.length > 0 && <RemoteImages images={origin.images} onOpen={open} />}
              {origin.media.length > 0 && <RemoteMediaList media={origin.media} />}
              {note.poll && <NotePoll note={note} poll={note.poll} />}
              {origin.pollElsewhere && (
                <Pressable
                  testID="remote-poll-elsewhere"
                  accessibilityRole="link"
                  onPress={open}
                  className="rounded-2xl bg-surface-2 px-3 py-2.5"
                >
                  <Text className="text-sm font-bold text-ink-soft">📊 {t("remote.poll")}</Text>
                </Pressable>
              )}
              {origin.hasMedia && (
                <Pressable
                  accessibilityRole="link"
                  onPress={open}
                  className="rounded-2xl bg-surface-2 px-3 py-2.5"
                >
                  <Text className="text-sm font-bold text-ink-soft">🖼️ {t("remote.media")}</Text>
                </Pressable>
              )}
            </>
          )}
          <View className="flex-row items-center">
            <Pressable accessibilityRole="link" onPress={open} hitSlop={6}>
              <Text className="text-sm font-bold text-ink-soft">
                ↗ {t("remote.open")}{" "}
                <Text className="font-normal text-ink-faint">{shownName(hostOf(origin.url))}</Text>
              </Text>
            </Pressable>
            <Pressable
              testID="remote-note-report"
              accessibilityRole="button"
              onPress={() => setReporting(true)}
              hitSlop={6}
              className="ml-auto"
            >
              <Text className="text-sm font-bold text-ink-faint">⚑ {t("remote.report")}</Text>
            </Pressable>
          </View>
        </View>
      </View>
      <ReportSheet
        subject={reporting ? noteSubject(note.id) : null}
        label={t("remote.reportLabel", { address: shownAccount(origin.address) })}
        remote
        onClose={() => setReporting(false)}
      />
    </View>
  );
});

/**
 * A post's pictures, as this server serves them (looked at and re-encoded,
 * never loaded from the other server). A tap shows one full screen.
 */
function RemoteImages({ images, onOpen }: { images: notes.RemoteImage[]; onOpen(): void }) {
  const { t } = useTranslation("federation");
  const [viewing, setViewing] = useState<number>();
  const shown = images.filter((picture) => picture.image?.url);
  return (
    <View testID="remote-images" className="flex-row flex-wrap gap-1.5 overflow-hidden rounded-2xl">
      {shown.map((picture, index) => (
        <RemotePicture
          key={`${picture.image?.url}-${index}`}
          picture={picture}
          // Without a description, named like the pictures of our own notes.
          label={picture.alt || t("notes:media.open", { index: index + 1, count: shown.length })}
          alone={shown.length === 1}
          onView={() => setViewing(index)}
          onOriginal={onOpen}
        />
      ))}
      <MediaViewer
        attachments={picturesToView(shown.map(({ image }) => image))}
        index={viewing}
        caption={(index) => shown[index]?.alt || undefined}
        // On its own server: it is no upload of this one's.
        said={() => undefined}
        onClose={() => setViewing(undefined)}
      />
    </View>
  );
}

/**
 * One picture, in its own shape when it is alone. While this server still checks it, its box says so and it
 * appears there by itself; one that is not there leaves its description, and a tap opens the original post.
 */
function RemotePicture({
  picture: { image, alt },
  label,
  alone,
  onView,
  onOriginal,
}: {
  picture: notes.RemoteImage;
  label: string;
  alone: boolean;
  onView(): void;
  onOriginal(): void;
}) {
  const { t } = useTranslation("federation");
  const { state, attempt, failed } = useRemoteFile(image?.url ?? "");
  const shape = image && image.width > 0 && image.height > 0 ? image.width / image.height : 4 / 3;
  const box = {
    width: "100%",
    aspectRatio: alone ? shape : 1,
    maxHeight: 384,
    borderRadius: 12,
  } as const;
  return (
    <Pressable
      accessibilityRole="imagebutton"
      accessibilityLabel={label}
      onPress={state === "shown" ? onView : onOriginal}
      style={{ width: alone ? "100%" : "48.5%" }}
    >
      {state === "shown" ? (
        <Image
          key={attempt}
          source={image?.url}
          contentFit="cover"
          accessibilityIgnoresInvertColors
          onError={failed}
          style={box}
        />
      ) : (
        <View style={box} className="items-center justify-center gap-1 bg-surface-2 p-3">
          {state === "checking" && (
            <Text className="text-center text-sm font-bold text-ink-soft">
              {t("remote.checking")}
            </Text>
          )}
          <Text numberOfLines={3} className="text-center text-sm text-ink-faint">
            {alt || "🖼️"}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

/**
 * A post's videos and recordings, streamed by this server (never loaded
 * from the other one): a tile each that plays full screen, once this server
 * has looked at it; until then a tap says that it is still checked.
 */
function RemoteMediaList({ media }: { media: notes.RemoteMedia[] }) {
  const { t } = useTranslation("federation");
  const [playing, setPlaying] = useState<string>();
  const play = async (item: notes.RemoteMedia) => {
    const state = await remoteFileState(item.url);
    if (state === "shown") setPlaying(item.url);
    else
      say(
        NOTES_ANSWERS,
        state === "checking" ? "federation:remote.checking" : "federation:remote.unplayable",
      );
  };
  return (
    <View testID="remote-media" className="gap-1.5">
      {media.map((item, index) => {
        const audio = item.kind === notes.RemoteMediaKind.AUDIO;
        const label = item.alt || t(audio ? "remote.audio" : "remote.video");
        return (
          <Pressable
            key={`${item.url}-${index}`}
            accessibilityRole="button"
            accessibilityLabel={label}
            onPress={() => void play(item)}
            className="flex-row items-center gap-3 rounded-2xl bg-ink px-4 py-3"
            style={
              !audio && item.width && item.height
                ? { aspectRatio: Math.max(item.width / item.height, 1) }
                : undefined
            }
          >
            {audio ? (
              <Music color="#ffffff" size={20} />
            ) : (
              <Play color="#ffffff" fill="#ffffff" size={22} />
            )}
            <Text numberOfLines={2} className="flex-1 text-sm font-bold text-white">
              {label}
            </Text>
          </Pressable>
        );
      })}
      <MediaViewer
        attachments={
          playing
            ? [create(uploads.AttachmentSchema, { kind: uploads.AssetKind.VIDEO, url: playing })]
            : []
        }
        index={playing ? 0 : undefined}
        // On its own server: it is no upload of this one's.
        said={() => undefined}
        onClose={() => setPlaying(undefined)}
      />
    </View>
  );
}
