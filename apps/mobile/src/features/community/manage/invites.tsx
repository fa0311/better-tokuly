import { useQueryClient } from "@tanstack/react-query";
import { community, toMillis } from "@tokuly/api";
import {
  communityKeys,
  dropFromList,
  INVITE_EXPIRIES,
  INVITE_EXPIRY_DEFAULT,
  INVITE_NOTE_LENGTH,
  INVITE_USES,
  inviteHref,
} from "@tokuly/core/community";
import { INVITE_FIELD_OF_REASON, inviteNoteRule } from "@tokuly/core/community/rules";
import { Copy, Plus, QrCode, Share2, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Share, Text, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { Button } from "#/components/button";
import { Chip } from "#/components/card";
import { ChoiceChips } from "#/components/choice-chips";
import { refuseFields, SentFields, useAppForm, useSubmitting } from "#/components/form";
import { IconButton } from "#/components/icon-button";
import { useHandleOf } from "#/components/identity";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { FormError } from "#/components/text-field";
import { toast } from "#/components/toast";
import { canCopy, copyText } from "#/lib/clipboard";
import { webLink } from "#/lib/config";
import { sticker, useTheme } from "#/lib/theme";
import { NS, useInvites } from "../data";
import { Notice, useDurationLabel, useWhen } from "../parts";
import { StaffList } from "./list";
import { useStaffWrite } from "./write";

/** The link an invite opens at (the QR code carries the same). */
const linkOf = (invite: community.Invite) => webLink(inviteHref(invite.code));

const share = (invite: community.Invite) =>
  void Share.share({ message: linkOf(invite) }).catch(() => {});

/** Copies an invite's link and says so. */
function useCopyLink() {
  const { t } = useTranslation([NS, "common"]);
  return async (invite: community.Invite) => {
    try {
      await copyText(linkOf(invite));
      toast(t("share.copied"));
    } catch {
      toast.error(t("common:actions.copyFailed"));
    }
  };
}

/** Invites: one token usable as a code, a link and a QR code, with an optional expiry and use limit. */
export function InvitesSection({ community: c }: { community: community.Community }) {
  const handleOf = useHandleOf();
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const when = useWhen();
  const queryClient = useQueryClient();
  const invites = useInvites(c.id);
  const copy = useCopyLink();
  // The sheet: a new invite being made, or one to show.
  const [open, setOpen] = useState<community.Invite | "new">();
  const revoke = useStaffWrite(
    `invites-${c.id}`,
    (account, inviteId: string) =>
      account.api.service(community.CommunityService).revokeInvite({ inviteId }),
    (_, inviteId) => {
      dropFromList<community.Invite>(
        queryClient,
        communityKeys.invites(c.id),
        (invite) => invite.id === inviteId,
      );
      toast(t("invite.revoked"));
    },
    { once: true },
  );
  return (
    <>
      <Notice>{t("invite.hint")}</Notice>
      <View className="self-start">
        <Button
          testID="invite-create"
          icon={<Plus size={18} color={colors["on-brand"]} />}
          onPress={() => setOpen("new")}
        >
          {t("invite.create")}
        </Button>
      </View>
      <StaffList
        testID="invites"
        query={invites}
        empty={{ emoji: "💌", title: t("invite.empty"), body: t("invite.emptyBody") }}
      >
        {(invite) => (
          <View
            key={invite.id}
            testID={`invite-${invite.code}`}
            className="gap-2 rounded-card bg-surface p-4"
          >
            <View className="flex-row items-center gap-1">
              <Text
                selectable
                numberOfLines={1}
                className="min-w-0 flex-1 text-lg font-black tracking-wider text-ink"
              >
                {invite.code}
              </Text>
              {canCopy() && (
                <IconButton
                  testID="invite-copy"
                  label={t("invite.copy", { code: invite.code })}
                  icon={<Copy size={18} color={colors.ink} />}
                  onPress={() => void copy(invite)}
                />
              )}
              <IconButton
                testID="invite-qr"
                label={t("invite.qr", { code: invite.code })}
                icon={<QrCode size={18} color={colors.ink} />}
                onPress={() => setOpen(invite)}
              />
              <IconButton
                testID="invite-revoke"
                label={t("invite.revoke", { code: invite.code })}
                icon={<Trash2 size={18} color={colors.danger} />}
                disabled={revoke.isPending}
                onPress={() =>
                  revoke.ask(
                    {
                      title: t("invite.revokeTitle"),
                      description: t("invite.revokeBody"),
                      confirmLabel: t("invite.revokeAction"),
                      danger: true,
                    },
                    invite.id,
                  )
                }
              />
            </View>
            {invite.note !== "" && <Text className="text-sm text-ink">{invite.note}</Text>}
            <View className="flex-row flex-wrap gap-1.5">
              <Chip>
                {invite.maxUses > 0
                  ? t("invite.usesOf", { count: invite.useCount, max: invite.maxUses })
                  : t("invite.uses", { count: invite.useCount })}
              </Chip>
              <Chip>
                {invite.expiresAt
                  ? t("invite.expires", { time: when(toMillis(invite.expiresAt)) })
                  : t("invite.noExpiry")}
              </Chip>
              {invite.creator && <Chip>{handleOf({ user: invite.creator })}</Chip>}
            </View>
          </View>
        )}
      </StaffList>
      {open && (
        <InviteSheet
          community={c}
          invite={open}
          onMade={setOpen}
          onClose={() => setOpen(undefined)}
        />
      )}
    </>
  );
}

/** Making an invite; once made, or for one that is there, what to show or send. */
function InviteSheet({
  community: c,
  invite,
  onMade,
  onClose,
}: {
  community: community.Community;
  invite: community.Invite | "new";
  onMade(invite: community.Invite): void;
  onClose(): void;
}) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const make = useStaffWrite(
    `invite-new-${c.id}`,
    (account, asked: { expiresInSeconds: number; maxUses: number; note: string }) =>
      account.api.service(community.CommunityService).createInvite({ communityId: c.id, ...asked }),
    ({ invite: made }) => {
      void queryClient.invalidateQueries({ queryKey: communityKeys.invites(c.id) });
      if (made) onMade(made);
      else onClose();
    },
  );
  return (
    <Sheet visible onClose={onClose} dismissible={!make.isPending} testID="invite-sheet">
      <FormScrollView contentContainerClassName="gap-4 px-2 pt-1 pb-2">
        <Text accessibilityRole="header" className="text-center text-base font-black text-ink">
          {invite === "new" ? t("invite.create") : t("invite.qrTitle", { name: c.name })}
        </Text>
        {invite === "new" ? <NewInvite onMake={make.send} /> : <InviteCard invite={invite} />}
      </FormScrollView>
    </Sheet>
  );
}

