import type { UseQueryResult } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { type common, errorReason } from "@tokuly/api";
import type { ReactNode } from "react";
import { useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Button, buttonLook } from "#/components/ui/button";
import { Logo } from "#/components/ui/logo";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState } from "#/components/ui/page";
import { PaneSpinner } from "#/components/ui/spinner";
import { EmojiText } from "#/features/emoji";
import { OpenInApp } from "#/features/pwa";
import { useErrorWords } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { useSessionRead, useSessionStatus } from "#/stores/session";

/** What somebody can do with an invitation, as they stand towards the room. */
export type InviteStanding =
  /** They are in: the button goes there. */
  | { is: "in"; open(): void; label: string; says?: string }
  /** They may come in at once, or (`asks`) with a word of whoever lets people in. */
  | {
      is: "welcome";
      join(): void;
      joining: boolean;
      asks?: boolean;
      /** The button's word, where it is not joining. */
      label?: string;
      /** What to know before pressing. */
      says?: string;
      /** Filled in before pressing. */
      fields?: ReactNode;
    }
  | { is: "asked"; cancel(): void; cancelling: boolean; says?: string }
  /** The room is not for them; `says` in its own words. */
  | { is: "out"; says: string };

/** What an invite link leads to, a room or a person, as its landing page shows it. */
export interface Invitation {
  /** Across the top, from edge to edge (a banner, what is playing). */
  cover?: ReactNode;
  picture?: ReactNode;
  name: string;
  /** Who invites: the maker of the link, or `says` where it is said another way (a party's host). */
  inviter?: { user?: common.UserSummary; face?: ReactNode; says?: string };
  /** What kind of room, how many are in it. */
  facts: ReactNode;
  about?: ReactNode;
  standing: InviteStanding;
}

/** The page of the app an invite link opens for somebody without an account, and where they come back to. */
interface Outside {
  here: string;
  /** A way in without an account, where the room has one. */
  asGuest?: ReactNode;
  /** The way in without an account is closed: said above the buttons. */
  says?: string;
  /** The code of a friend's own invite: whoever signs up with it is their friend. */
  friendInvite?: string;
  /** The buttons' words, where it is not joining. */
  words?: { signUp: string; signIn: string };
}

/**
 * What an invite link opens, whatever the room, and a friend's own: what it is, who invites, and one button. Signed in
 * it joins; without an account it leads through signing up (or in) and back here. The page is this
 * server's own, so whoever has their account on another server is told the same: an account here.
 */
export function InviteLanding<Preview>({
  query,
  namespace,
  refusals = ["INVITE_INVALID"],
  invalid,
  invitation,
  outside,
}: {
  query: UseQueryResult<Preview>;
  namespace: string;
  /** The reasons that are an answer about the invite: said in place of the room. */
  refusals?: readonly string[];
  /** Said of a link that does not work, where there is more to say than of a room's. */
  invalid?: { title: string; body: string };
  invitation: Invitation | undefined;
  outside: Outside;
}) {
  const { t } = useTranslation("invites");
  const errorWords = useErrorWords();
  const status = useSessionStatus();
  const session = useSessionRead();
  const refusal = errorReason(query.error);
  const home = (
    <Link to="/" className={buttonLook({ variant: "secondary" })}>
      {t("landing.home")}
    </Link>
  );
  return (
    <main className="min-h-dvh bg-bg">
      <header className="mx-auto flex h-16 max-w-md items-center px-4">
        <Link to="/" aria-label="Tokuly">
          <Logo />
        </Link>
      </header>
      <div className="mx-auto max-w-md px-4 pb-16">
        {refusal && refusals.includes(refusal) ? (
          <EmptyState
            emoji="💔"
            title={
              invalid?.title ??
              (refusal === "INVITE_INVALID"
                ? t("landing.invalid")
                : errorWords.message(query.error, { namespace }))
            }
            body={invalid?.body ?? t("landing.invalidBody")}
            action={home}
          />
        ) : status === "unknown" ? (
          <NotRead query={session} loading={<PaneSpinner />} />
        ) : notRead(query) || !invitation ? (
          <NotRead query={query} namespace={namespace} loading={<PaneSpinner />} gone={home} />
        ) : (
          <InviteCard invitation={invitation} outside={outside} />
        )}
      </div>
    </main>
  );
}

