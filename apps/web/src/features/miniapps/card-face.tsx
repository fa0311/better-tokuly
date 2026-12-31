import type { common } from "@tokuly/api";
import type { MiniApp } from "@tokuly/api/gen/tokuly/dev/v1/dev_pb.js";
import type { CardOffer } from "@tokuly/core/miniapps";
import type { ReactNode } from "react";
import { buttonLook } from "#/components/ui/button";
import { EmojiText } from "#/features/emoji";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { AppIcon } from "./app-icon";
import { NS } from "./names";

const BUTTON = buttonLook({ variant: "secondary", size: "sm", block: true });

/**
 * A posted card as it looks: the mini app's words, which app it is, and its buttons one under the other. How high it
 * is follows from the card alone, so it stands at its size before anything is known of the mini app: the app's line
 * and the buttons keep their room. In the share sheet it is this, and nothing of it can be pressed (`hrefOf` left out).
 *
 * Every page of posts loads this, so it imports nothing that brings the mini apps' API.
 *
 * Opening is a full page load (`MiniAppLinkCard`).
 */
export function CardFace({
  card,
  state,
  miniApp,
  hrefOf,
  tone = "other",
  className,
}: {
  card: common.MiniAppCard;
  state: CardOffer["state"];
  miniApp?: MiniApp;
  /** Where the card and each button lead, as links of this page. */
  hrefOf?: { card: string; buttons: string[] };
  tone?: "own" | "other";
  className?: string;
}) {
  const { t } = useTranslation(NS);
  const own = tone === "own";
  const words = (
    <>
      <span className="block font-black break-words">
        <EmojiText text={card.title} />
      </span>
      {card.text && (
        <span className="mt-0.5 block text-sm break-words whitespace-pre-wrap">
          <EmojiText text={card.text} />
        </span>
      )}
      <span className="mt-2 flex h-7 items-center gap-2">
        {miniApp ? (
          <AppIcon icon={miniApp.icon} name={miniApp.name} className="size-7 rounded-lg" />
        ) : (
          <span
            className={cn("size-7 shrink-0 rounded-lg", own ? "bg-on-brand/20" : "bg-surface-2")}
          />
        )}
        <span
          className={cn("truncate text-xs font-black", own ? "text-on-brand/80" : "text-ink-soft")}
        >
          {miniApp ? <EmojiText text={miniApp.name} /> : t("card.label")}
        </span>
      </span>
      {card.buttons.length === 0 && (
        <span
          className={cn(
            "mt-2 block rounded-full py-1 text-center text-sm leading-5 font-black",
            own ? "bg-on-brand text-brand-strong" : "bg-brand text-on-brand",
          )}
        >
          {t("card.open")}
        </span>
      )}
    </>
  );
  return (
    <div
      className={cn(
        "w-80 max-w-full rounded-2xl border-2 p-2.5 text-left",
        own ? "border-on-brand/30 bg-on-brand/10" : "border-line bg-surface text-ink",
        className,
      )}
      data-testid="mini-app-posted-card"
      data-state={state}
    >
      <Pressed href={hrefOf?.card} className="block">
        {words}
      </Pressed>
      {card.buttons.length > 0 && (
        <div className="relative mt-2.5">
          {/* Out of sight they are out of reach too, but as high as they will be. */}
          <div className={cn("grid gap-2", state !== "open" && "invisible")}>
            {card.buttons.map((button, index) => (
              <Pressed
                key={index}
                href={hrefOf?.buttons[index]}
                className={cn(BUTTON, "h-auto min-h-9 py-1.5 text-center whitespace-normal")}
              >
                <span className="min-w-0 break-words">
                  <EmojiText text={button.label} />
                </span>
              </Pressed>
            ))}
          </div>
          {state === "closed" && (
            <p
              className={cn(
                "absolute inset-0 grid place-items-center text-center text-xs font-bold",
                own ? "text-on-brand/80" : "text-ink-soft",
              )}
            >
              {t("card.closed")}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

const Pressed = ({
  href,
  className,
  children,
}: {
  href: string | undefined;
  className: string;
  children: ReactNode;
}) =>
  href ? (
    <a href={href} className={className}>
      {children}
    </a>
  ) : (
    <span className={className}>{children}</span>
  );
