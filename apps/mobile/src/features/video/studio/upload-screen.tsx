import { common, media } from "@tokuly/api";
import { durationLimit } from "@tokuly/core/errors";
import { byteSize } from "@tokuly/core/format/bytes";
import { beingChecked } from "@tokuly/core/media";
import {
  DESCRIPTION_MAX,
  newUploadDetails,
  TITLE_MAX,
  titleFromFile,
  uploadProblem,
  uploadStage,
  VIDEO_VISIBILITIES,
} from "@tokuly/core/video";
import { router, useLocalSearchParams } from "expo-router";
import { Camera, CircleCheck, Film, RotateCw, X } from "lucide-react-native";
import { type ComponentRef, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, type TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AdultsOnlySwitch } from "#/components/adults-only";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { SelectField } from "#/components/form-rows";
import { IconButton } from "#/components/icon-button";
import { useNameOf } from "#/components/identity";
import { KeyboardAvoidingView, KeyboardAwareScrollView } from "#/components/keyboard";
import { NotRead, notRead, Page, Section } from "#/components/page";
import { SteadyText } from "#/components/steady-text";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { useAddMedia } from "#/features/media/add-media";
import { videoToastId } from "#/features/media/background";
import { useRecordingLimit } from "#/features/media/limits";
import {
  discardPost,
  editVideoPost,
  keepVideoPost,
  type LocalMedia,
  type Post,
  publishVideoPost,
  retryPost,
  submitPost,
  usePosts,
  watchPost,
} from "#/features/media/posts";
import { type OnTheMap, OnTheMapSwitch, useOnTheMap } from "#/features/settings/on-the-map";
import { errorMessage } from "#/lib/errors";
import i18n from "#/lib/i18n";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { CircleField, LockedNote } from "../audience";
import { useVideo } from "../data";
import { ChannelPicker } from "./channel-picker";
import { useStudioChannel } from "./data";
import { ThumbnailField } from "./thumbnail-field";
import { useProcessedAsset } from "./use-processed-asset";

/**
 * `/studio/upload`: a video from the library or the camera goes up at once, and what publishing it
 * takes is asked on the same page meanwhile: its title, who sees it, its thumbnail. "Publish" can be
 * pressed at any time: the video goes out as soon as it is ready. The upload is not this page's
 * (`features/media/posts.ts`): left, it goes on and becomes a draft in the studio. `?post=` opens the
 * page of one on its way.
 */
export function UploadScreen() {
  const nameOf = useNameOf();
  const { t } = useTranslation("video");
  const { query, channels, channel, select } = useStudioChannel();
  const { post: opened } = useLocalSearchParams<{ post?: string }>();
  const [postId, setPostId] = useState(opened);
  const post = usePosts((state) => state.posts.find((each) => each.id === postId));

  if (notRead(query)) return <NotRead query={query} />;
  if (!channel?.summary)
    return (
      <Page testID="upload-needs-channel">
        <Text className="text-xl font-black text-ink">{t("studio.upload.needChannel")}</Text>
        <Text className="text-sm text-ink-soft">{t("studio.upload.needChannelBody")}</Text>
        <Button onPress={() => router.push("/studio/channels/new")}>
          {t("studio.welcome.action")}
        </Button>
      </Page>
    );

  // The channel an upload goes to is settled with the file.
  const target = post
    ? channels.find(({ summary }) => summary?.id === post.videoDraft?.channelId)
    : channel;
  const toChannel = channels.length > 1 && (
    <Text className="px-1 text-sm text-ink-soft">
      {t("studio.upload.toChannel", { name: nameOf({ channel: target?.summary }) })}
    </Text>
  );
  if (post)
    return (
      <Upload key={post.id} post={post}>
        {toChannel}
      </Upload>
    );
  return (
    <Page testID="studio-upload-screen">
      <View className="-mx-4">
        <ChannelPicker channels={channels} selectedId={channel.summary.id} onSelect={select} />
      </View>
      {toChannel}
      <Pick channelId={channel.summary.id} onStarted={setPostId} />
    </Page>
  );
}

