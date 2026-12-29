import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { media, moments } from "@tokuly/api";
import { AFTER, vlogThings } from "@tokuly/core/actions";
import { VLOG_FOR } from "@tokuly/core/audience";
import {
  cleanVlogCaption,
  PLAIN_LOOK,
  VLOG_CAPTION_MAX,
  VLOG_SECONDS,
  type VlogAudienceChoice,
  type VlogLook,
  videoLook,
  vlogAudience,
  vlogsChanged,
} from "@tokuly/core/moments";
import { MOMENTS_ANSWERS } from "@tokuly/core/moments/answers";
import { randomUUID } from "expo-crypto";
import { router } from "expo-router";
import { RotateCcw } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { AdultsOnlySwitch } from "#/components/adults-only";
import { AudienceField } from "#/components/audience-field";
import { Button } from "#/components/button";
import { SentFields, useAppForm, useSubmitting } from "#/components/form";
import { FullScreenModal } from "#/components/full-screen-modal";
import { useUnsavedGuard } from "#/components/leave-guard";
import { NotRead, notRead, Page, Section, Spinner } from "#/components/page";
import { useNextStep } from "#/features/engagement/next-step";
import { CameraScreen } from "#/features/media/camera-screen";
import type { LocalMedia } from "#/features/media/posts";
import { type UploadState, uploadFile } from "#/features/media/upload";
import { AccountChanged, currentAccount, ensureActive } from "#/features/session/account";
import { OnTheMapSwitch, useOnTheMap } from "#/features/settings/on-the-map";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { forgetFiles, keepFile } from "#/platform/transfer";
import { useVlogGroups } from "./data";
import { LookEditor } from "./look-editor";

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
  const map = useOnTheMap();
  const [progress, setProgress] = useState(0);
  const controller = useRef<AbortController | null>(null);
  const posted = useRef(false);

  const form = useAppForm({
    defaultValues: {
      caption: "",
      audience: (group ? "group" : "friends") as VlogAudienceChoice,
      circleId: "",
      conversationId: group ?? "",
      adultsOnly: false,
    },
    onSubmit: ({ value }) => post(value),
  });
  const { submitting: busy } = useSubmitting(form);
  // The clip itself is what would be lost.
  const guard = useUnsavedGuard(clip !== undefined);
  const { audience, circleId } = useStore(form.store, (state) => state.values);

  useEffect(
    () => () => {
      controller.current?.abort();
      forgetFiles(draftId);
    },
    [draftId],
  );

  const groups = useVlogGroups(audience === "group");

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
      say(MOMENTS_ANSWERS, "vlog.review.failed", {}, { detail: errorMessage(error) });
      setCamera(true);
    } finally {
      setSaving(false);
    }
  };

  const post = async (value: typeof form.state.values) => {
    if (posted.current || !clip) return;
    const account = currentAccount();
    if (!account) return;
    const abort = new AbortController();
    controller.current = abort;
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
          caption: cleanVlogCaption(value.caption),
          adultsOnly: value.adultsOnly,
          onMap: map.onMap,
          ...vlogAudience(value.audience, value),
        },
        { signal: abort.signal },
      );
      ensureActive(account);
      posted.current = true;
      vlogsChanged(queryClient);
      say(MOMENTS_ANSWERS, "vlog.review.posted", {}, { ...(vlog && next(vlogThings(vlog))) });
      if (map.onMap && !vlog?.where) say(MOMENTS_ANSWERS, "vlog.review.locationFailed");
      guard.leave(() => {
        if (router.canGoBack()) router.back();
        else router.replace("/vlog");
      });
    } catch (error) {
      if (error instanceof AccountChanged || abort.signal.aborted) return;
      say(MOMENTS_ANSWERS, "vlog.review.failed", {}, { detail: errorMessage(error) });
    } finally {
      if (controller.current === abort) controller.current = null;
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
            <SentFields sending={busy}>
              <form.AppField name="caption">
                {(field) => (
                  <field.TextField
                    testID="vlog-caption"
                    label={t("vlog.review.caption")}
                    placeholder={t("vlog.review.captionPlaceholder")}
                    input={(text) => text.replace(/\n/g, " ")}
                    maxLength={VLOG_CAPTION_MAX}
                    editable={!busy}
                    returnKeyType="done"
                  />
                )}
              </form.AppField>
              <Section>
                <AudienceField<VlogAudienceChoice>
                  testID="vlog-audience"
                  offer={VLOG_FOR}
                  value={audience}
                  onChange={(next) => form.setFieldValue("audience", next)}
                  circle={{ id: circleId, onChange: (id) => form.setFieldValue("circleId", id) }}
                  group={
                    notRead(groups) ? (
                      <NotRead query={groups} compact />
                    ) : groups.data.length === 0 ? (
                      <Text testID="vlog-group-none" className="text-sm text-ink-soft">
                        {t("vlog.review.groupNone")}
                      </Text>
                    ) : (
                      <form.AppField
                        name="conversationId"
                        validators={{
                          onChange: ({ value }) =>
                            groups.data?.some((one) => one.conversationId === value)
                              ? undefined
                              : t("vlog.review.groupMissing"),
                        }}
                      >
                        {(field) => (
                          <field.Select
                            testID="vlog-group"
                            label={t("vlog.review.group")}
                            options={groups.data.map((one) => ({
                              value: one.conversationId,
                              label: one.name,
                            }))}
                          />
                        )}
                      </form.AppField>
                    )
                  }
                />
              </Section>
              <form.AppField name="adultsOnly">
                {(field) => (
                  <field.Control>
                    {(adultsOnly: boolean, change) => (
                      <AdultsOnlySwitch value={adultsOnly} onChange={change} disabled={busy} />
                    )}
                  </field.Control>
                )}
              </form.AppField>
              <OnTheMapSwitch place={map} disabled={busy} />
            </SentFields>
            <form.AppForm>
              <form.SubmitButton
                testID="vlog-post"
                block
                disabled={
                  (audience === "circle" && !circleId) ||
                  (audience === "group" && !groups.data?.length)
                }
              >
                {busy
                  ? t("vlog.review.posting", { percent: Math.round(progress * 100) })
                  : t("vlog.review.post")}
              </form.SubmitButton>
            </form.AppForm>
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
