import { useQueryClient } from "@tanstack/react-query";
import { community } from "@tokuly/api";
import {
  can,
  communityKeys,
  draftChanges,
  dropClosedCommunity,
  storeCommunity,
} from "@tokuly/core/community";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { ConfirmDialog, confirm } from "#/components/confirm";
import { useLeaveGuard } from "#/components/leave-guard";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { CommunityFields, useCommunityForm } from "../community-fields";
import { NS } from "../data";
import { Notice } from "../parts";
import { SheetError } from "./sheets";
import { useStaffWrite } from "./write";

/** The community's profile, rules, join questions, visibility and switches; closing it for good. */
export function SettingsSection({ community: c }: { community: community.Community }) {
  const { t } = useTranslation([NS, "video", "shorts"]);
  const queryClient = useQueryClient();
  const form = useCommunityForm(c);
  const { before, draft } = form;
  // Where to go once the guard below is off: the address this page was opened at is gone.
  const [leaving, setLeaving] = useState<string>();
  const changes = draftChanges(before, draft);
  const dirty = Object.values(changes).some((change) => change !== undefined);

  const save = useStaffWrite(
    `settings-${c.id}`,
    (account, sent: typeof draft) =>
      account.api
        .service(community.CommunityService)
        .updateCommunity({ communityId: c.id, ...draftChanges(before, sent) }),
    ({ community: next }, sent) => {
      if (!next) return;
      form.fill(next, sent);
      storeCommunity(queryClient, next);
      void queryClient.invalidateQueries({ queryKey: communityKeys.my });
      toast.success(t("saved"));
      // A new handle is a new address.
      if (next.handle !== before.handle) setLeaving(`/g/${next.handle}`);
    },
    {
      once: true,
      failed: (error) => {
        if (!form.refuse(error)) toast.error(errorMessage(error, { namespace: NS }));
      },
    },
  );

  useLeaveGuard(
    (dirty || form.uploading) && !leaving,
    (leave) =>
      void confirm({
        title: t("video:studio.editor.unsaved"),
        confirmLabel: t("shorts:create.leave"),
        cancelLabel: t("shorts:create.keepEditing"),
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
      <View pointerEvents={save.isPending ? "none" : "auto"} className="gap-4">
        <CommunityFields form={form} />
      </View>
      {draft.visibility !== before.visibility && (
        <Notice warn>{t("manage.settings.visibilityChange")}</Notice>
      )}
      <Button
        testID="community-save"
        block
        size="lg"
        loading={save.isPending}
        disabled={!dirty || !form.ready}
        onPress={() => {
          if (form.complete()) save.write(draft);
        }}
      >
        {t("save")}
      </Button>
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
      toast(t("manage.settings.closed"));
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
        <SheetError testID="community-closing-error">
          {close.error ? errorMessage(close.error, { namespace: NS }) : undefined}
        </SheetError>
      </ConfirmDialog>
    </View>
  );
}
