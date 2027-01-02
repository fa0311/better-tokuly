import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { INVITE_FIELD_OF_REASON, inviteNoteRule } from "@tokuly/core/community/rules";
import type { Subject } from "@tokuly/core/engagement";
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
import { Copy, Plus, RefreshCw, Share2, Trash2 } from "lucide-react";
import QRCode from "qrcode";
import { type ReactNode, useEffect, useState } from "react";
import { toast } from "sonner";
import { UserRow, useNameOf } from "#/components/identity";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Dialog } from "#/components/ui/dialog";
import { FitText } from "#/components/ui/fit-text";
import { sentFields, showRefusal, useAppForm } from "#/components/ui/form";
import { LoadMore } from "#/components/ui/load-more";
import { Menu, type MenuAction } from "#/components/ui/menu";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { SelectField } from "#/components/ui/select";
import { useShareEntries, useShareLink } from "#/features/engagement";
import { copyAndSay } from "#/lib/clipboard";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import type { InviteRoom } from "./room";

/** The sheets of an invite are as tall whatever is in them: a list that arrives moves nothing. */
export const TALL = "h-[85dvh] sm:h-[min(44rem,calc(100dvh-4rem))]";

/** Makes, ends and renews the links of a room, and says so. */
export function useLinkChange(links: RoomLinks) {
  const queryClient = useQueryClient();
  const onError = (error: unknown) =>
    toast.error(errorMessage(error, { namespace: links.namespace }));
  return {
    make: useMutation({
      mutationFn: () => links.make(USUAL_TERMS),
      onSuccess: (made) => linksChanged(queryClient, links, { made }),
      onError,
    }),
    end: useMutation({
      mutationFn: (link: InviteLink) => links.end(link),
      onSuccess: (_, ended) => {
        linksChanged(queryClient, links, { ended });
        say(INVITES_ANSWERS, "link.revoked");
      },
      onError,
    }),
    renew: useMutation({
      mutationFn: async (link: InviteLink) => links.renew?.(link),
      onSuccess: (made, ended) => {
        linksChanged(queryClient, links, { made, ended });
        say(INVITES_ANSWERS, "link.resetDone");
      },
      onError,
    }),
  };
}

function LinkQr({ url }: { url: string }) {
  const { t } = useTranslation("invites");
  const [qr, setQr] = useState("");
  useEffect(() => {
    let cancelled = false;
    // Dark on white whatever the theme: that is what a camera reads.
    void QRCode.toDataURL(url, {
      margin: 1,
      width: 480,
      color: { dark: "#17122b", light: "#ffffff" },
    }).then((dataUrl) => {
      if (!cancelled) setQr(dataUrl);
    });
    return () => {
      cancelled = true;
    };
  }, [url]);
  return (
    <div className="sticker mx-auto grid size-48 shrink-0 place-items-center rounded-card bg-white p-3">
      {qr && <img src={qr} alt={t("link.qrAlt")} className="size-full" />}
    </div>
  );
}

/**
 * Where a room's link stands, before there is one: as tall as its `LinkCard` will be, so that a link
 * that is read or made moves nothing below it.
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
    <div className="grid *:col-start-1 *:row-start-1">
      <div aria-hidden className="invisible flex flex-col gap-3">
        <div className="size-48" />
        {codes && <p className="text-2xl">&nbsp;</p>}
        <p className="text-sm">&nbsp;</p>
        {terms && <p className="-mt-2 text-sm">&nbsp;</p>}
        <div className="h-11" />
      </div>
      {children ?? <Skeleton className="h-full" />}
    </div>
  );
}

/** A link to pass on: its QR code, its address, copying and sharing. */
export function LinkCard({
  room,
  url,
  link,
}: {
  room: InviteRoom;
  url: string;
  link?: InviteLink;
}) {
  const { t, i18n } = useTranslation("invites");
  const subject = link && room.subjectOf?.(link);
  return (
    <div className="flex flex-col gap-3" data-testid="invite-link">
      <LinkQr url={url} />
      {room.links?.codes && link && (
        <p className="text-center">
          <span className="sr-only">{t("link.code")}</span>
          <code
            className="font-mono text-2xl font-black tracking-[0.15em]"
            data-testid="invite-code"
          >
            {link.code}
          </code>
        </p>
      )}
      <FitText
        as="p"
        smallest={11}
        className="break-all text-center text-sm font-bold"
        data-testid="invite-url"
      >
        {ownAddress(url)}
      </FitText>
      {link && (
        <p className="-mt-2 text-center text-sm text-ink-soft">{inviteTermsText(i18n, link)}</p>
      )}
      <div className="grid grid-cols-2 gap-2">
        <Button
          icon={<Copy className="size-4 shrink-0" />}
          onClick={() => void copyAndSay(url, "engagement:share.copied")}
        >
          {t("link.copy")}
        </Button>
        {subject ? (
          <ShareSubject subject={subject} title={room.name} />
        ) : (
          <ShareUrl url={url} title={room.name} />
        )}
      </div>
    </div>
  );
}

