import { useStore } from "@tanstack/react-form";
import { checkPoll, newPoll, type PollDraft, type PollPlace } from "@tokuly/core/polls";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { PollEditor } from "./poll-editor";

/** A poll that is written by itself: the editor in a dialog, for as long as it is shown. `send` rejecting keeps it open with what was typed. */
export function PollDialog({
  place,
  onClose,
  title,
  lead,
  submitLabel,
  namespace,
  send,
}: {
  place: PollPlace;
  onClose(): void;
  title: string;
  lead?: string;
  submitLabel: string;
  /** Where the place words its refusals. */
  namespace: string;
  /** The question and the choices cleaned as they are sent. */
  send(poll: PollDraft): unknown;
}) {
  const form = useAppForm({
    defaultValues: { poll: newPoll(place) },
    onSubmit: async ({ value: { poll }, formApi }) => {
      const { question, choices } = checkPoll(poll, place);
      try {
        await send({ ...poll, question, choices });
        onClose();
      } catch (error) {
        showRefusal(formApi, error, {}, namespace);
      }
    },
  });
  const poll = useStore(form.store, (state) => state.values.poll);
  return (
    <form.AppForm>
      <FormDialog
        open
        onOpenChange={(open) => !open && onClose()}
        title={title}
        description={lead}
        cancelLabel={false}
        submitLabel={submitLabel}
        submitProps={{ disabled: !checkPoll(poll, place).ready }}
      >
        <form.AppField name="poll">
          {(field) => (
            <PollEditor place={place} poll={field.state.value} onChange={field.handleChange} />
          )}
        </form.AppField>
      </FormDialog>
    </form.AppForm>
  );
}
