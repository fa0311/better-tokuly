import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  EMPTY_POLL_FORM,
  type PollFormValue,
  rememberPoll,
  toCreatePollRequest,
} from "@tokuly/core/plans";
import { PLANS_ANSWERS } from "@tokuly/core/plans/answers";
import { POLL_FIELD_OF_REASON } from "@tokuly/core/plans/rules";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { showRefusal, useAppForm } from "#/components/form";
import { useUnsavedGuard } from "#/components/leave-guard";
import { Page } from "#/components/page";
import { say } from "#/lib/say";
import { asPollViewer } from "../actions";
import { usePlanZone } from "../data";
import { PollFields } from "./poll-form";

/** `/plans/polls/new`: a date poll. Sent, it opens in place of the form. */
export function PollNewScreen() {
  const { t } = useTranslation("plans");
  const zone = usePlanZone();
  const queryClient = useQueryClient();
  const create = useMutation({
    mutationFn: (value: PollFormValue) =>
      asPollViewer((service) => service.createPoll(toCreatePollRequest(value, zone))),
    onSuccess: (response) => {
      const poll = response?.poll;
      if (!poll) return;
      rememberPoll(queryClient, poll);
      say(PLANS_ANSWERS, "poll.created");
      guard.leave(() => router.replace(`/plans/polls/${poll.shortId || poll.id}`));
    },
  });
  const form = useAppForm({
    defaultValues: EMPTY_POLL_FORM,
    onSubmit: async ({ value, formApi }) => {
      try {
        await create.mutateAsync(value);
      } catch (error) {
        showRefusal(formApi, error, POLL_FIELD_OF_REASON, "plans");
      }
    },
  });
  const guard = useUnsavedGuard(useStore(form.store, (state) => !state.isDefaultValue));

  return (
    <Page testID="poll-new">
      <form.AppForm>
        <PollFields form={form} />
        <form.SubmitButton testID="poll-create" size="lg" block>
          {t("poll.create")}
        </form.SubmitButton>
      </form.AppForm>
    </Page>
  );
}