/** The room and the button. */
function InviteCard({
  invitation: { cover, picture, name, inviter, facts, about, standing },
  outside,
}: {
  invitation: Invitation;
  outside: Outside;
}) {
  const { t } = useTranslation("invites");
  const nameOf = useNameOf();
  return (
    <article
      className="sticker animate-pop-in w-full max-w-md overflow-hidden rounded-card bg-surface"
      data-testid="invitation"
    >
      {cover}
      <div className="flex flex-col items-center gap-2 px-5 pt-6 pb-7 text-center">
        {picture && <div className={cover ? "-mt-16" : undefined}>{picture}</div>}
        {inviter && (
          <p
            className="flex max-w-full items-center gap-2 text-sm font-bold text-ink-soft"
            data-testid="invitation-from"
          >
            {inviter.face ?? <Avatar user={inviter.user} size="xs" />}
            <span className="min-w-0 truncate">
              {inviter.says ?? t("landing.from", { name: nameOf({ user: inviter.user }) })}
            </span>
          </p>
        )}
        <h1 className="max-w-full break-words text-2xl font-black leading-tight">
          <EmojiText text={name} />
        </h1>
        <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1.5 text-sm font-bold text-ink-soft">
          {facts}
        </div>
        {about && <div className="w-full text-start">{about}</div>}
        <div className="mt-4 w-full">
          <WayIn standing={standing} outside={outside} />
        </div>
      </div>
    </article>
  );
}

/** How they stand towards it, above the button. */
const Said = ({ children }: { children: ReactNode }) => (
  <p className="rounded-2xl bg-surface-2 px-4 py-3 text-sm font-bold">{children}</p>
);

/** The button, and what goes with it: also by itself, where the page says the rest of the room its own way. */
export function WayIn(way: { standing: InviteStanding; outside: Outside }) {
  return (
    <div className="flex w-full flex-col gap-2 text-center">
      <Buttons {...way} />
      {/* A phone with the app opens the same invite there. */}
      <OpenInApp className="mt-2" />
    </div>
  );
}

function Buttons({ standing, outside }: { standing: InviteStanding; outside: Outside }) {
  const { t } = useTranslation("invites");
  const status = useSessionStatus();
  if (status !== "signedIn") {
    const redirect = { redirect: outside.here };
    const { friendInvite: invite, words } = outside;
    return (
      <>
        {outside.asGuest}
        {outside.says && <p className="text-sm text-ink-soft">{outside.says}</p>}
        <Link
          to="/signup"
          search={{ ...(invite && { invite }), ...redirect }}
          className={buttonLook({
            block: true,
            size: "lg",
            variant: outside.asGuest ? "secondary" : undefined,
          })}
        >
          {words?.signUp ?? t("landing.signUp")}
        </Link>
        <Link
          to="/login"
          search={redirect}
          className={buttonLook({ block: true, variant: outside.asGuest ? "ghost" : "secondary" })}
        >
          {words?.signIn ?? t("landing.signIn")}
        </Link>
      </>
    );
  }
  switch (standing.is) {
    case "in":
      return (
        <>
          {standing.says && <Said>{standing.says}</Said>}
          <Button block size="lg" variant="lime" onClick={standing.open}>
            {standing.label}
          </Button>
        </>
      );
    case "asked":
      return (
        <>
          <Said>{standing.says ?? t("landing.asked")}</Said>
          <Button block variant="ghost" loading={standing.cancelling} onClick={standing.cancel}>
            {t("landing.cancel")}
          </Button>
        </>
      );
    case "out":
      return (
        <p className="rounded-2xl bg-sun px-4 py-3 text-sm font-bold text-[#17122b]">
          {standing.says}
        </p>
      );
    case "welcome":
      return (
        <>
          {standing.says && <p className="text-sm text-ink-soft">{standing.says}</p>}
          {standing.fields}
          <Button block size="lg" loading={standing.joining} onClick={standing.join}>
            {standing.label ?? t(standing.asks ? "landing.ask" : "landing.join")}
          </Button>
        </>
      );
  }
}