function ShareSubject({ subject, title }: { subject: Subject; title: string }) {
  return <ShareButton {...useShareEntries(subject, { title })} />;
}

function ShareUrl({ url, title }: { url: string; title: string }) {
  return <ShareButton {...useShareLink(new URL(url).pathname, title)} />;
}

function ShareButton({ actions, sheets }: { actions: MenuAction[]; sheets: ReactNode }) {
  const { t } = useTranslation("common");
  return (
    <>
      <Menu
        title={t("actions.share")}
        actions={actions}
        trigger={
          <Button variant="secondary" icon={<Share2 className="size-4" />}>
            {t("actions.share")}
          </Button>
        }
      />
      {sheets}
    </>
  );
}

const RowsSkeleton = () => (
  <div className="flex flex-col gap-2">
    <Skeleton className="h-14" />
    <Skeleton className="h-14" />
    <Skeleton className="h-14" />
  </div>
);

/**
 * All the links of a room: what decides who comes in by them, a new one with limits of one's own,
 * and each there is. It stands in its dialog, and as the staff's page of a community.
 */
export function LinksPanel({ room, links }: { room: InviteRoom; links: RoomLinks }) {
  const { t, i18n } = useTranslation("invites");
  const nameOf = useNameOf();
  const queryClient = useQueryClient();
  const list = useInfiniteQuery(inviteQueries.links(links));
  const shown = list.data?.pages.flatMap((page) => page.items) ?? [];
  // The one shown stays while its dialog animates out.
  const [opened, setOpened] = useState<InviteLink>();
  const [showing, setShowing] = useState(false);
  const show = (link: InviteLink) => {
    setOpened(link);
    setShowing(true);
  };
  const form = useAppForm({
    defaultValues: {
      expiry: String(USUAL_TERMS.expiresInSeconds),
      uses: String(USUAL_TERMS.maxUses),
      note: "",
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        const made = await links.make({
          expiresInSeconds: Number(value.expiry),
          maxUses: Number(value.uses),
          note: value.note.trim(),
        });
        linksChanged(queryClient, links, { made });
        sentFields(formApi, value, ["note"]);
        if (made) show(made);
      } catch (error) {
        showRefusal(formApi, error, INVITE_FIELD_OF_REASON, links.namespace);
      }
    },
  });
  return (
    <div className="flex flex-col gap-4">
      {room.settings && <div className="-mx-3">{room.settings}</div>}
      <form.AppForm>
        <form.Form className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <form.AppField name="expiry">
              {(field) => (
                <field.Control>
                  {(value: string, change) => (
                    <SelectField
                      label={t("link.expiry")}
                      value={value}
                      onChange={change}
                      options={INVITE_EXPIRIES.map((seconds) => ({
                        value: String(seconds),
                        label: t(inviteExpiryKey(seconds)),
                      }))}
                    />
                  )}
                </field.Control>
              )}
            </form.AppField>
            {links.limitsUses && (
              <form.AppField name="uses">
                {(field) => (
                  <field.Control>
                    {(value: string, change) => (
                      <SelectField
                        label={t("link.maxUses")}
                        value={value}
                        onChange={change}
                        options={INVITE_USES.map((count) => ({
                          value: String(count),
                          label: count === 0 ? t("link.unlimited") : t("link.people", { count }),
                        }))}
                      />
                    )}
                  </field.Control>
                )}
              </form.AppField>
            )}
          </div>
          {links.notes && (
            <form.AppField name="note" validators={{ onChange: inviteNoteRule }}>
              {(field) => (
                <field.TextField
                  namespace={links.namespace}
                  label={t("link.note")}
                  hint={t("link.noteHint")}
                  maxLength={INVITE_NOTE_LENGTH}
                />
              )}
            </form.AppField>
          )}
          <form.SubmitButton block icon={<Plus className="size-4" />}>
            {t("link.create")}
          </form.SubmitButton>
        </form.Form>
      </form.AppForm>
      {notRead(list) ? (
        <NotRead query={list} loading={<RowsSkeleton />} namespace={links.namespace} />
      ) : shown.length === 0 ? (
        <EmptyState emoji="💌" title={t("link.empty")} body={t("link.emptyBody")} />
      ) : (
        <ul className="-mx-3 flex flex-col" data-testid="invite-links">
          {shown.map((link) => (
            <li key={link.id}>
              <Row
                onClick={() => show(link)}
                title={
                  <span className={link.active ? undefined : "text-ink-faint"}>
                    {link.note || link.code}
                  </span>
                }
                note={
                  <>
                    {link.creator && `${nameOf({ user: link.creator })} · `}
                    {inviteTermsText(i18n, link)}
                  </>
                }
                leads
              />
            </li>
          ))}
        </ul>
      )}
      <LoadMore query={list} />
      {opened && (
        <LinkDialog
          room={room}
          links={links}
          // As the list has it now: somebody may have ended it, or used it up.
          link={shown.find(({ id }) => id === opened.id) ?? opened}
          open={showing}
          onOpenChange={setShowing}
          onRenewed={show}
        />
      )}
    </div>
  );
}

