import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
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
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { ConfirmDialog, confirm } from "#/components/confirm";
import { SentFields, showRefusal, useAppForm } from "#/components/form";
import { useLeaveGuard } from "#/components/leave-guard";
import { Notice } from "#/components/notice";
import { FormError, TextField } from "#/components/text-field";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { CommunityFields, useCommunityArt } from "../community-fields";
import { NS } from "../data";
import { useStaffWrite } from "./write";

/** The community's profile, rules, join questions, visibility and switches; closing it for good. */
export function SettingsSection({ community: c }: { community: community.Community }) {
  const { t } = useTranslation([NS, "video", "shorts"]);
  const queryClient = useQueryClient();
  // What the form was filled with: a save sends what differs from it. The form keeps to it too when
  // the community is read again, or a field put back would pass for one left alone.
  const [before, setBefore] = useState(() => draftOf(c));
  const pictures = useCommunityArt(c);
  // Where to go once the guard below is off: the address this page was opened at is gone.
  const [leaving, setLeaving] = useState<string>();
  const save = useStaffWrite(
    `settings-${c.id}`,
    (account, sent: CommunityDraft) =>
      account.api
        .service(community.CommunityService)
        .updateCommunity({ communityId: c.id, ...draftChanges(before, sent) }),
    ({ community: next }, sent) => {
      if (!next) return;
      const saved = draftOf(next);
      const typed = keepTyped(sent, form.state.values, saved);
      setBefore(saved);
      pictures.refill(next);
      form.reset(saved);
      for (const field of Object.keys(typed) as (keyof CommunityDraft)[])
        if (typed[field] !== saved[field]) form.setFieldValue(field, typed[field]);
      storeCommunity(queryClient, next);
      void queryClient.invalidateQueries({ queryKey: communityKeys.my });
      say(COMMUNITY_ANSWERS, "saved");
      // A new handle is a new address.
      if (next.handle !== before.handle) setLeaving(`/g/${next.handle}`);
    },
  );
  const form = useAppForm({
    defaultValues: before,
    onSubmit: async ({ value, formApi }) => {
      try {
        await save.send(value);
      } catch (error) {
        showRefusal(formApi, error, FIELD_OF_REASON, NS);
      }
    },
  });
  const [visibility, dirty] = useStore(form.store, ({ values }) => [
    values.visibility,
    Object.values(draftChanges(before, values)).some((change) => change !== undefined),
  ]);

  useLeaveGuard(
    (dirty || pictures.uploading) && !leaving,
    (leave) =>
      void confirm({
        title: t("common:unsaved.title"),
        confirmLabel: t("common:unsaved.leave"),
        cancelLabel: t("common:unsaved.keep"),
        danger: true,
        onConfirm: leave,
      }),
  );
  const opened = before.handle;
  const [openedAt] = useState(opened);
  useEffect(() => {
    if (!leaving) return;
    // The community's own screens under this one were opened at the address that is gone.
    router.dismissTo(`/g/${openedAt}`);
    // Back to it where it is under this one too, instead of a second one on top.
    router.dismissTo(leaving as never);
  }, [leaving, openedAt]);

  return (
    <>
      <SentFields sending={save.isPending}>
        <CommunityFields form={form} current={c} pictures={pictures} />
      </SentFields>
      {visibility !== before.visibility && (
        <Notice tone="warn">{t("manage.settings.visibilityChange")}</Notice>
      )}
      <form.AppForm>
        <form.SubmitButton
          testID="community-save"
          block
          size="lg"
          disabled={!dirty || pictures.uploading}
        >
          {t("save")}
        </form.SubmitButton>
      </form.AppForm>
      {can(c, community.Permission.DELETE_COMMUNITY) && (
        <CloseCommunity community={c} onClosed={() => setLeaving("/communities")} />
      )}
    </>
  );
}

/** Closing the community for good, once its handle was typed. */
function CloseCommunity({
  community: c,
  onClosed,
}: {
  community: community.Community;
  onClosed(): void;
}) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [handle, setHandle] = useState("");
  const close = useStaffWrite(
    `close-${c.id}`,
    (account) =>
      account.api.service(community.CommunityService).deleteCommunity({ communityId: c.id }),
    () => {
      setOpen(false);
      dropClosedCommunity(queryClient, c.id);
      say(COMMUNITY_ANSWERS, "manage.settings.closed");
      onClosed();
    },
    { once: true, failed: () => {} },
  );
  return (
    <View className="mt-4 gap-3 rounded-card border-2 border-danger p-4">
      <View className="gap-1">
        <Text className="font-bold text-ink">{t("manage.settings.close")}</Text>
        <Text className="text-sm text-ink-soft">{t("manage.settings.closeBody")}</Text>
      </View>
      <View className="self-start">
        <Button
          testID="community-close"
          size="sm"
          variant="danger"
          onPress={() => {
            setHandle("");
            close.reset();
            setOpen(true);
          }}
        >
          {t("manage.settings.close")}
        </Button>
      </View>
      <ConfirmDialog
        open={open}
        testID="community-closing"
        onOpenChange={setOpen}
        title={t("manage.settings.closeTitle", { name: c.name })}
        description={t("manage.settings.closeConfirm", { handle: c.handle })}
        confirmLabel={t("manage.settings.close")}
        danger
        loading={close.isPending}
        confirmDisabled={handle.trim() !== c.handle}
        onConfirm={() => close.write(undefined)}
      >
        <TextField
          testID="community-closing-handle"
          label={t("form.handle")}
          placeholder={c.handle}
          value={handle}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="off"
          editable={!close.isPending}
          onChangeText={setHandle}
        />
        <FormError testID="community-closing-error">
          {close.error ? errorMessage(close.error, { namespace: NS }) : undefined}
        </FormError>
      </ConfirmDialog>
    </View>
  );
}
