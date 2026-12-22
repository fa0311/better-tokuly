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
import { Copy, Plus, QrCode, Share2, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Share, Text, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { Button } from "#/components/button";
import { Chip } from "#/components/card";
import { ChoiceChips } from "#/components/choice-chips";
import { IconButton } from "#/components/icon-button";
import { Sheet } from "#/components/sheet";
import { Field, TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { canCopy, copyText } from "#/lib/clipboard";
import { webLink } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { sticker, useTheme } from "#/lib/theme";
import { NS, useInvites } from "../data";
import { atHandle, Notice, useDurationLabel, useWhen } from "../parts";
import { StaffList } from "./list";
import { SheetError } from "./sheets";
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
              {invite.creator && <Chip>{atHandle(invite.creator)}</Chip>}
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
    { once: true, failed: () => {} },
  );
  return (
    <Sheet visible onClose={onClose} dismissible={!make.isPending} testID="invite-sheet">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-4 px-2 pt-1 pb-2"
      >
        <Text accessibilityRole="header" className="text-center text-base font-black text-ink">
          {invite === "new" ? t("invite.create") : t("invite.qrTitle", { name: c.name })}
        </Text>
        {invite === "new" ? (
          <NewInvite
            busy={make.isPending}
            error={make.error ? errorMessage(make.error, { namespace: NS }) : undefined}
            onMake={make.write}
          />
        ) : (
          <InviteCard invite={invite} />
        )}
      </ScrollView>
    </Sheet>
  );
}

function NewInvite({
  busy,
  error,
  onMake,
}: {
  busy: boolean;
  error?: string;
  onMake(asked: { expiresInSeconds: number; maxUses: number; note: string }): void;
}) {
  const { t } = useTranslation(NS);
  const durationLabel = useDurationLabel();
  const [expiresInSeconds, setExpiry] = useState<number>(INVITE_EXPIRY_DEFAULT);
  const [maxUses, setUses] = useState<number>(0);
  const [note, setNote] = useState("");
  return (
    <>
      <View pointerEvents={busy ? "none" : "auto"} className="gap-4">
        <Field label={t("invite.expiry")}>
          <ChoiceChips
            testID="invite-expiry"
            label={t("invite.expiry")}
            value={expiresInSeconds}
            onChange={setExpiry}
            options={INVITE_EXPIRIES.map((value) => ({
              value,
              label: value === 0 ? t("invite.noExpiry") : durationLabel(value),
            }))}
          />
        </Field>
        <Field label={t("invite.maxUses")}>
          <ChoiceChips
            testID="invite-uses"
            label={t("invite.maxUses")}
            value={maxUses}
            onChange={setUses}
            options={INVITE_USES.map((value) => ({
              value,
              label: value === 0 ? t("invite.unlimited") : t("invite.people", { count: value }),
            }))}
          />
        </Field>
        <TextField
          testID="invite-note"
          label={t("invite.note")}
          hint={t("invite.noteHint")}
          value={note}
          maxLength={INVITE_NOTE_LENGTH}
          editable={!busy}
          onChangeText={setNote}
        />
      </View>
      <SheetError testID="invite-error">{error}</SheetError>
      <Button
        testID="invite-make"
        block
        loading={busy}
        onPress={() => onMake({ expiresInSeconds, maxUses, note: note.trim() })}
      >
        {t("invite.createAction")}
      </Button>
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
