import { useQuery, useQueryClient } from "@tanstack/react-query";
import { media, moments, social } from "@tokuly/api";
import { AFTER, vlogThings } from "@tokuly/core/actions";
import { circleKeys, isCloseFriends } from "@tokuly/core/friends";
import {
  cleanVlogCaption,
  PLAIN_LOOK,
  VLOG_AUDIENCE_CHOICES,
  VLOG_CAPTION_MAX,
  VLOG_SECONDS,
  type VlogAudienceChoice,
  type VlogLook,
  videoLook,
  vlogAudience,
  vlogsChanged,
} from "@tokuly/core/moments";
import { randomUUID } from "expo-crypto";
import { router } from "expo-router";
import { RotateCcw } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { AdultsOnlySwitch } from "#/components/adults-only";
import { Button } from "#/components/button";
import { SelectField } from "#/components/form-rows";
import { FullScreenModal } from "#/components/full-screen-modal";
import { Page, Spinner } from "#/components/page";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { useNextStep } from "#/features/engagement/next-step";
import { CameraScreen } from "#/features/media/camera-screen";
import type { LocalMedia } from "#/features/media/posts";
import { type UploadState, uploadFile } from "#/features/media/upload";
import { AccountChanged, currentAccount, ensureActive } from "#/features/session/account";
import { OnTheMapSwitch, useOnTheMap } from "#/features/settings/on-the-map";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { forgetFiles, keepFile } from "#/platform/transfer";
import { useVlogGroups } from "./data";
import { LookEditor } from "./look-editor";

const circleClient = () => api().service(social.CircleService);

/**
 * Film two seconds and post them: the camera first, then the clip on a loop
 * with a filter, a drawing and a word, who sees it and whether the place goes with it. Everything is
 * sent as the account that filmed; a switch of accounts drops the clip.
 * `group`: the group chat it is filmed for.
 */
export function VlogCaptureScreen({ group }: { group?: string }) {
  const { t } = useTranslation("moments");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const next = useNextStep(AFTER.vlogPosted);
  const [draftId] = useState(() => randomUUID());
  const [clip, setClip] = useState<{
    media: LocalMedia;
    upload: UploadState;
    /** The look the upload is made with: another one takes another upload. */
    made: VlogLook;
  }>();
  const [look, setLook] = useState(PLAIN_LOOK);
  const [camera, setCamera] = useState(true);
  const [saving, setSaving] = useState(false);
  const [caption, setCaption] = useState("");
  const [audience, setAudience] = useState<VlogAudienceChoice>(group ? "group" : "friends");
  const [circleId, setCircleId] = useState("");
  const [conversationId, setConversationId] = useState(group ?? "");
  const [adultsOnly, setAdultsOnly] = useState(false);
  const map = useOnTheMap();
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

  const groups = useVlogGroups(audience === "group");
  const groupChosen = groups.data?.some((one) => one.conversationId === conversationId);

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
        made: PLAIN_LOOK,
      });
      // What was drawn was drawn on the other clip; the filter stays.
      setLook((look) => ({ ...look, strokes: [] }));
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
    if (audience === "group" && !groupChosen) {
      toast.error(t("vlog.review.groupMissing"));
      return;
    }
    const account = currentAccount();
    if (!account) return;
    const abort = new AbortController();
    controller.current = abort;
    setBusy(true);
    setProgress(0);
    try {
      const { uri, name, contentType, size } = clip.upload;
      const upload: UploadState =
        clip.made === look ? clip.upload : { uri, name, contentType, size, look: videoLook(look) };
      const assetId =
        upload.assetId && upload.completed
          ? upload.assetId
          : (
              await uploadFile(account, media.AssetPurpose.VLOG, upload, {
                until: "ready",
                signal: abort.signal,
                save: (upload) =>
                  setClip((current) => (current ? { ...current, upload, made: look } : current)),
                onProgress: setProgress,
              })
            ).id;
      ensureActive(account);

      const { vlog } = await account.api.service(moments.VlogService).postVlog(
        {
          assetId,
          caption: cleanVlogCaption(caption),
          adultsOnly,
          onMap: map.onMap,
          ...vlogAudience(audience, { circleId, conversationId }),
        },
        { signal: abort.signal },
      );
      ensureActive(account);
      posted.current = true;
      vlogsChanged(queryClient);
      toast.success(t("vlog.review.posted"), vlog && next(vlogThings(vlog)));
      if (map.onMap && !vlog?.where) toast(t("vlog.review.locationFailed"));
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
            <LookEditor
              key={clip.media.uri}
              uri={clip.media.uri}
              look={look}
              onChange={setLook}
              disabled={busy}
            />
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
            <SelectField<VlogAudienceChoice>
              testID="vlog-audience"
              label={t("vlog.review.audience")}
              value={audience}
              onChange={setAudience}
              options={VLOG_AUDIENCE_CHOICES.map(({ value, label }) => ({
                value,
                label: t(label),
              }))}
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
            {audience === "group" &&
              (groups.isPending ? (
                <Spinner />
              ) : !groups.data?.length ? (
                <Text testID="vlog-group-none" className="text-sm text-ink-soft">
                  {groups.isError ? errorMessage(groups.error) : t("vlog.review.groupNone")}
                </Text>
              ) : (
                <SelectField
                  testID="vlog-group"
                  label={t("vlog.review.group")}
                  value={groupChosen ? conversationId : ""}
                  onChange={setConversationId}
                  options={groups.data.map((one) => ({
                    value: one.conversationId,
                    label: one.name,
                  }))}
                />
              ))}
            <AdultsOnlySwitch value={adultsOnly} onChange={setAdultsOnly} disabled={busy} />
            <OnTheMapSwitch place={map} disabled={busy} />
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