/** One link: to pass on, to change or end, and who came by it. */
function LinkDialog({
  room,
  links,
  link,
  open,
  onOpenChange,
  onRenewed,
}: {
  room: InviteRoom;
  links: RoomLinks;
  link: InviteLink;
  open: boolean;
  onOpenChange(open: boolean): void;
  onRenewed(link: InviteLink): void;
}) {
  const { t } = useTranslation("invites");
  const change = useLinkChange(links);
  const [asking, setAsking] = useState<"reset" | "revoke">("revoke");
  const [confirming, setConfirming] = useState(false);
  const ask = (what: "reset" | "revoke") => {
    setAsking(what);
    setConfirming(true);
  };
  const confirmed = async () => {
    if (asking === "reset") {
      const next = await change.renew.mutateAsync(link);
      if (next) onRenewed(next);
      return;
    }
    await change.end.mutateAsync(link);
    onOpenChange(false);
  };
  return (
    <>
      <Dialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("title", { name: room.name })}
        description={link.active ? t("link.lead") : t("link.ended")}
        className={TALL}
      >
        <div className="flex flex-col gap-4" data-testid="invite-link-detail">
          {link.active && <LinkCard room={room} url={link.url} link={link} />}
          {link.note && <p className="break-words text-center text-sm">{link.note}</p>}
          {link.active && (
            <div className="flex flex-col">
              {links.renew && (
                <Button
                  variant="ghost"
                  className="justify-start"
                  icon={<RefreshCw className="size-4" />}
                  onClick={() => ask("reset")}
                >
                  {t("link.reset")}
                </Button>
              )}
              <Button
                variant="ghost"
                className="justify-start text-danger"
                icon={<Trash2 className="size-4" />}
                onClick={() => ask("revoke")}
              >
                {t("link.revoke")}
              </Button>
            </div>
          )}
          {links.uses && open && (
            <LinkUses namespace={links.namespace} uses={links.uses} link={link} />
          )}
        </div>
      </Dialog>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={asking === "reset" ? t("link.resetTitle") : t("link.revokeTitle")}
        description={asking === "reset" ? t("link.resetBody") : t("link.revokeBody")}
        confirmLabel={asking === "reset" ? t("link.reset") : t("link.revokeAction")}
        danger
        send={confirmed}
      />
    </>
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
    <section data-testid="invite-joined">
      <Heading level={4}>{t("link.joined")}</Heading>
      {notRead(query) ? (
        <NotRead query={query} loading={<RowsSkeleton />} namespace={namespace} />
      ) : rows.length === 0 ? (
        <p className="py-3 text-sm text-ink-soft">{t("link.joinedNone")}</p>
      ) : (
        <ul className="flex flex-col gap-3 py-2">
          {rows.map((use) => (
            <li key={use.user?.id}>
              <UserRow user={use.user} size="sm" detail={inviteTime(i18n, use.joinedAt)} />
            </li>
          ))}
        </ul>
      )}
      <LoadMore query={query} />
    </section>
  );
}
