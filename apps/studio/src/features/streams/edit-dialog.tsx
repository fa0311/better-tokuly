import { useMutation, useQueryClient } from "@tanstack/react-query";
import { live } from "@tokuly/api";
import { ADULTS_ONLY } from "@tokuly/core/actions";
import {
  editedForm,
  editStage,
  type StageEdits,
  saveStage,
  settledEdits,
  storeStream,
  streamForm,
  TITLE_LENGTH,
} from "@tokuly/core/live";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "#/components/button";
import { Dialog } from "#/components/dialog";
import { CheckRow, TextBox, TextInput } from "#/components/fields";
import { useAccountTimeZone } from "#/lib/account";
import { chatClient, streamClient } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import {
  AboutFields,
  AudienceFields,
  DeliveryFields,
  formReady,
  ScheduleFields,
} from "./stream-fields";

const { StreamStatus } = live;

/**
 * Changes a stream: its title, description and audience, its genre, game,
 * tags and thumbnail, its delivery options, and while it has not started,
 * when and how it starts. What the server keeps fixed is not offered, as on
 * the web: the schedule and auto-start once on air, everything but
 * the words and who sees it once over. Only what was changed is sent (`streamChanges`).
 */
export function EditStreamDialog({
  stream,
  open,
  onClose,
}: {
  stream: live.Stream;
  open: boolean;
  onClose(): void;
}) {
  const { t } = useTranslation("studio");
  return (
    <Dialog open={open} onClose={onClose} title={t("live:form.editTitle")}>
      {/* The dialog mounts it per opening: the form starts from the stream as it is now. */}
      <EditForm stream={stream} onDone={onClose} />
    </Dialog>
  );
}

function EditForm({ stream, onDone }: { stream: live.Stream; onDone(): void }) {
  const { t } = useTranslation("studio");
  const queryClient = useQueryClient();
  const zone = useAccountTimeZone();
  const upcoming = stream.summary?.status === StreamStatus.UPCOMING;
  const ended = stream.summary?.status === StreamStatus.ENDED;
  const [before, setBefore] = useState(() => streamForm(stream, zone));
  const [edits, setEdits] = useState<StageEdits>({});
  const [uploading, setUploading] = useState(false);
  const form = editedForm(before, edits);
  const change = (patch: StageEdits) => setEdits((now) => editStage(before, now, patch));
  const ready = formReady(form) && !uploading;
  const save = useMutation({
    mutationFn: (sent: StageEdits) =>
      saveStage(streamClient, chatClient, stream, before, sent, zone),
    onSuccess: (saved, sent) => {
      storeStream(queryClient, saved);
      toast.success(t("live:form.saved"));
      // `edits` are those of now: what was changed while it was being saved stays, for another save.
      const left = settledEdits(edits, sent);
      if (Object.keys(left).length === 0) return onDone();
      setBefore(streamForm(saved, zone));
      setEdits(left);
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (ready && !save.isPending) save.mutate(edits);
      }}
      data-testid="edit-stream"
    >
      <TextInput
        label={t("live:form.title")}
        value={form.title}
        maxLength={TITLE_LENGTH}
        onChange={(event) => change({ title: event.target.value })}
      />
      <TextBox
        label={t("live:form.description")}
        value={form.description}
        maxLength={5000}
        onChange={(event) => change({ description: event.target.value })}
      />
      <AudienceFields form={form} onChange={change} />
      <CheckRow
        label={t(ADULTS_ONLY.label)}
        hint={t(ADULTS_ONLY.hint)}
        checked={form.adultsOnly}
        onChange={(adultsOnly) => change({ adultsOnly })}
      />
      {upcoming && <ScheduleFields form={form} onChange={change} zone={zone} />}
      {!ended && (
        <>
          <AboutFields
            form={form}
            onChange={change}
            thumbnail={stream.summary?.thumbnail}
            onUploading={setUploading}
          />
          <DeliveryFields form={form} onChange={change} started={!upcoming} />
        </>
      )}
      <footer className="flex justify-end">
        <Button type="submit" disabled={!ready} loading={save.isPending}>
          {t("live:form.save")}
        </Button>
      </footer>
    </form>
  );
}