function NewInvite({
  onMake,
}: {
  /** Rejects when the server refuses it: the form stays and says why. */
  onMake(asked: { expiresInSeconds: number; maxUses: number; note: string }): Promise<unknown>;
}) {
  const { t } = useTranslation(NS);
  const durationLabel = useDurationLabel();
  const [error, setError] = useState<string>();
  const form = useAppForm({
    defaultValues: { expiresInSeconds: INVITE_EXPIRY_DEFAULT as number, maxUses: 0, note: "" },
    onSubmit: async ({ value, formApi }) => {
      setError(undefined);
      try {
        await onMake({ ...value, note: value.note.trim() });
      } catch (e) {
        setError(refuseFields(formApi, e, INVITE_FIELD_OF_REASON, NS));
      }
    },
  });
  const { submitting } = useSubmitting(form);
  return (
    <>
      <SentFields sending={submitting}>
        <form.AppField name="expiresInSeconds">
          {(field) => (
            <field.Field label={t("invite.expiry")}>
              {(value: number, change) => (
                <ChoiceChips
                  testID="invite-expiry"
                  label={t("invite.expiry")}
                  value={value}
                  onChange={change}
                  options={INVITE_EXPIRIES.map((seconds) => ({
                    value: seconds as number,
                    label: seconds === 0 ? t("invite.noExpiry") : durationLabel(seconds),
                  }))}
                />
              )}
            </field.Field>
          )}
        </form.AppField>
        <form.AppField name="maxUses">
          {(field) => (
            <field.Field label={t("invite.maxUses")}>
              {(value: number, change) => (
                <ChoiceChips
                  testID="invite-uses"
                  label={t("invite.maxUses")}
                  value={value}
                  onChange={change}
                  options={INVITE_USES.map((count) => ({
                    value: count as number,
                    label: count === 0 ? t("invite.unlimited") : t("invite.people", { count }),
                  }))}
                />
              )}
            </field.Field>
          )}
        </form.AppField>
        <form.AppField name="note" validators={{ onChange: inviteNoteRule }}>
          {(field) => (
            <field.TextField
              namespace={NS}
              testID="invite-note"
              label={t("invite.note")}
              hint={t("invite.noteHint")}
              maxLength={INVITE_NOTE_LENGTH}
            />
          )}
        </form.AppField>
      </SentFields>
      <FormError testID="invite-error">{error}</FormError>
      <form.AppForm>
        <form.SubmitButton testID="invite-make" block>
          {t("invite.createAction")}
        </form.SubmitButton>
      </form.AppForm>
    </>
  );
}

/** An invite to show or send: the QR code, the code, the link. */
function InviteCard({ invite }: { invite: community.Invite }) {
  const { t } = useTranslation([NS, "common"]);
  const { colors } = useTheme();
  const copy = useCopyLink();
  return (
    <View className="items-center gap-3">
      <Text className="text-center text-sm text-ink-soft">{t("invite.qrBody")}</Text>
      {/* Dark on white whatever the theme: that is what a camera reads. */}
      <View
        testID="invite-qr-code"
        accessible
        accessibilityRole="image"
        accessibilityLabel={t("invite.qrAlt")}
        className="size-56 items-center justify-center rounded-3xl bg-white p-3"
        style={sticker(colors, "sm")}
      >
        <QRCode
          value={linkOf(invite)}
          size={200}
          color="#17122b"
          backgroundColor="#ffffff"
          quietZone={4}
        />
      </View>
      <Text selectable className="text-2xl font-black tracking-widest text-ink">
        {invite.code}
      </Text>
      <Text selectable className="text-center text-sm text-ink-soft">
        {linkOf(invite)}
      </Text>
      <View className="flex-row gap-2">
        {canCopy() && (
          <Button
            testID="invite-card-copy"
            variant="secondary"
            icon={<Copy size={16} color={colors.ink} />}
            onPress={() => void copy(invite)}
          >
            {t("invite.copyLink")}
          </Button>
        )}
        <Button
          testID="invite-card-share"
          variant="lime"
          icon={<Share2 size={16} color="#17122b" />}
          onPress={() => share(invite)}
        >
          {t("common:actions.share")}
        </Button>
      </View>
    </View>
  );
}