/** The camera and the library: what is picked goes up at once. */
function Pick({ channelId, onStarted }: { channelId: string; onStarted(postId: string): void }) {
  const { t } = useTranslation("video");
  const { t: tm } = useTranslation("mobile");
  const { colors } = useTheme();
  const limit = useRecordingLimit(media.AssetPurpose.VIDEO);
  /** Its file is being copied, so that the upload outlives the app. */
  const [starting, setStarting] = useState(false);

  const start = async (picked: LocalMedia) => {
    setStarting(true);
    try {
      onStarted(
        await submitPost({ kind: "video", videoDraft: { channelId, ...newUploadDetails() } }, [
          picked,
        ]),
      );
    } catch (error) {
      setStarting(false);
      toast.error(errorMessage(error, { namespace: "video" }));
    }
  };
  // A video longer than the server takes is not taken (no trimming three hours on a phone).
  const adder = useAddMedia({
    rules: { kinds: ["video"], max: 1, maxVideoSeconds: limit, tools: [] },
    onAdd: ([item]) => void start(item),
  });

  return (
    <View className="gap-3">
      <Text className="text-sm text-ink-soft">
        {tm("videoStudio.pickHint", { limit: durationLimit(i18n, limit) })}
      </Text>
      <View className="flex-row gap-3">
        <Button
          testID="upload-pick"
          icon={<Film color={colors["on-brand"]} size={18} />}
          loading={starting}
          onPress={adder.openLibrary}
        >
          {t("studio.upload.choose")}
        </Button>
        <Button
          testID="upload-record"
          variant="secondary"
          icon={<Camera color={colors.ink} size={18} />}
          disabled={starting}
          onPress={adder.openCamera}
        >
          {tm("videoStudio.record")}
        </Button>
      </View>
      {adder.node}
    </View>
  );
}

/** Its page was left while the file is still going up: it says that it goes on, and where to. */
function sayLeft(post: Post): void {
  // One that has a draft already is done in a moment, and says so then; one that stopped has the
  // studio's pill.
  if (post.draft || post.status === "failed" || post.status === "interrupted") return;
  toast(
    i18n.t(post.videoDraft?.publish ? "studio.upload.left.whenReady" : "studio.upload.left.going", {
      ns: "video",
    }),
    {
      id: videoToastId(post),
      action: {
        label: i18n.t("studio.upload.see", { ns: "video" }),
        onClick: () => router.push({ pathname: "/studio/upload", params: { post: post.id } }),
      },
    },
  );
}

const NOTES = ["before", "whenReady", "ready", "unusable"] as const;

