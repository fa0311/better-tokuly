import { useStore } from "@tanstack/react-form";
import { checkPoll, newPoll, type PollDraft, type PollPlace } from "@tokuly/core/polls";
import { useState } from "react";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { refuseFields, SentFields, useAppForm, useSubmitting } from "#/components/form";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { FormError } from "#/components/text-field";
import { PollEditor } from "./poll-editor";

/**
 * A poll that is written by itself: the editor in a sheet. `send` rejecting keeps it open with what
 * was typed. Mounted for one poll, it starts empty for the next.
 */
export function PollSheet({
  place,
  title,
  lead,
  submitLabel,
  namespace,
  send,
  onClose,
}: {
  place: PollPlace;
  title: string;
  lead?: string;
  submitLabel: string;
  /** Where the place words its refusals. */
  namespace: string;
  /** The question and the choices cleaned as they are sent. */
  send(poll: PollDraft): unknown;
  onClose(): void;
}) {
  const [refused, setRefused] = useState<string>();
  const form = useAppForm({
    defaultValues: { poll: newPoll(place) },
    onSubmit: async ({ value: { poll }, formApi }) => {
      const { question, choices } = checkPoll(poll, place);
      setRefused(undefined);
      try {
        await send({ ...poll, question, choices });
        onClose();
      } catch (error) {
        setRefused(refuseFields(formApi, error, {}, namespace));
      }
    },
  });
  const poll = useStore(form.store, (state) => state.values.poll);
  const { submitting: busy } = useSubmitting(form);
  return (
    <Sheet visible onClose={onClose} dismissible={!busy} testID="poll-sheet">
      <FormScrollView
        contentContainerClassName="gap-4 px-4 pt-1 pb-4"
        footer={
          <form.AppForm>
            <form.SubmitButton testID="poll-send" block disabled={!checkPoll(poll, place).ready}>
              {submitLabel}
            </form.SubmitButton>
          </form.AppForm>
        }
      >
        <View className="gap-1">
          <Heading level={3} centered>
            {title}
          </Heading>
          {lead && <Text className="text-center text-sm text-ink-soft">{lead}</Text>}
        </View>
        <SentFields sending={busy}>
          <form.AppField name="poll">
            {(field) => (
              <PollEditor
                place={place}
                poll={field.state.value}
                onChange={field.handleChange}
                editable={!busy}
              />
            )}
          </form.AppField>
        </SentFields>
        <FormError testID="poll-error">{refused}</FormError>
      </FormScrollView>
    </Sheet>
  );
}
