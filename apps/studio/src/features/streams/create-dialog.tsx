import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { live } from "@tokuly/api";
import { ADULTS_ONLY } from "@tokuly/core/actions";
import {
  createStage,
  editedForm,
  editStage,
  lastStreamQuery,
  newStreamChat,
  newStreamForm,
  type StageEdits,
  storeStream,
  TITLE_LENGTH,
} from "@tokuly/core/live";
import { CalendarClock, Radio } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "#/components/button";
import { Dialog } from "#/components/dialog";
import { CheckRow, TextInput } from "#/components/fields";
import { useAccountTimeZone, useMe } from "#/lib/account";
import { streamClient } from "#/lib/api";
import { copyStreamLink } from "#/lib/copy-link";
import { errorMessage } from "#/lib/errors";
import { OnTheMapRow, useOnTheMap } from "./on-the-map";
import {
  AboutFields,
  AudienceFields,
  DeliveryFields,
  formReady,
  ScheduleFields,
} from "./stream-fields";

/**
 * Makes a stream on the channel: right away (it goes on air when the encoder
 * connects) or scheduled, which lists it with a countdown. It starts with the
 * settings of the channel's last stream, as on the web (`newStreamForm`).
 */
export function CreateStreamDialog({
  channelId,
  open,
  onClose,
  onCreated,
}: {
  channelId: string;
  open: boolean;
  onClose(): void;
  onCreated(streamId: string): void;
}) {
  const { t } = useTranslation("studio");
  // Read before the dialog is opened, so that it opens on its fields.
  const last = useQuery(lastStreamQuery(streamClient, channelId));
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t("create.title")}
      description={t("live:form.scheduleLead")}
    >
      {last.isPending ? (
        <div className="h-96 animate-pulse rounded-2xl bg-surface-2" />
      ) : (
        // Without the last stream's settings (the read failed) it starts with the usual ones.
        <CreateForm
          channelId={channelId}
          last={last.data}
          onDone={(streamId) => {
            onCreated(streamId);
            onClose();
          }}
        />
      )}
    </Dialog>
  );
}

function CreateForm({
  channelId,
  last,
  onDone,
}: {
  channelId: string;
  last: live.Stream | null | undefined;
  onDone(streamId: string): void;
}) {
  const { t } = useTranslation("studio");
  const queryClient = useQueryClient();
  const zone = useAccountTimeZone();
  // Gifts are for streamers of 18 and over: a younger one sees why viewers cannot send any.
  const minor = Boolean(useMe()?.minor);
  // What the form starts with is what it opened with: a read behind it moves nothing.
  const [before] = useState(() => newStreamForm(last, "", zone));
  const [chat] = useState(() => newStreamChat(last));
  const [edits, setEdits] = useState<StageEdits>({});
  const [uploading, setUploading] = useState(false);
  const map = useOnTheMap(true);
  const form = editedForm(before, edits);
  const change = (patch: StageEdits) => setEdits((now) => editStage(before, now, patch));
  const ready = formReady(form) && !uploading;
  const create = useMutation({
    mutationFn: () =>
      createStage(streamClient, channelId, {
        form,
        chat,
        zone,
        onMap: map.onMap && !form.scheduled,
      }),
    onSuccess: (stream) => {
      const summary = stream.summary;
      storeStream(queryClient, stream);
      toast.success(
        t("live:form.created"),
        // A planned stream is announced: its link is the next step.
        summary && form.scheduled
          ? {
              duration: 8000,
              action: { label: t("stream.copyLink"), onClick: () => void copyStreamLink(summary) },
            }
          : undefined,
      );
      if (summary) onDone(summary.id);
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (ready && !create.isPending) create.mutate();
      }}
    >
      <TextInput
        label={t("create.titleLabel")}
        value={form.title}
        maxLength={TITLE_LENGTH}
        placeholder={t("live:form.titlePlaceholder")}
        onChange={(event) => change({ title: event.target.value })}
      />
      <AudienceFields form={form} onChange={change} />
      <CheckRow
        label={t(ADULTS_ONLY.label)}
        hint={t(ADULTS_ONLY.hint)}
        checked={form.adultsOnly}
        onChange={(adultsOnly) => change({ adultsOnly })}
      />
      <ScheduleFields form={form} onChange={change} zone={zone} />
      <AboutFields form={form} onChange={change} onUploading={setUploading} />
      <DeliveryFields form={form} onChange={change} giftsAgeRestricted={minor} />
      <OnTheMapRow place={map} idle={form.scheduled} />
      <footer className="flex justify-end">
        <Button
          type="submit"
          icon={form.scheduled ? <CalendarClock /> : <Radio />}
          disabled={!ready}
          loading={create.isPending}
        >
          {form.scheduled ? t("create.submitScheduled") : t("create.submit")}
        </Button>
      </footer>
    </form>
  );
}
