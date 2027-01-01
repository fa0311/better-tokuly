import { useStore } from "@tanstack/react-form";
import { common, fromDate, toMillis, video } from "@tokuly/api";
import { PUBLISHED_FOR } from "@tokuly/core/audience";
import { formatDate } from "@tokuly/core/format";
import { combine, formatDay, timeOf, ymd } from "@tokuly/core/plans";
import { publishesWhenReady } from "@tokuly/core/video";
import { VIDEO_ANSWERS } from "@tokuly/core/video/answers";
import { PUBLISH_FIELD_OF_REASON } from "@tokuly/core/video/rules";
import { CalendarClock, Eye } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { AudienceField } from "#/components/audience-field";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { Row, Section } from "#/components/page";
import { PickerSheet } from "#/components/picker-sheet";
import { Sheet } from "#/components/sheet";
import { Tabs } from "#/components/tabs";
import { FormError } from "#/components/text-field";
import { currentAccount } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { OnTheMapSwitch, useOnTheMap } from "#/features/settings/on-the-map";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { useVideo, videoClient } from "../data";

const { VideoStatus, VideoOrigin, ProcessingState } = video;
const DEFAULT_TIME_ZONE = "Asia/Tokyo";

/** Publishing: for whom, and when (now, or at a time the creator picks). */
export function PublishSheet({
  summary,
  visibility,
  circleId = "",
  blocked = false,
  beforePublish,
  onPublished,
  onClose,
}: {
  summary: video.VideoSummary;
  /** The audience chosen so far. */
  visibility: common.Visibility;
  /** Its circle, for CIRCLE. */
  circleId?: string;
  /** The details have a problem that must be fixed first. */
  blocked?: boolean;
  beforePublish?(): Promise<boolean>;
  onPublished(updated: video.Video | undefined): void;
  onClose(): void;
}) {
  const { t, i18n } = useTranslation(["video", "common"]);
  const { colors } = useTheme();
  const me = useMe();
  const zone = me?.timeZone || DEFAULT_TIME_ZONE;
  const [picking, setPicking] = useState<"date" | "time" | null>(null);
  // The recording of a live goes where the live was.
  const recording = summary.origin === VideoOrigin.LIVE_ARCHIVE;
  const { data: full } = useVideo(recording ? summary.shortId : "");
  const map = useOnTheMap(full?.studio?.originId);
  const form = useAppForm({
    defaultValues: {
      // "Publish" on a video that is still private means: show it to people.
      visibility: (visibility === common.Visibility.PRIVATE
        ? common.Visibility.PUBLIC
        : visibility) as common.Visibility,
      circleId,
      when: (summary.scheduledAt && !publishesWhenReady(summary) ? "later" : "now") as
        | "now"
        | "later",
      at: summary.scheduledAt
        ? new Date(toMillis(summary.scheduledAt))
        : new Date(Math.ceil((Date.now() + 3_600_000) / 300_000) * 300_000),
    },
    onSubmit: async ({ value, formApi }) => {
      const owner = currentAccount();
      const later = value.when === "later";
      try {
        if (beforePublish && !(await beforePublish())) return;
        const answer = await asAccount(
          () =>
            videoClient().publishVideo({
              videoId: summary.id,
              visibility: value.visibility,
              circleId: value.visibility === common.Visibility.CIRCLE ? value.circleId : "",
              publishAt: later ? fromDate(value.at) : undefined,
              onMap: map.onMap && (!later || map.ofLive),
            }),
          owner,
        );
        if (!answer) return;
        onPublished(answer.video);
        onClose();
        say(
          VIDEO_ANSWERS,
          answer.video?.summary?.status === VideoStatus.PUBLISHED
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
  const {
    visibility: chosen,
    circleId: list,
    when,
  } = useStore(form.store, (state) => state.values);
  const { submitting } = useSubmitting(form);

  return (
    <Sheet visible onClose={onClose} testID="publish-sheet">
      <View className="gap-3 px-4 pb-4">
        <Heading
          lead={
            summary.processing === ProcessingState.PROCESSING
              ? t("studio.publish.leadProcessing")
              : t("studio.publish.lead")
          }
        >
          {t("studio.publish.title")}
        </Heading>
        <Section>
          <AudienceField
            testID="publish-audience"
            offer={PUBLISHED_FOR}
            value={chosen}
            onChange={(visibility) => form.setFieldValue("visibility", visibility)}
            circle={{ id: list, onChange: (id) => form.setFieldValue("circleId", id) }}
            locks
          />
        </Section>
        <Tabs<"now" | "later">
          testID="publish-when"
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
                value.getTime() > Date.now() ? undefined : t("studio.publish.atInvalid"),
            }}
          >
            {(field) => {
              const at = field.state.value;
              const day = ymd(at, zone);
              const time = formatDate(i18n.language, at, "time", zone);
              return (
                <>
                  <Section lead={t("studio.publish.atHint")}>
                    <Row
                      testID="publish-date"
                      title={t("studio.publish.at")}
                      note={formatDay(day, i18n.language, ymd(new Date(), zone))}
                      onPress={() => setPicking("date")}
                    />
                    <Row testID="publish-time" title={time} onPress={() => setPicking("time")} />
                  </Section>
                  <field.Errors live namespace="video" />
                  <PickerSheet
                    testID="publish"
                    visible={picking !== null}
                    title={t("studio.publish.at")}
                    value={at}
                    zone={zone}
                    mode={picking === "time" ? "time" : "date"}
                    minimumDate={new Date()}
                    confirmLabel={t("common:actions.ok")}
                    onSelect={(picked) => {
                      const next =
                        picking === "time"
                          ? combine(day, timeOf(picked, zone), zone)
                          : combine(ymd(picked, zone), time, zone);
                      if (next) field.handleChange(next);
                    }}
                    onClose={() => setPicking(null)}
                  />
                </>
              );
            }}
          </form.AppField>
        )}
        <OnTheMapSwitch place={map} idle={when === "later"} disabled={submitting} />
        <FormError>{blocked ? t("studio.publish.fixFirst") : undefined}</FormError>
        <View className="flex-row justify-end gap-2">
          <Button variant="ghost" onPress={onClose}>
            {t("actions.cancel")}
          </Button>
          <form.AppForm>
            <form.SubmitButton
              testID="publish-confirm"
              icon={
                when === "later" ? (
                  <CalendarClock size={16} color={colors["on-brand"]} />
                ) : (
                  <Eye size={16} color={colors["on-brand"]} />
                )
              }
              disabled={blocked}
            >
              {when === "later" ? t("studio.publish.schedule") : t("studio.publish.now")}
            </form.SubmitButton>
          </form.AppForm>
        </View>
      </View>
    </Sheet>
  );
}
