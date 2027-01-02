import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { INVITE_FIELD_OF_REASON, inviteNoteRule } from "@tokuly/core/community/rules";
import { ownAddress } from "@tokuly/core/hosts";
import {
  INVITE_EXPIRIES,
  INVITE_NOTE_LENGTH,
  INVITE_USES,
  INVITES_ANSWERS,
  type InviteLink,
  type InviteTerms,
  inviteExpiryKey,
  inviteQueries,
  inviteTermsText,
  inviteTime,
  linksChanged,
  type RoomLinks,
  USUAL_TERMS,
} from "@tokuly/core/invites";
import { Copy, RefreshCw, Share2, Trash2 } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { FitText } from "#/components/fit-text";
import { refuseFields, SentFields, sentFields, useAppForm, useSubmitting } from "#/components/form";
import { UserRow, useNameOf } from "#/components/identity";
import { LoadMore } from "#/components/load-more";
import { EmptyState, NotRead, notRead, Row, Section, Skeleton } from "#/components/page";
import { QrCode } from "#/components/qr-code";
import { FormError } from "#/components/text-field";
import { asAccount } from "#/features/session/as-account";
import { useWrite } from "#/features/session/use-write";
import { canCopy, copyAndSay } from "#/lib/clipboard";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import type { InviteRoom } from "./room";

/** Makes a link of a room with what most people want of one. */
export function useNewLink(links: RoomLinks) {
  const queryClient = useQueryClient();
  return useWrite({
    scope: links.key.join(),
    namespace: links.namespace,
    once: true,
    send: (_account, terms: InviteTerms) => links.make(terms),
    done: (made) => linksChanged(queryClient, links, { made }),
  });
}

/** Of the code itself; around it is its frame. */
const QR_SIZE = 168;

/**
 * Where a room's link stands, before there is one: as tall as its `LinkCard` will be, so that a link
 * that is read or made moves nothing below it, as on the web.
 */
export function LinkPlace({
  codes = false,
  terms = true,
  children,
}: {
  /** The link has a code to say aloud. */
  codes?: boolean;
  /** The link says until when and for how many it works. */
  terms?: boolean;
  children?: ReactNode;
}) {
  return (
    // Side by side, the second over the first: the row is as high as the higher one.
    <View className="flex-row">
      <View
        className="w-full shrink-0 items-center gap-3 opacity-0"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
      >
        <QrCode testID="invite-qr-place" value={undefined} size={QR_SIZE} label="" />
        {codes && <Text className="text-2xl"> </Text>}
        <Text className="text-sm"> </Text>
        {terms && <Text className="text-sm"> </Text>}
        <View className="h-[44px]" />
      </View>
      <View className="-ml-[100%] w-full shrink-0">
        {children ?? <Skeleton className="size-full rounded-card" />}
      </View>
    </View>
  );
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
      <QrCode testID="invite-qr" value={url} size={QR_SIZE} label={t("link.qrAlt")} />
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
      <FitText
        selectable
        testID="invite-url"
        size={14}
        smallest={11}
        lines={2}
        className="text-center text-sm font-bold text-ink"
      >
        {ownAddress(url)}
      </FitText>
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
      <NewLink links={links} onMade={onOpen} />
      {notRead(list) ? (
        <NotRead query={list} namespace={links.namespace} compact />
      ) : shown.length === 0 ? (
        <EmptyState emoji="💌" title={t("link.empty")} body={t("link.emptyBody")} />
      ) : (
        <Section>
          {shown.map((link) => (
            <Row
              key={link.id}
              testID={`invite-${link.code}`}
              title={link.note || link.code}
              note={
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

function NewLink({ links, onMade }: { links: RoomLinks; onMade(link: InviteLink): void }) {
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
        sentFields(formApi, value, ["note"]);
        onMade(made);
      } catch (e) {
        setError(refuseFields(formApi, e, INVITE_FIELD_OF_REASON, links.namespace));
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
                  wrap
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
                    wrap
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
                namespace={links.namespace}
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
  const queryClient = useQueryClient();
  const change = { scope: links.key.join(), namespace: links.namespace, once: true };
  const renew = useWrite({
    ...change,
    send: async (_account, ended: InviteLink) => links.renew?.(ended),
    done: (made, ended) => {
      linksChanged(queryClient, links, { made, ended });
      say(INVITES_ANSWERS, "link.resetDone");
      onRenewed(made);
    },
  });
  const end = useWrite({
    ...change,
    send: async (_account, ended: InviteLink) => ({ done: await links.end(ended) }),
    done: (_, ended) => {
      linksChanged(queryClient, links, { ended });
      say(INVITES_ANSWERS, "link.revoked");
      onEnded();
    },
  });
  // As the list has it now: somebody may have ended it, or used it up. Unread is quiet: it is shown
  // as it was opened.
  const list = useInfiniteQuery(inviteQueries.links(links));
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
              leading={<RefreshCw size={20} color={colors.ink} />}
              title={t("link.reset")}
              onPress={() =>
                renew.ask(
                  {
                    title: t("link.resetTitle"),
                    description: t("link.resetBody"),
                    confirmLabel: t("link.reset"),
                    danger: true,
                  },
                  link,
                )
              }
            />
          )}
          <Row
            testID="invite-revoke"
            leading={<Trash2 size={20} color={colors["word-danger"]} />}
            title={t("link.revoke")}
            danger
            onPress={() =>
              end.ask(
                {
                  title: t("link.revokeTitle"),
                  description: t("link.revokeBody"),
                  confirmLabel: t("link.revokeAction"),
                  danger: true,
                },
                link,
              )
            }
          />
        </Section>
      )}
      {links.uses && (
        <LinkUses key={link.id} namespace={links.namespace} uses={links.uses} link={link} />
      )}
    </View>
  );
}

/** Who joined by a link, latest first. */
function LinkUses({
  namespace,
  uses,
  link,
}: {
  namespace: string;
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
          <NotRead query={query} namespace={namespace} compact />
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
