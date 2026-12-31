import type { common } from "@tokuly/api";
import { shownAddress } from "@tokuly/core/hosts";
import { postedCard, reachesApi } from "@tokuly/core/miniapps";
import type { Card } from "@tokuly/miniapp/protocol";
import { Check, MapPin, Send, VenetianMask } from "lucide-react";
import { useEffect, useState } from "react";
import { useNewest } from "#/components/identity";
import { PeoplePicker } from "#/components/people-picker";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Notice } from "#/components/ui/notice";
import { EmojiText } from "#/features/emoji";
import { useArmed } from "#/lib/armed";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { type dev, localized, NS } from "./api";
import { AppIcon } from "./app-icon";
import { CardFace } from "./card-face";
import { Sensitive } from "./parts";
import type { Target } from "./target";

/** An application that asks for something: a mini app, or one that sent the person to a page of Tokuly's. */
export interface Asking {
  icon?: common.Image;
  name: string;
  developer?: common.UserSummary;
  /** A mini app's origin. */
  origin?: string;
}

/** Who is asking: the application's icon and name, its developer and, of a mini app, its origin. */
export function Asker({ app }: { app: Asking }) {
  const newest = useNewest();
  const { t } = useTranslation(NS);
  const handle = newest({ user: app.developer }).user?.handle ?? "";
  return (
    <div className="flex items-center gap-3">
      <AppIcon icon={app.icon} name={app.name} className="size-12" />
      <div className="min-w-0">
        <p className="truncate font-black">
          <EmojiText text={app.name} />
        </p>
        <p className="truncate text-sm text-ink-soft">
          {app.origin
            ? `${t("byline", { handle })} · ${shownAddress(app.origin)}`
            : t("appPayment.page.maker", { ns: "wallet", handle })}
        </p>
      </div>
    </div>
  );
}

/**
 * Who is asking (name, icon, developer) and what for: the scopes this call
 * needs and the person has not allowed yet, in the catalogue's words, those
 * over location, private messages, money and the account itself set apart.
 * "Allow" works only once the sheet has been in front for a moment
 * (`useArmed`): the mini app chooses when the sheet appears, and must not be
 * able to time it under a tap meant for itself. Closing it is "not now",
 * until "Allow" was pressed (`busy`).
 */
export function ConsentSheet({
  open,
  miniApp,
  scopes,
  busy,
  onAllow,
  onDeny,
}: {
  open: boolean;
  miniApp: dev.MiniApp;
  scopes: dev.ScopeInfo[];
  /** The grant is on its way. */
  busy: boolean;
  onAllow(): void;
  onDeny(): void;
}) {
  const { t, i18n } = useTranslation(NS);
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => !next && !busy && onDeny()}
      title={t("consent.title", { name: miniApp.name })}
      description={t("consent.lead")}
      footer={
        open && (
          <ConsentButtons yes={t("consent.allow")} busy={busy} onAllow={onAllow} onDeny={onDeny} />
        )
      }
    >
      <div className="flex flex-col gap-4">
        <Asker app={miniApp} />
        <ul className="flex flex-col gap-2" data-testid="mini-app-scopes">
          {scopes.map((scope) => (
            // Drawn by hand: a permission in the list of what is asked for.
            <li
              key={scope.scope}
              className={cn(
                "flex gap-2.5 rounded-2xl px-3.5 py-3",
                scope.sensitive ? "border-2 border-ink bg-sun/25" : "bg-surface-2",
              )}
            >
              <Check className="mt-0.5 size-4 shrink-0 text-brand" strokeWidth={3} />
              <span className="min-w-0 flex-1 text-sm font-bold leading-relaxed">
                {localized(scope.description, i18n.language)}
              </span>
              {scope.sensitive && <Sensitive />}
            </li>
          ))}
        </ul>
        {scopes.some(reachesApi) && (
          <p className="text-sm leading-relaxed text-ink-soft">
            {t("appKnowsIds", { ns: "common" })}
          </p>
        )}
        <p className="text-xs leading-relaxed text-ink-faint">{t("consent.revokeHint")}</p>
      </div>
    </Dialog>
  );
}

function ConsentButtons({
  yes,
  busy,
  onAllow,
  onDeny,
}: {
  yes: string;
  busy: boolean;
  onAllow(): void;
  onDeny(): void;
}) {
  const { t } = useTranslation(NS);
  const armed = useArmed();
  return (
    <div className="flex w-full flex-col gap-2">
      <Button block disabled={!armed} loading={busy} onClick={() => armed && !busy && onAllow()}>
        {yes}
      </Button>
      <Button block variant="secondary" disabled={busy} onClick={onDeny}>
        {t("consent.deny")}
      </Button>
    </div>
  );
}

/**
 * Where the person is, for the mini app that asks, this once. "Give it" is armed like "Allow", and the
 * sheet stays until the device has answered (`busy`).
 */
