import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { INVITE_FIELD_OF_REASON, inviteNoteRule } from "@tokuly/core/community/rules";
import { ownAddress } from "@tokuly/core/hosts";
import {
  INVITE_EXPIRIES,
  INVITE_NOTE_LENGTH,
  INVITE_USES,
  INVITES_ANSWERS,
  type InviteLink,
  inviteExpiryKey,
  inviteQueries,
  inviteTermsText,
  inviteTime,
  linksChanged,
  type RoomLinks,
  USUAL_TERMS,
} from "@tokuly/core/invites";
import { Copy, RefreshCw, Share2, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { confirm } from "#/components/confirm";
import { refuseFields, SentFields, useAppForm, useSubmitting } from "#/components/form";
import { UserRow, useNameOf } from "#/components/identity";
import { LoadMore } from "#/components/load-more";
import { EmptyState, NotRead, notRead, Row, Section } from "#/components/page";
import { FormError } from "#/components/text-field";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { canCopy, copyAndSay } from "#/lib/clipboard";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { sticker, useTheme } from "#/lib/theme";
import type { InviteRoom } from "./room";

/** Makes, ends and renews the links of a room, for the account that asked, and says so. */
export function useLinkChange(room: InviteRoom, links: RoomLinks) {
  const queryClient = useQueryClient();
  const onError = (error: unknown) =>
    toast.error(errorMessage(error, { namespace: room.namespace }));
  return {
    make: useMutation({
      mutationFn: () => asAccount(() => links.make(USUAL_TERMS)),
      onSuccess: (made) => {
        if (made) linksChanged(queryClient, links, { made });
      },
      onError,
    }),
    end: useMutation({
      mutationFn: (link: InviteLink) => asAccount(async () => ({ ended: await links.end(link) })),
      onSuccess: (answer, ended) => {
        if (!answer) return;
        linksChanged(queryClient, links, { ended });
        say(INVITES_ANSWERS, "link.revoked");
      },
      onError,
    }),
    renew: useMutation({
      mutationFn: (link: InviteLink) => asAccount(async () => links.renew?.(link)),
      onSuccess: (made, ended) => {
        if (!made) return;
        linksChanged(queryClient, links, { made, ended });
        say(INVITES_ANSWERS, "link.resetDone");
      },
      onError,
    }),
  };
}

/** A link to pass on, as on the web: its QR code, its address, copying and sharing. */
export function LinkCard({
  room,
  url,
  link,
  onShare,
}: {
  room: InviteRoom;
  url: string;
  link?: InviteLink;
  onShare(): void;
}) {
  const { t, i18n } = useTranslation(["invites", "common"]);
  const { colors } = useTheme();
  return (
    <View className="items-center gap-3" testID="invite-link">
      {/* Dark on white whatever the theme: that is what a camera reads. */}
      <View
        testID="invite-qr"
        accessible
        accessibilityRole="image"
        accessibilityLabel={t("link.qrAlt")}
        className="size-48 items-center justify-center rounded-3xl bg-white p-3"
        style={sticker(colors, "sm")}
      >
        <QRCode value={url} size={168} color="#17122b" backgroundColor="#ffffff" quietZone={4} />
      </View>
      {room.links?.codes && link && (
        <Text
          selectable
          testID="invite-code"
          accessibilityLabel={`${t("link.code")} ${link.code}`}
          className="text-2xl font-black tracking-widest text-ink"
        >
          {link.code}
        </Text>
      )}
      <Text selectable testID="invite-url" className="text-center text-sm font-bold text-ink">
        {ownAddress(url)}
      </Text>
      {link && (
        <Text testID="invite-terms" className="text-center text-sm text-ink-soft">
          {inviteTermsText(i18n, link)}
        </Text>
      )}
      <View className="flex-row flex-wrap justify-center gap-2">
        {canCopy() && (
          <Button
            testID="invite-copy"
            icon={<Copy size={16} color={colors["on-brand"]} />}
            onPress={() => void copyAndSay(url, "engagement:share.copied")}
          >
            {t("link.copy")}
          </Button>
        )}
        <Button
          testID="invite-share"
          variant="secondary"
          icon={<Share2 size={16} color={colors.ink} />}
          onPress={onShare}
        >
          {t("common:actions.share")}
        </Button>
      </View>
    </View>
  );
}

/**
 * All the links of a room, as on the web: what decides who comes in by them, a new one with limits of
 * one's own, and each there is. It stands in the invite sheet, and as the staff's page of a community.
 */
export function LinksPanel({
  room,
  links,
  onOpen,
}: {
  room: InviteRoom;
  links: RoomLinks;
  onOpen(link: InviteLink): void;
}) {
  const { t, i18n } = useTranslation("invites");
  const nameOf = useNameOf();
  const list = useInfiniteQuery(inviteQueries.links(links));
  const shown = list.data?.pages.flatMap((page) => page.items) ?? [];
  return (
    <View className="gap-4" testID="invite-links">
      {room.settings && <Section>{room.settings}</Section>}
      <NewLink room={room} links={links} onMade={onOpen} />
      {notRead(list) ? (
        <NotRead query={list} namespace={room.namespace} compact />
      ) : shown.length === 0 ? (
        <EmptyState emoji="💌" title={t("link.empty")} body={t("link.emptyBody")} />
      ) : (
        <Section>
          {shown.map((link) => (
            <Row
              key={link.id}
              testID={`invite-${link.code}`}
              label={link.note || link.code}
              hint={
                link.creator
                  ? `${nameOf({ user: link.creator })} · ${inviteTermsText(i18n, link)}`
                  : inviteTermsText(i18n, link)
              }
              onPress={() => onOpen(link)}
            />
          ))}
        </Section>
      )}
      <LoadMore query={list} button />
    </View>
  );
}

function NewLink({
  room,
  links,
  onMade,
}: {
  room: InviteRoom;
  links: RoomLinks;
  onMade(link: InviteLink): void;
}) {
  const { t } = useTranslation("invites");
  const queryClient = useQueryClient();
  const [error, setError] = useState<string>();
  const form = useAppForm({
    defaultValues: { ...USUAL_TERMS },
    onSubmit: async ({ value, formApi }) => {
      setError(undefined);
      try {
        const made = await asAccount(() => links.make({ ...value, note: value.note.trim() }));
        if (!made) return;
        linksChanged(queryClient, links, { made });
        formApi.setFieldValue("note", "");
        onMade(made);
      } catch (e) {
        setError(refuseFields(formApi, e, INVITE_FIELD_OF_REASON, room.namespace));
      }
    },
  });
  const { submitting } = useSubmitting(form);
  return (
    <View className="gap-3">
      <SentFields sending={submitting}>
        <form.AppField name="expiresInSeconds">
          {(field) => (
            <field.Field label={t("link.expiry")}>
              {(value: number, change) => (
                <ChoiceChips
                  testID="invite-expiry"
                  label={t("link.expiry")}
                  value={value}
                  onChange={change}
                  options={INVITE_EXPIRIES.map((seconds) => ({
                    value: seconds as number,
                    label: t(inviteExpiryKey(seconds)),
                  }))}
                />
              )}
            </field.Field>
          )}
        </form.AppField>
        {links.limitsUses && (
          <form.AppField name="maxUses">
            {(field) => (
              <field.Field label={t("link.maxUses")}>
                {(value: number, change) => (
                  <ChoiceChips
                    testID="invite-uses"
                    label={t("link.maxUses")}
                    value={value}
                    onChange={change}
                    options={INVITE_USES.map((count) => ({
                      value: count as number,
                      label: count === 0 ? t("link.unlimited") : t("link.people", { count }),
                    }))}
                  />
                )}
              </field.Field>
            )}
          </form.AppField>
        )}
        {links.notes && (
          <form.AppField name="note" validators={{ onChange: inviteNoteRule }}>
            {(field) => (
              <field.TextField
                namespace={room.namespace}
                testID="invite-note"
                label={t("link.note")}
                hint={t("link.noteHint")}
                maxLength={INVITE_NOTE_LENGTH}
              />
            )}
          </form.AppField>
        )}
      </SentFields>
      <FormError testID="invite-error">{error}</FormError>
      <form.AppForm>
        <form.SubmitButton testID="invite-create" block>
          {t("link.create")}
        </form.SubmitButton>
      </form.AppForm>
    </View>
  );
}

/** One link: to pass on, to change or end, and who came by it. */
export function LinkDetail({
  room,
  links,
  link: opened,
  onShare,
  onRenewed,
  onEnded,
}: {
  room: InviteRoom;
  links: RoomLinks;
  link: InviteLink;
  onShare(link: InviteLink): void;
  onRenewed(link: InviteLink): void;
  onEnded(): void;
}) {
  const { t } = useTranslation("invites");
  const { colors } = useTheme();
  const change = useLinkChange(room, links);
  const list = useInfiniteQuery(inviteQueries.links(links));
  // As the list has it now: somebody may have ended it, or used it up.
  const link =
    list.data?.pages.flatMap((page) => page.items).find(({ id }) => id === opened.id) ?? opened;
  return (
    <View className="gap-4" testID="invite-link-detail">
      {link.active ? (
        <LinkCard room={room} url={link.url} link={link} onShare={() => onShare(link)} />
      ) : (
        <Text testID="invite-ended" className="text-center text-sm font-bold text-ink-soft">
          {t("link.ended")}
        </Text>
      )}
      {link.note !== "" && <Text className="text-center text-sm text-ink">{link.note}</Text>}
      {link.active && (
        <Section>
          {links.renew && (
            <Row
              testID="invite-reset"
              icon={<RefreshCw size={20} color={colors.ink} />}
              label={t("link.reset")}
              onPress={() =>
                void confirm({
                  title: t("link.resetTitle"),
                  description: t("link.resetBody"),
                  confirmLabel: t("link.reset"),
                  danger: true,
                  onConfirm: () =>
                    change.renew.mutate(link, { onSuccess: (next) => next && onRenewed(next) }),
                })
              }
            />
          )}
          <Row
            testID="invite-revoke"
            icon={<Trash2 size={20} color={colors.danger} />}
            label={t("link.revoke")}
            danger
            onPress={() =>
              void confirm({
                title: t("link.revokeTitle"),
                description: t("link.revokeBody"),
                confirmLabel: t("link.revokeAction"),
                danger: true,
                onConfirm: () => change.end.mutate(link, { onSuccess: onEnded }),
              })
            }
          />
        </Section>
      )}
      {links.uses && <LinkUses key={link.id} room={room} uses={links.uses} link={link} />}
    </View>
  );
}

/** Who joined by a link, latest first. */
function LinkUses({
  room,
  uses,
  link,
}: {
  room: InviteRoom;
  uses: NonNullable<RoomLinks["uses"]>;
  link: InviteLink;
}) {
  const { t, i18n } = useTranslation("invites");
  const query = useInfiniteQuery(inviteQueries.uses(uses, link));
  const rows = query.data?.pages.flatMap((page) => page.items) ?? [];
  return (
    <View testID="invite-joined">
      <Section title={t("link.joined")}>
        {notRead(query) ? (
          <NotRead query={query} namespace={room.namespace} compact />
        ) : rows.length === 0 ? (
          <Text className="px-4 py-4 text-sm text-ink-soft">{t("link.joinedNone")}</Text>
        ) : (
          rows.map((use) => (
            <UserRow key={use.user?.id} user={use.user} detail={inviteTime(i18n, use.joinedAt)} />
          ))
        )}
      </Section>
      <LoadMore query={query} button />
    </View>
  );
}
