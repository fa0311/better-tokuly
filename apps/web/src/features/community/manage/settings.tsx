import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { community } from "@tokuly/api";
import {
  type CommunityDraft,
  can,
  communityKeys,
  draftChanges,
  draftOf,
  dropClosedCommunity,
  FIELD_OF_REASON,
  keepTyped,
  storeCommunity,
} from "@tokuly/core/community";
import { COMMUNITY_ANSWERS } from "@tokuly/core/community/answers";
import { useState } from "react";
import { toast } from "sonner";
import { useLeaveGuard } from "#/components/leave-guard";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { TextField } from "#/components/ui/field";
import { refuseFields, useAppForm } from "#/components/ui/form";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { communityClient, NS } from "../api";
import { CommunityFields } from "../community-form";
import { Notice } from "../parts";

/** The community's profile, rules, join questions, visibility and switches; closing it for good. */
export function SettingsSection({ community: c }: { community: community.Community }) {
  const { t } = useTranslation(NS);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [closing, setClosing] = useState(false);
  const [confirmHandle, setConfirmHandle] = useState("");

  // What the form was filled with: a save sends what differs from it. The form keeps to it too
  // when the community is read again, or a field put back would pass for one left alone.
  const [before, setBefore] = useState(() => draftOf(c));
  const form = useAppForm({
    defaultValues: before,
    onSubmit: async ({ value, formApi }) => {
      try {
        const { community: next } = await communityClient().updateCommunity({
          communityId: c.id,
          ...draftChanges(before, value),
        });
        if (!next) return;
        storeCommunity(queryClient, next);
        void queryClient.invalidateQueries({ queryKey: communityKeys.my });
        const saved = draftOf(next);
        const typed = keepTyped(value, formApi.state.values, saved);
        setBefore(saved);
        formApi.reset(saved);
        for (const field of Object.keys(typed) as (keyof CommunityDraft)[])
          if (typed[field] !== saved[field]) formApi.setFieldValue(field, typed[field]);
        say(COMMUNITY_ANSWERS, "saved");
        // A new handle is a new address.
        if (next.handle !== c.handle)
          void guard.leave(() =>
            navigate({
              to: "/g/$handle/manage/$section",
              params: { handle: next.handle, section: "settings" },
              replace: true,
            }),
          );
      } catch (error) {
        const text = refuseFields(formApi, error, FIELD_OF_REASON, NS);
        if (text) toast.error(text);
      }
    },
  });
  const [visibility, changed] = useStore(form.store, (state) => [
    state.values.visibility,
    Object.values(draftChanges(before, state.values)).some((value) => value !== undefined),
  ]);
  const guard = useLeaveGuard(changed);

  const close = useMutation({
    mutationFn: () => communityClient().deleteCommunity({ communityId: c.id }),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: communityKeys.community(c.handle) });
      dropClosedCommunity(queryClient, c.id);
      say(COMMUNITY_ANSWERS, "manage.settings.closed");
      void guard.leave(() => navigate({ to: "/communities" }));
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });

  return (
    <div>
      {guard.question}
      {visibility !== before.visibility && (
        <Notice tone="warn" className="mb-4">
          {t("manage.settings.visibilityChange")}
        </Notice>
      )}
      <form.AppForm>
        <form.Form>
          <CommunityFields form={form} current={c} />
          <form.SubmitButton block size="lg" className="mt-6">
            {t("save")}
          </form.SubmitButton>
        </form.Form>
      </form.AppForm>
      {can(c, community.Permission.DELETE_COMMUNITY) && (
        <>
          <Heading level={3} className="mt-6 mb-2 px-1">
            {t("manage.settings.danger")}
          </Heading>
          <div className="rounded-card border-2 border-danger p-4">
            <p className="font-bold">{t("manage.settings.close")}</p>
            <p className="mt-1 text-sm text-ink-soft">{t("manage.settings.closeBody")}</p>
            <Button variant="danger" size="sm" className="mt-3" onClick={() => setClosing(true)}>
              {t("manage.settings.close")}
            </Button>
          </div>
          <ConfirmDialog
            open={closing}
            onOpenChange={(open) => {
              setClosing(open);
              setConfirmHandle("");
            }}
            title={t("manage.settings.closeTitle", { name: c.name })}
            description={t("manage.settings.closeConfirm", { handle: c.handle })}
            confirmLabel={t("manage.settings.close")}
            danger
            loading={close.isPending}
            onConfirm={() => confirmHandle.trim() === c.handle && close.mutate()}
          >
            <TextField
              aria-label={t("form.handle")}
              value={confirmHandle}
              placeholder={c.handle}
              autoCapitalize="off"
              autoComplete="off"
              onChange={(event) => setConfirmHandle(event.target.value)}
            />
          </ConfirmDialog>
        </>
      )}
    </div>
  );
}
