import { useStore } from "@tanstack/react-form";
import { common, fromDate, toMillis, video } from "@tokuly/api";
import { publishesWhenReady } from "@tokuly/core/video";
import { VIDEO_ANSWERS } from "@tokuly/core/video/answers";
import { PUBLISH_FIELD_OF_REASON } from "@tokuly/core/video/rules";
import { CalendarClock, Eye } from "lucide-react";
import { FormError, showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { Tabs } from "#/components/ui/tabs";
import { OnTheMapSwitch, useOnTheMap } from "#/features/settings/on-the-map";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useVideo, videoClient } from "../api";
import { toLocalInput } from "../format";
import { AudienceFields } from "./audience-fields";

const { VideoStatus, VideoOrigin, ProcessingState } = video;

/** Publishing: for whom, and when — now, or at a time the creator picks. */
export function PublishDialog({
  open,
  onOpenChange,
  summary,
  visibility,
  circleId = "",
  blocked = false,
  beforePublish,
  onPublished,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  summary: video.VideoSummary;
  /** The audience chosen so far. */
  visibility: common.Visibility;
  /** Its circle, for CIRCLE. */
  circleId?: string;
  /** The details have a problem that must be fixed first. */
  blocked?: boolean;
  beforePublish?(): Promise<unknown>;
  onPublished(updated: video.Video | undefined): void;
}) {
  const { t } = useTranslation("video");
  const first = common.Visibility.PUBLIC;
  // The recording of a live goes where the live was.
  const recording = summary.origin === VideoOrigin.LIVE_ARCHIVE;
  const { data: full } = useVideo(recording ? summary.shortId : "");
  const map = useOnTheMap(full?.studio?.originId);
  const form = useAppForm({
    defaultValues: {
      // "Publish" on a video that is still private means: show it to people.
      visibility: (visibility === common.Visibility.PRIVATE
        ? first
        : visibility) as common.Visibility,
      circleId,
      when: (summary.scheduledAt && !publishesWhenReady(summary) ? "later" : "now") as
        | "now"
        | "later",
      at: toLocalInput(
        summary.scheduledAt
          ? new Date(toMillis(summary.scheduledAt))
          : new Date(Date.now() + 3_600_000),
      ),
    },
    onSubmit: async ({ value, formApi }) => {
      const later = value.when === "later";
      try {
        await beforePublish?.();
        const { video: updated } = await videoClient().publishVideo({
          videoId: summary.id,
          visibility: value.visibility,
          circleId: value.visibility === common.Visibility.CIRCLE ? value.circleId : "",
          publishAt: later ? fromDate(new Date(value.at)) : undefined,
          onMap: map.onMap && (!later || map.ofLive),
        });
        onPublished(updated);
        onOpenChange(false);
        say(
          VIDEO_ANSWERS,
          updated?.summary?.status === VideoStatus.PUBLISHED
            ? "studio.toast.published"
            : later
              ? "studio.toast.scheduled"
              : "studio.toast.publishWhenReady",
        );
      } catch (error) {
        showRefusal(formApi, error, PUBLISH_FIELD_OF_REASON, "video");
      }
    },
  });
  const { when, ...audience } = useStore(form.store, (state) => state.values);

  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("studio.publish.title")}
        description={
          summary.processing === ProcessingState.PROCESSING
            ? t("studio.publish.leadProcessing")
            : t("studio.publish.lead")
        }
        submitLabel={when === "later" ? t("studio.publish.schedule") : t("studio.publish.now")}
        submitProps={{
          icon:
            when === "later" ? <CalendarClock className="size-4" /> : <Eye className="size-4" />,
          disabled: blocked,
        }}
      >
        <AudienceFields
          value={audience}
          onChange={(next) => {
            form.setFieldValue("visibility", next.visibility);
            form.setFieldValue("circleId", next.circleId);
          }}
        />
        <Tabs<"now" | "later">
          value={when}
          onChange={(next) => form.setFieldValue("when", next)}
          items={[
            { value: "now", label: t("studio.publish.whenNow") },
            { value: "later", label: t("studio.publish.whenLater") },
          ]}
        />
        {when === "later" && (
          <form.AppField
            name="at"
            validators={{
              onChange: ({ value }) =>
                new Date(value).getTime() > Date.now() ? undefined : t("studio.publish.atInvalid"),
            }}
          >
            {(field) => (
              <field.TextField
                namespace="video"
                label={t("studio.publish.at")}
                type="datetime-local"
                min={toLocalInput(new Date())}
                hint={t("studio.publish.atHint")}
              />
            )}
          </form.AppField>
        )}
        <OnTheMapSwitch place={map} idle={when === "later"} />
        <FormError error={blocked ? t("studio.publish.fixFirst") : undefined} />
      </FormDialog>
    </form.AppForm>
  );
}
