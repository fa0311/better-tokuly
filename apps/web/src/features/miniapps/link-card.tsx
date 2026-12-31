import { useLocation } from "@tanstack/react-router";
import type { common } from "@tokuly/api";
import { cardOffer, type MiniAppLink, miniAppHref } from "@tokuly/core/miniapps";
import { firstMiniAppLink } from "@tokuly/core/miniapps/first-link";
import { Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { EmojiText } from "#/features/emoji";
import { LinkCardPending } from "#/features/engagement";
import { OwnPageCard } from "#/features/engagement/site-card";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { NS, useMiniApp } from "./api";
import { AppIcon } from "./app-icon";
import { CardFace } from "./card-face";

export interface MiniAppCardProps {
  /** The conversation it stands in: opened with it, the mini app can share a card back. */
  conversationId?: string;
  /** `own`: on the colour of the person's own message. */
  tone?: "own" | "other";
  className?: string;
}

/**
 * A mini app a text links to: its icon and name and a button that opens it,
 * with the conversation it stands in, or the page to come back to. One that
 * cannot be opened (not approved, taken down, for adults only) is an address
 * like any other. All of it, and the wait for it, takes the room every card
 * of a link has.
 *
 * Opening is a full page load: the mini-app page's Content-Security-Policy
 * names the approved origin as the one frame it may show, and a policy comes
 * with a page, not with a route change.
 */
export function MiniAppLinkCard({
  link,
  conversationId,
  tone = "other",
  className,
}: { link: MiniAppLink } & MiniAppCardProps) {
  const { t } = useTranslation(NS);
  const here = useLocation({ select: (location) => location.pathname });
  // Unread is quiet: the link is an address like any other then, and the page it opens says what went wrong.
  const query = useMiniApp(link.appId);
  const miniApp = query.data?.miniApp;
  if (!miniApp && query.isPending) return <LinkCardPending className={className} />;
  const href = miniAppHref(link.appId, {
    path: link.path,
    conversationId,
    from: conversationId ? undefined : here,
    origin: miniApp?.origin,
  });
  if (!miniApp)
    return (
      <OwnPageCard
        url={window.location.origin + miniAppHref(link.appId, { path: link.path })}
        onOpen={() => window.location.assign(href)}
        className={className}
      />
    );
  return (
    <a
      href={href}
      className={cn(
        "flex h-28 w-80 max-w-full flex-col justify-between rounded-2xl border-2 p-2.5 text-left",
        tone === "own" ? "border-on-brand/30 bg-on-brand/10" : "border-line bg-surface text-ink",
        className,
      )}
      data-testid="mini-app-card"
    >
      {/* The name has the card's width (two lines at most); the button goes under it. */}
      <span className="flex items-center gap-3">
        <AppIcon icon={miniApp.icon} name={miniApp.name} />
        <span className="min-w-0 flex-1">
          <span
            className={cn(
              "flex items-center gap-1 text-[11px] leading-4 font-bold",
              tone === "own" ? "text-on-brand/70" : "text-ink-faint",
            )}
          >
            <Sparkles className="size-3" />
            {t("card.label")}
          </span>
          <span className="line-clamp-2 text-sm leading-[18px] font-black break-words">
            <EmojiText text={miniApp.name} />
          </span>
        </span>
      </span>
      <span
        className={cn(
          "rounded-full py-1 text-center text-sm leading-5 font-black",
          tone === "own" ? "bg-on-brand text-brand-strong" : "bg-brand text-on-brand",
        )}
      >
        {t("card.open")}
      </span>
    </a>
  );
}

/** A posted card (`PostedMiniAppCard` loads it) with its links, once it is known whether the viewer may open them. */
export function OpenableCard({
  card,
  conversationId,
  tone,
  className,
}: { card: common.MiniAppCard } & MiniAppCardProps) {
  const here = useLocation({ select: (location) => location.pathname });
  const query = useMiniApp(card.appId);
  const miniApp = query.data?.miniApp;
  const offer = cardOffer(card, query);
  const hrefTo = (path: string) =>
    miniAppHref(card.appId, {
      path,
      conversationId,
      from: conversationId ? undefined : here,
      origin: miniApp?.origin,
    });
  return (
    <CardFace
      card={card}
      state={offer.state}
      miniApp={miniApp}
      hrefOf={{
        card: hrefTo(offer.path),
        buttons: offer.buttons.map(({ path }) => hrefTo(path)),
      }}
      tone={tone}
      className={className}
    />
  );
}

/** `MiniAppLinkCard` of the first mini app `text` links to (`TextMiniAppCard` loads it). */
export function FirstMiniAppCard({
  text,
  otherwise,
  ...card
}: { text: string; otherwise: ReactNode } & MiniAppCardProps): ReactNode {
  const link = firstMiniAppLink(text, window.location.origin);
  return link ? <MiniAppLinkCard link={link} {...card} /> : otherwise;
}