export function PositionSheet({
  open,
  miniApp,
  busy,
  onGive,
  onDeny,
}: {
  open: boolean;
  miniApp: dev.MiniApp;
  /** The device is looking for where it is. */
  busy: boolean;
  onGive(): void;
  onDeny(): void;
}) {
  const { t } = useTranslation(NS);
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => !next && !busy && onDeny()}
      title={t("position.title", { name: miniApp.name })}
      description={t("position.lead")}
      footer={
        open && (
          <ConsentButtons yes={t("position.give")} busy={busy} onAllow={onGive} onDeny={onDeny} />
        )
      }
    >
      <div className="flex flex-col gap-4">
        <Asker app={miniApp} />
        <Notice tone="warn" icon={<MapPin />}>
          {t("position.what")}
        </Notice>
        <p className="text-xs leading-relaxed text-ink-faint">{t("position.again")}</p>
      </div>
    </Dialog>
  );
}

function SendButton({ ready, busy, onShare }: { ready: boolean; busy: boolean; onShare(): void }) {
  const { t } = useTranslation(NS);
  const armed = useArmed() && ready;
  return (
    <Button
      disabled={!armed}
      loading={busy}
      icon={<Send className="size-4" />}
      onClick={() => armed && !busy && onShare()}
    >
      {t("share.send")}
    </Button>
  );
}

/** The person picks up to `max` friends; only those are handed to the mini app. */
export function FriendsSheet({
  open,
  miniAppName,
  max,
  onPick,
  onCancel,
}: {
  open: boolean;
  miniAppName: string;
  max: number;
  onPick(friends: common.UserSummary[]): void;
  onCancel(): void;
}) {
  const { t } = useTranslation(NS);
  const [selected, setSelected] = useState<common.UserSummary[]>([]);
  useEffect(() => {
    if (open) setSelected([]);
  }, [open]);
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => !next && onCancel()}
      title={t("friends.title")}
      description={t("friends.lead", { name: miniAppName, max })}
      className="h-[85dvh] sm:h-[min(40rem,calc(100dvh-4rem))]"
      footer={open && <GiveButton count={selected.length} onGive={() => onPick(selected)} />}
    >
      <PeoplePicker picked={selected} onChange={setSelected} limit={max} empty="groupPeople" />
    </Dialog>
  );
}

/** Armed like "Allow": the mini app chooses when its sheets appear. */
function GiveButton({ count, onGive }: { count: number; onGive(): void }) {
  const { t } = useTranslation(NS);
  const armed = useArmed();
  return (
    <Button disabled={!armed || count === 0} onClick={() => armed && onGive()}>
      {t("friends.give", { count })}
    </Button>
  );
}

/**
 * What the mini app wants to post, as it will look. "Send" is armed like
 * "Allow": a tap meant for the mini app must not post as the person. Once
 * pressed, the sheet stays until the card is sent or failed.
 */
export function ShareSheet({
  open,
  miniApp,
  card,
  to,
  busy,
  onShare,
  onCancel,
}: {
  open: boolean;
  miniApp: dev.MiniApp;
  card: Card | undefined;
  /** Where the card goes. */
  to: Target | undefined;
  /** The card is on its way. */
  busy: boolean;
  onShare(): void;
  onCancel(): void;
}) {
  const { t } = useTranslation(NS);
  // In a chat a card stands in the person's own bubble, in a thread by itself.
  const inChat = to?.kind !== "thread";
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => !next && !busy && onCancel()}
      title={t(inChat ? "share.title" : "share.replyTitle")}
      description={t("share.lead", { name: miniApp.name, to: to?.name || "…" })}
      // Not before the person can read where it goes; armed from when they can.
      footer={
        open && (
          <SendButton
            key={to?.name ? "named" : "unnamed"}
            ready={Boolean(to?.name)}
            busy={busy}
            onShare={onShare}
          />
        )
      }
    >
      {card && (
        <div
          className={cn(
            "w-fit max-w-full",
            inChat && "rounded-[1.25rem] bg-brand px-3.5 py-2.5 text-on-brand",
          )}
          data-testid="mini-app-share-preview"
        >
          <CardFace
            card={postedCard(card, miniApp.appId)}
            state="open"
            miniApp={miniApp}
            tone={inChat ? "own" : "other"}
          />
        </div>
      )}
      {to?.anonymous && (
        <p className="mt-3 flex items-center gap-1.5 text-xs font-bold text-ink-soft">
          <VenetianMask className="size-4 shrink-0" />
          {t("share.anonymous")}
        </p>
      )}
      {to && notRead(to.query) && (
        <div className="mt-3">
          <NotRead query={to.query} loading={null} compact />
        </div>
      )}
    </Dialog>
  );
}
