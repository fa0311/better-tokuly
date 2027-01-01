import { Link } from "@tanstack/react-router";
import { reachesApi } from "@tokuly/core/miniapps";
import type { ReactNode } from "react";
import { AuthLayout } from "#/components/auth-layout";
import { UserHandle, UserName, useNewest } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { LogoMark } from "#/components/ui/logo";
import { NotRead } from "#/components/ui/not-read";
import { Notice } from "#/components/ui/notice";
import { EmojiText } from "#/features/emoji";
import { useArmed } from "#/lib/armed";
import { useTranslation } from "#/lib/use-translation";
import { useMe, useSessionRead, useSessionStatus } from "#/stores/session";
import type { dev } from "../api";
import { SquareImage } from "../image-field";

import { ScopeMeanings } from "../scope-picker";
import { isFramed } from "./redirect";

const buttonLink =
  "pressable sticker inline-flex h-12 w-full items-center justify-center rounded-full px-6 font-black";

/**
 * The frame of the consent and device pages and of the page for a payment. They work for visitors who are
 * not signed in yet (sign in, then come back to `returnTo`), and they never
 * render inside another page's frame: a button that hands out access must
 * not be something a hostile page can lay its own picture over.
 */
export function OAuthPage({
  title,
  returnTo,
  words,
  children,
}: {
  title: string;
  /** This page's own address, for the way back from signing in. */
  returnTo: string;
  /** What this page says to a visitor and inside a frame, where it is not about connecting an application. */
  words?: { signIn: string; framed: string };
  children: ReactNode;
}) {
  const newest = useNewest();
  const { t } = useTranslation("dev");
  const status = useSessionStatus();
  const session = useSessionRead();
  const me = useMe();

  if (isFramed())
    return (
      <AuthLayout title={t("oauth.framedTitle")}>
        <Notice tone="danger">{words?.framed ?? t("oauth.framedBody")}</Notice>
      </AuthLayout>
    );
  if (status === "unknown")
    return (
      <div className="grid h-dvh place-items-center bg-bg">
        <NotRead query={session} loading={<LogoMark className="size-20 animate-float" />} />
      </div>
    );
  if (status === "signedOut")
    return (
      <AuthLayout title={t("oauth.signIn.title")} lead={words?.signIn ?? t("oauth.signIn.lead")}>
        <div className="flex flex-col gap-3">
          <Link
            to="/login"
            search={{ redirect: returnTo }}
            className={`${buttonLink} bg-brand text-on-brand`}
          >
            {t("oauth.signIn.login")}
          </Link>
          <Link
            to="/signup"
            search={{ redirect: returnTo }}
            className={`${buttonLink} bg-surface text-ink`}
          >
            {t("oauth.signIn.signup")}
          </Link>
        </div>
      </AuthLayout>
    );
  return (
    <AuthLayout
      title={title}
      footer={
        me?.user && (
          <span className="inline-flex items-center gap-2">
            <Avatar user={me.user} size="xs" />
            {t("oauth.signedInAs", { handle: newest({ user: me.user }).user?.handle ?? "" })}
          </span>
        )
      }
    >
      {children}
    </AuthLayout>
  );
}

/** Only links that leave for a real website are shown. */
const httpsUrl = (url: string) => (/^https:\/\//i.test(url) ? url : undefined);

/**
 * Who is asking and for what: the application's name and owner, where the
 * browser goes afterwards, every requested scope in the words of the scope
 * catalogue, and that the application learns who the person is with any of
 * them (`GetCurrentToken` answers every token of the API).
 */
export function ConsentDetails({ consent }: { consent: dev.Consent }) {
  const { t } = useTranslation("dev");
  const app = consent.app;
  const homepage = httpsUrl(app?.homepageUrl ?? "");
  const privacy = httpsUrl(app?.privacyPolicyUrl ?? "");
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <SquareImage image={app?.icon} name={app?.name ?? ""} className="size-14" />
        <div className="min-w-0">
          <p className="text-lg leading-snug font-black break-words">
            <EmojiText text={app?.name ?? ""} />
          </p>
          <p className="text-sm text-ink-soft">
            {t("oauth.madeBy")}{" "}
            <span className="font-bold text-ink">
              <UserName user={app?.owner} link={false} />
            </span>{" "}
            <UserHandle user={app?.owner} className="font-mono text-xs" />
          </p>
        </div>
      </div>
      {app?.description && (
        <p className="text-sm leading-relaxed text-ink-soft">
          <EmojiText text={app.description} />
        </p>
      )}
      {(homepage || privacy) && (
        <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-bold">
          {homepage && (
            <a
              href={homepage}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand underline-offset-2 hover:underline"
            >
              {t("oauth.homepage")}
            </a>
          )}
          {privacy && (
            <a
              href={privacy}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand underline-offset-2 hover:underline"
            >
              {t("oauth.privacy")}
            </a>
          )}
        </p>
      )}

      <div>
        <Heading level={4} className="mb-2">
          {t("oauth.wants")}
        </Heading>
        <ScopeMeanings scopes={consent.scopes} />
        {consent.scopes.some(reachesApi) && (
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            {t("appKnowsIds", { ns: "common" })}
          </p>
        )}
      </div>

      {consent.alreadyGranted && <Notice>{t("oauth.alreadyGranted")}</Notice>}
    </div>
  );
}

/**
 * Allow and refuse. "Allow" stays disabled until the page has been in
 * front for a moment (see `useArmed`); refusing is never held back.
 */
export function AnswerButtons({
  busy,
  onAnswer,
}: {
  busy: "approve" | "deny" | null;
  onAnswer(choice: "approve" | "deny"): void;
}) {
  const { t } = useTranslation("dev");
  const armed = useArmed();
  return (
    <div className="flex flex-col gap-2.5">
      <Button
        size="lg"
        block
        loading={busy === "approve"}
        disabled={!armed}
        sending={busy !== null}
        onClick={() => armed && onAnswer("approve")}
      >
        {t("oauth.allow")}
      </Button>
      <Button
        variant="secondary"
        block
        loading={busy === "deny"}
        sending={busy !== null}
        onClick={() => onAnswer("deny")}
      >
        {t("oauth.deny")}
      </Button>
    </div>
  );
}
