import { useQuery, useQueryClient } from "@tanstack/react-query";
import { media, moments, social } from "@tokuly/api";
import { circleKeys, isCloseFriends } from "@tokuly/core/friends";
import {
  cleanVlogCaption,
  VLOG_CAPTION_MAX,
  VLOG_SECONDS,
  vlogsChanged,
} from "@tokuly/core/moments";
import { randomUUID } from "expo-crypto";
import { router } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import { RotateCcw } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { SelectField, SwitchRow } from "#/components/form-rows";
import { FullScreenModal } from "#/components/full-screen-modal";
import { Page, Spinner } from "#/components/page";
import { askPermission } from "#/components/permission";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { CameraScreen } from "#/features/media/camera-screen";
import type { LocalMedia } from "#/features/media/posts";
import { type UploadState, uploadFile } from "#/features/media/upload";
import { AccountChanged, currentAccount, ensureActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { currentPosition } from "#/platform/location";
import { forgetFiles, keepFile } from "#/platform/transfer";

type Audience = "friends" | "closeFriends" | "circle";

const AUDIENCES: Record<Audience, moments.VlogAudience> = {
  friends: moments.VlogAudience.FRIENDS,
  closeFriends: moments.VlogAudience.CLOSE_FRIENDS,
  circle: moments.VlogAudience.CIRCLE,
};

const circleClient = () => api().service(social.CircleService);

/**
 * Film two seconds and post them: the camera first, then the clip on a loop
 * with a word, who sees it and whether the place goes with it. Everything is
 * sent as the account that filmed; a switch of accounts drops the clip.
 */
export function VlogCaptureScreen() {
  const { t } = useTranslation("moments");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [draftId] = useState(() => randomUUID());
  const [clip, setClip] = useState<{ media: LocalMedia; upload: UploadState }>();
  const [camera, setCamera] = useState(true);
  const [saving, setSaving] = useState(false);
  const [caption, setCaption] = useState("");
  const [audience, setAudience] = useState<Audience>("friends");
  const [circleId, setCircleId] = useState("");
  const [withPlace, setWithPlace] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const controller = useRef<AbortController | null>(null);
  const posted = useRef(false);

  useEffect(
    () => () => {
      controller.current?.abort();
      forgetFiles(draftId);
    },
    [draftId],
  );

  const circles = useQuery({
    queryKey: circleKeys.list,
    queryFn: async () => (await circleClient().listCircles({})).circles,
    enabled: audience === "circle",
  });
  const custom = (circles.data ?? []).filter((circle) => !isCloseFriends(circle));
  const circleChosen = custom.some((circle) => circle.id === circleId);

  const captured = async (file: LocalMedia, account = currentAccount()) => {
    if (!account) return;
    setCamera(false);
    setSaving(true);
    try {
      const kept = await keepFile(draftId, file.uri, file.name);
      ensureActive(account);
      setClip({
        media: { ...file, uri: kept.uri },
        upload: { uri: kept.uri, name: file.name, contentType: file.contentType, size: kept.size },
      });
    } catch (error) {
      if (error instanceof AccountChanged) return;
      toast.error(t("vlog.review.failed"), { description: errorMessage(error) });
      setCamera(true);
    } finally {
      setSaving(false);
    }
  };

  const post = async () => {
    if (busy || posted.current || !clip) return;
    if (audience === "circle" && !circleChosen) {
      toast.error(t("vlog.review.circleMissing"));
      return;
    }
    const account = currentAccount();
    if (!account) return;
    const abort = new AbortController();
    controller.current = abort;
    setBusy(true);
    setProgress(0);
    try {
      const assetId =
        clip.upload.assetId && clip.upload.completed
          ? clip.upload.assetId
          : (
              await uploadFile(account, media.AssetPurpose.VLOG, clip.upload, {
                until: "ready",
                signal: abort.signal,
                save: (upload) =>
                  setClip((current) => (current ? { ...current, upload } : current)),
                onProgress: setProgress,
              })
            ).id;
      ensureActive(account);

      let location: { lat: number; lng: number } | undefined;
      if (withPlace) {
        const allowed = await askPermission("location", {
          reason: t("vlog.review.locationHint"),
        });
        ensureActive(account);
        let position: Awaited<ReturnType<typeof currentPosition>> = null;
        if (allowed) {
          try {
            position = await currentPosition();
          } catch {
            // A place that cannot be read does not hold the clip back.
          }
          ensureActive(account);
        }
        if (position) location = { lat: position.lat, lng: position.lng };
        else {
          setWithPlace(false);
          toast(t("vlog.review.locationFailed"));
        }
      }

      await account.api.service(moments.VlogService).postVlog(
        {
          assetId,
          caption: cleanVlogCaption(caption),
          location,
          audience: AUDIENCES[audience],
          circleId: audience === "circle" ? circleId : "",
        },
        { signal: abort.signal },
      );
      ensureActive(account);
      posted.current = true;
      vlogsChanged(queryClient);
      toast.success(t("vlog.review.posted"));
      if (router.canGoBack()) router.back();
      else router.replace("/vlog");
    } catch (error) {
      if (error instanceof AccountChanged || abort.signal.aborted) return;
      toast.error(t("vlog.review.failed"), { description: errorMessage(error) });
    } finally {
      if (controller.current === abort) controller.current = null;
      setBusy(false);
    }
  };

  const closeCamera = () => {
    setCamera(false);
    // Nothing filmed: there is nothing to review.
    if (!clip && !saving) {
      if (router.canGoBack()) router.back();
      else router.replace("/vlog");
    }
  };

  return (
    <>
      <Page testID="vlog-review">
        {clip ? (
          <>
            <ClipPreview uri={clip.media.uri} />
            <TextField
              testID="vlog-caption"
              label={t("vlog.review.caption")}
              placeholder={t("vlog.review.captionPlaceholder")}
              value={caption}
              onChangeText={(text) => setCaption(text.replace(/\n/g, " "))}
              maxLength={VLOG_CAPTION_MAX}
              editable={!busy}
              returnKeyType="done"
            />
            <SelectField<Audience>
              testID="vlog-audience"
              label={t("vlog.review.audience")}
              value={audience}
              onChange={setAudience}
              options={[
                { value: "friends", label: t("vlog.review.audienceFriends") },
                { value: "closeFriends", label: t("vlog.review.audienceCloseFriends") },
                { value: "circle", label: t("vlog.review.audienceCircle") },
              ]}
            />
            {audience === "circle" &&
              (circles.isPending ? (
                <Spinner />
              ) : custom.length === 0 ? (
                <Text testID="vlog-circle-none" className="text-sm text-ink-soft">
                  {circles.isError ? errorMessage(circles.error) : t("vlog.review.circleNone")}
                </Text>
              ) : (
                <SelectField
                  testID="vlog-circle"
                  label={t("vlog.review.circle")}
                  value={circleChosen ? circleId : ""}
                  onChange={setCircleId}
                  options={custom.map((circle) => ({
                    value: circle.id,
                    label: `${circle.emoji} ${circle.name}`,
                  }))}
                />
              ))}
            <SwitchRow
              testID="vlog-place"
              label={t("vlog.review.location")}
              hint={t("vlog.review.locationHint")}
              value={withPlace}
              disabled={busy}
              onChange={setWithPlace}
            />
            <Button testID="vlog-post" block loading={busy} onPress={() => void post()}>
              {busy
                ? t("vlog.review.posting", { percent: Math.round(progress * 100) })
                : t("vlog.review.post")}
            </Button>
            <Button
              testID="vlog-retake"
              variant="secondary"
              block
              disabled={busy}
              icon={<RotateCcw size={16} color={colors.ink} />}
              onPress={() => setCamera(true)}
            >
              {t("vlog.review.retake")}
            </Button>
          </>
        ) : (
          <View className="py-10">
            <Spinner />
          </View>
        )}
      </Page>
      <FullScreenModal visible={camera} onClose={closeCamera}>
        <CameraScreen
          limitSeconds={VLOG_SECONDS}
          photos={false}
          onCapture={(file) => void captured(file)}
          onClose={closeCamera}
        />
      </FullScreenModal>
    </>
  );
}

/** The filmed clip on a loop, as friends will see it. */
function ClipPreview({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri, (created) => {
    created.loop = true;
    created.play();
  });
  return (
    <View className="aspect-[3/4] w-2/3 self-center overflow-hidden rounded-card bg-black">
      <VideoView
        testID="vlog-preview"
        player={player}
        style={{ width: "100%", height: "100%" }}
        nativeControls={false}
        contentFit="cover"
      />
    </View>
  );
}