/** One upload: how far it is, its details, and the button that publishes it. */
function Upload({ post, children }: { post: Post; children: React.ReactNode }) {
  const { t } = useTranslation(["video", "media"]);
  const { colors } = useTheme();
  const titleField = useRef<ComponentRef<typeof TextInput>>(null);
  /** Pressed with something missing: the line at the button says what, until it is there. */
  const [missed, setMissed] = useState(false);
  const { id } = post;
  useEffect(() => {
    toast.dismiss(videoToastId({ id }));
    return watchPost(id, sayLeft);
  }, [id]);

  const details = post.videoDraft ?? newUploadDetails();
  const file = post.media[0]?.upload;
  const shortId = post.draft?.shortId ?? "";
  // Read again while it is processed: its thumbnail arrives, and it becomes ready.
  const item = useVideo(shortId).data ?? undefined;
  const asset = useProcessedAsset(item, shortId);
  const stage = uploadStage({
    failed: post.status === "failed" || post.status === "interrupted",
    uploaded: post.media.every(({ assetId }) => assetId !== undefined),
    item,
  });
  const suggestion = titleFromFile(file?.name ?? "");
  const publishing =
    post.status === "done" ||
    (details.publish && post.status === "posting" && post.draft !== undefined);
  const wrong = stage === "failed" || stage === "unusable";
  const percent = Math.round(
    stage === "processing" ? (asset?.progress ?? 0) : stage === "ready" ? 100 : post.progress * 100,
  );
  const line = {
    failed: post.error ?? "",
    uploading: t("studio.upload.uploading", { percent, size: byteSize(file?.size ?? 0) }),
    saving: t("studio.upload.saving"),
    processing: beingChecked(asset)
      ? t("media:check.short")
      : t("studio.upload.processing", { percent }),
    ready: t("studio.upload.ready"),
    unusable: t(
      `studio.processing.reasons.${item?.studio?.processingError || "PROCESSING_FAILED"}`,
      { defaultValue: t("studio.processing.reasons.PROCESSING_FAILED") },
    ),
  }[stage];

  const chosen = useOnTheMap();
  // Once publishing was asked for, what it was asked with is what counts.
  const map: OnTheMap = {
    ...chosen,
    onMap: details.publish ? details.onMap : chosen.onMap,
    choose: (onMap) => {
      chosen.choose(onMap);
      editVideoPost(id, { onMap });
    },
  };
  const problem = uploadProblem(details);
  const missing = missed && stage !== "unusable" ? problem : null;
  const note = t(
    missing
      ? `studio.editor.problem.${missing}`
      : `studio.upload.note.${
          stage === "unusable"
            ? "unusable"
            : details.publish
              ? "whenReady"
              : stage === "ready"
                ? "ready"
                : "before"
        }`,
  );
  const publish = () => {
    if (!problem) return publishVideoPost(id, map.onMap);
    setMissed(true);
    if (problem === "title") titleField.current?.focus();
  };
  const discard = () =>
    void confirm({
      title: t("studio.upload.discardTitle"),
      description: t("studio.upload.discardBody"),
      confirmLabel: t("studio.upload.cancel"),
      danger: true,
      onConfirm: () =>
        discardPost(id).catch((error: unknown) => {
          toast.error(errorMessage(error, { namespace: "video" }));
        }),
    });

  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      <KeyboardAvoidingView className="flex-1">
        <KeyboardAwareScrollView
          testID="studio-upload-screen"
          className="flex-1"
          contentContainerClassName="gap-4 px-4 pt-4 pb-12"
        >
          {children}
          <View className="gap-3 rounded-card bg-surface p-4">
            <View className="flex-row items-center gap-3">
              <View
                className={`size-11 items-center justify-center rounded-2xl border-2 border-ink ${
                  stage === "ready" ? "bg-lime" : "bg-surface-2"
                }`}
              >
                {stage === "ready" ? (
                  <CircleCheck size={24} color={INK_ON_BRIGHT} />
                ) : (
                  <Film size={24} color={colors.ink} />
                )}
              </View>
              <View className="flex-1">
                <Text testID="upload-file" numberOfLines={1} className="font-bold text-ink">
                  {file?.name}
                </Text>
                {/* Two lines of room: what it says never moves what is under it. */}
                <SteadyText
                  testID="upload-status"
                  accessibilityLiveRegion="polite"
                  numberOfLines={2}
                  others={["\n"]}
                  className={`text-sm leading-5 ${wrong ? "font-bold text-danger" : "text-ink-soft"}`}
                >
                  {line}
                </SteadyText>
              </View>
              {stage === "failed" ? (
                <IconButton
                  testID="upload-retry"
                  label={t("actions.retry")}
                  icon={<RotateCw size={20} color={colors.ink} />}
                  onPress={() => retryPost(id)}
                />
              ) : (
                <View className="size-11" />
              )}
              <IconButton
                testID="upload-discard"
                label={t("studio.upload.cancel")}
                icon={<X size={20} color={colors.ink} />}
                disabled={publishing}
                onPress={discard}
              />
            </View>
            <View
              accessibilityRole="progressbar"
              accessibilityLabel={t("studio.upload.progress")}
              accessibilityValue={{ min: 0, max: 100, now: percent }}
              className="h-3 overflow-hidden rounded-full border-2 border-ink bg-surface-3"
            >
              <View
                className={`h-full ${wrong ? "bg-danger" : "bg-lime"}`}
                style={{ width: `${percent}%` }}
              />
            </View>
          </View>

          <Section title={t("studio.upload.detailsTitle")} lead={t("studio.upload.detailsLead")}>
            <View className="gap-2 p-4">
              <TextField
                ref={titleField}
                testID="upload-title"
                label={t("studio.editor.title")}
                value={details.title}
                maxLength={TITLE_MAX}
                placeholder={t("studio.editor.titlePlaceholder")}
                onChangeText={(title) => editVideoPost(id, { title })}
              />
              {suggestion ? (
                <View
                  // Its room stays once it was taken.
                  className={details.title ? "opacity-0" : undefined}
                  pointerEvents={details.title ? "none" : "auto"}
                  accessibilityElementsHidden={details.title !== ""}
                  importantForAccessibility={details.title ? "no-hide-descendants" : "auto"}
                >
                  <Pressable
                    testID="title-suggestion"
                    accessibilityRole="button"
                    onPress={() => editVideoPost(id, { title: suggestion })}
                    className="min-h-11 max-w-full justify-center self-start rounded-full bg-brand-soft px-4 active:opacity-70"
                  >
                    <Text numberOfLines={1} className="text-sm font-bold text-brand-strong">
                      {t("studio.upload.suggestion", { title: suggestion })}
                    </Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
            <SelectField
              testID="upload-audience"
              label={t("studio.editor.audience")}
              value={String(details.visibility)}
              onChange={(value) =>
                editVideoPost(id, {
                  visibility: Number(value) as common.Visibility,
                  audienceChosen: true,
                })
              }
              options={VIDEO_VISIBILITIES.map((option) => ({
                value: String(option.value),
                label: t(`visibility.${option.key}`),
                hint: t(`visibility.${option.key}Hint`),
              }))}
            />
            {details.visibility === common.Visibility.CIRCLE && (
              <CircleField
                value={details.circleId}
                onChange={(circleId) => editVideoPost(id, { circleId, audienceChosen: true })}
              />
            )}
            <LockedNote text={t("visibility.lockedNote")} />
            <View className="p-4">
              <TextField
                testID="upload-description"
                label={t("studio.editor.description")}
                value={details.description}
                maxLength={DESCRIPTION_MAX}
                multiline
                placeholder={t("studio.editor.descriptionPlaceholder")}
                onChangeText={(description) => editVideoPost(id, { description })}
              />
            </View>
            <View className="px-4 pb-4">
              <AdultsOnlySwitch
                value={details.adultsOnly}
                onChange={(adultsOnly) => editVideoPost(id, { adultsOnly })}
              />
            </View>
          </Section>

          <Section title={t("studio.thumbnail.title")} lead={t("studio.thumbnail.lead")}>
            <View className="p-4">
              <ThumbnailField video={item} videoKey={shortId} />
            </View>
          </Section>
        </KeyboardAwareScrollView>
        <View className="gap-2 border-t border-line bg-bg px-4 py-3">
          <SteadyText
            testID="upload-note"
            accessibilityLiveRegion="polite"
            others={NOTES.map((key) => t(`studio.upload.note.${key}`))}
            className={`text-sm leading-5 font-bold ${missing ? "text-danger" : "text-ink"}`}
          >
            {note}
          </SteadyText>
          <OnTheMapSwitch place={map} disabled={publishing} />
          <Button
            testID="upload-publish"
            block
            size="lg"
            variant={details.publish ? "secondary" : "primary"}
            disabled={stage === "unusable"}
            loading={publishing}
            onPress={details.publish ? () => keepVideoPost(id) : publish}
          >
            {t(details.publish ? "studio.upload.undo" : "studio.publish.action")}
          </Button>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
