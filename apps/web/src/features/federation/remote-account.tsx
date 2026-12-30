import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { common, create, errorReason, federation } from "@tokuly/api";
import { hostOfAddress } from "@tokuly/core/federation";
import { FEDERATION_ANSWERS } from "@tokuly/core/federation/answers";
import { ownAccount, shownAccount, shownName } from "@tokuly/core/hosts";
import { ArrowRight, Bot, ExternalLink, EyeOff, Globe, UserMinus } from "lucide-react";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { UserLink } from "#/components/identity";
import { MissingPicture } from "#/components/missing-picture";
import { RelationButton } from "#/components/relation-button";
import { Button, buttonLook } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Fact, Facts } from "#/components/ui/facts";
import { ReportDialog } from "#/features/engagement";
import { cn } from "#/lib/cn";
import { errorMessage, useErrorWords } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { federationClient, federationKeys } from "./data";
import { RemoteEmojiText } from "./remote-emoji-text";

const { RemoteFollowRefusal } = federation;

/** Why a follow is refused that the profile says itself when it is read again. */
const STALE = ["REMOTE_ACCOUNT_MOVED", "REMOTE_SERVER_LIMITED", "REMOTE_ACCOUNT_SUSPENDED"];

/** The first letter of an account elsewhere, where a picture would be (none is fetched). */
export function RemoteInitial({
  account,
  large,
}: {
  account: { displayName: string; address: string; avatar?: { url: string } };
  large?: boolean;
}) {
  const size = large ? "size-16" : "size-10";
  const [failed, setFailed] = useState(false);
  // Served by this server (the image proxy), never loaded from the other one.
  if (account.avatar?.url && !failed)
    return (
      <img
        src={account.avatar.url}
        alt=""
        onError={() => setFailed(true)}
        className={`${size} shrink-0 rounded-full bg-surface-2 object-cover`}
      />
    );
  // biome-ignore lint/plugin: a remote account is no Tokuly person; its first letter stands in for a picture.
  const letter = (account.displayName || account.address.replace(/^@/, ""))
    .slice(0, 1)
    .toUpperCase();
  return (
    <span
      aria-hidden
      className={
        large
          ? "grid size-16 shrink-0 place-items-center rounded-full bg-sky text-2xl font-black text-[#17122b]"
          : "grid size-10 shrink-0 place-items-center rounded-full bg-sky font-black text-[#17122b]"
      }
    >
      {letter}
    </span>
  );
}

/** The banner of an account elsewhere, served by this server (the image proxy) like the avatar. */
function RemoteBanner({ url }: { url: string }) {
  const [failed, setFailed] = useState(false);
  const box = "h-28 w-full rounded-2xl bg-surface-2 sm:h-36";
  if (failed) return <MissingPicture mark="size-6" className={box} />;
  return (
    <img src={url} alt="" onError={() => setFailed(true)} className={cn(box, "object-cover")} />
  );
}

/** Follow, unfollow, block and unblock an account elsewhere; the cache follows each answer. */
function useAccountActions(account: federation.RemoteAccount) {
  const queryClient = useQueryClient();
  const settle = (next: Partial<federation.RemoteAccount>) => {
    // Both the lookup by address and by actor URL show the same account.
    for (const key of [
      federationKeys.account(account.address),
      federationKeys.account(account.actorUrl),
    ]) {
      queryClient.setQueryData(key, (old: federation.LookUpRemoteAccountResponse | undefined) =>
        old?.account ? { ...old, account: { ...old.account, ...next } } : old,
      );
    }
    return Promise.all([
      queryClient.invalidateQueries({ queryKey: federationKeys.following }),
      queryClient.invalidateQueries({ queryKey: federationKeys.followers }),
      queryClient.invalidateQueries({ queryKey: federationKeys.settings }),
      queryClient.invalidateQueries({ queryKey: federationKeys.hiddenServers }),
    ]);
  };
  const host = hostOfAddress(account.address);
  const failed = (error: unknown) => toast.error(errorMessage(error, { namespace: "federation" }));
  const actorUrl = account.actorUrl;
  return {
    follow: useMutation({
      mutationFn: () => federationClient().followRemoteAccount({ actorUrl }),
      onSuccess: (response) => {
        say(FEDERATION_ANSWERS, "account.followed");
        return settle({ followState: response.account?.followState });
      },
      onError: (error) => {
        failed(error);
        // It moved, was suspended there, or its server was limited, after it was looked up: the profile says so.
        const reason = errorReason(error) ?? "";
        if (STALE.includes(reason))
          return Promise.all(
            [account.address, actorUrl].map((key) => {
              const queryKey = federationKeys.account(key);
              // What a suspended account showed is not kept on screen, whatever the new answer is.
              return reason === "REMOTE_ACCOUNT_SUSPENDED"
                ? queryClient.resetQueries({ queryKey })
                : queryClient.invalidateQueries({ queryKey });
            }),
          );
      },
    }),
    unfollow: useMutation({
      mutationFn: () => federationClient().unfollowRemoteAccount({ actorUrl }),
      onSuccess: () => {
        say(FEDERATION_ANSWERS, "account.unfollowed");
        return settle({ followState: federation.RemoteFollowState.UNSPECIFIED });
      },
      onError: failed,
    }),
    block: useMutation({
      mutationFn: () => federationClient().blockRemoteAccount({ actorUrl }),
      onSuccess: () => {
        say(FEDERATION_ANSWERS, "account.blockedToast");
        return settle({ blocked: true, followState: federation.RemoteFollowState.UNSPECIFIED });
      },
      onError: failed,
    }),
    hideServer: useMutation({
      mutationFn: async (hidden: boolean) => {
        if (hidden) await federationClient().hideRemoteServer({ host });
        else await federationClient().unhideRemoteServer({ host });
      },
      onSuccess: (_, hidden) => {
        say(FEDERATION_ANSWERS, hidden ? "servers.hidden" : "servers.shown", {
          host: shownName(host),
        });
        return settle({ serverHidden: hidden });
      },
      onError: failed,
    }),
    unblock: useMutation({
      mutationFn: () => federationClient().unblockRemoteAccount({ actorUrl }),
      onSuccess: () => {
        say(FEDERATION_ANSWERS, "account.unblockedToast");
        return settle({ blocked: false });
      },
      onError: failed,
    }),
  };
}

/** A link to the page of an account that a move names: here for one of this server, else as an account elsewhere. */
export function MovedToLink({
  account,
  ...link
}: {
  account: { address: string; handle: string };
  className?: string;
  children: ReactNode;
  "data-testid"?: string;
}) {
  return account.handle ? (
    <UserLink user={create(common.UserSummarySchema, { handle: account.handle })} {...link} />
  ) : (
    <Link to="/fediverse/$address" params={{ address: account.address }} {...link} />
  );
}

/** The address of an account that a move names, as a person reads it. */
export const movedToAddress = (account: { address: string; handle: string }) =>
  account.handle ? ownAccount(account.address) : shownAccount(account.address);

/** That an account elsewhere moved: a link to the new one, or only that this one is no longer used. */
function MovedLine({ account }: { account: federation.RemoteAccount }) {
  const { t } = useTranslation("federation");
  if (!account.moved) return null;
  if (!account.movedTo)
    return (
      <p data-testid="remote-moved" className="text-sm font-bold text-ink-soft">
        {t("account.movedAway")}
      </p>
    );
  return (
    <MovedToLink
      account={account.movedTo}
      data-testid="remote-moved"
      className="flex min-h-11 items-center gap-2 rounded-2xl bg-surface-2 px-3 py-2.5 text-sm font-bold text-brand hover:underline"
    >
      <span className="min-w-0 flex-1 break-words">
        {t("account.movedTo", { address: movedToAddress(account.movedTo) })}
      </span>
      <ArrowRight className="size-4 shrink-0" aria-hidden />
    </MovedToLink>
  );
}

/**
 * An account elsewhere in a row of a list: its name beside the row's buttons, and its address below
 * both, over the whole width, since an address does not fit beside a button on a phone. One its own
 * server suspended says so before the address. That is one line, whose end is cut when it is too long
 * (the profile has the address whole): the row is as high as the others, and nothing in it
 * moves when a suspension begins or ends. `link`: the row leads to the profile.
 */
export function RemoteRow({
  account,
  suspended,
  bot,
  link,
  children,
}: {
  account: { displayName: string; address: string; emojis: federation.RemoteEmoji[] };
  suspended: boolean;
  bot?: boolean;
  link?: boolean;
  /** The row's buttons. */
  children: ReactNode;
}) {
  const { t } = useTranslation("federation");
  const address = shownAccount(account.address);
  const name = (
    <>
      {/* biome-ignore lint/plugin: a remote account is no Tokuly person; its name comes with its server's emoji. */}
      <RemoteEmojiText text={account.displayName || address} emojis={account.emojis} />
      {bot && (
        <span className="ml-1.5 inline-flex items-center gap-0.5 align-middle text-xs font-bold text-ink-soft">
          <Bot className="size-3.5" aria-hidden />
          {t("account.bot")}
        </span>
      )}
    </>
  );
  return (
    <div className="relative min-w-0 flex-1">
      <div className="flex items-center gap-3">
        {link ? (
          // The link covers the row, under its buttons.
          <Link
            to="/fediverse/$address"
            params={{ address: account.address }}
            className="min-w-0 flex-1 truncate font-black after:absolute after:inset-0 hover:underline"
          >
            {name}
          </Link>
        ) : (
          <span className="min-w-0 flex-1 truncate font-black">{name}</span>
        )}
        <div className="relative z-1 flex shrink-0 items-center gap-3">{children}</div>
      </div>
      <p className="mt-1 truncate text-sm text-ink-soft" title={address}>
        {suspended && (
          <span data-testid="remote-suspended" className="font-bold">
            {t("account.suspendedThere")}
            {" · "}
          </span>
        )}
        {address}
      </p>
    </div>
  );
}

type AccountActions = ReturnType<typeof useAccountActions>;

const isBusy = (actions: AccountActions) =>
  Object.values(actions).some((action) => action.isPending);

const isFollowing = (account: federation.RemoteAccount) =>
  account.followState !== federation.RemoteFollowState.UNSPECIFIED;

/** What keeps an account elsewhere from being shown or followed. */
function useStanding(account: federation.RemoteAccount) {
  const { t } = useTranslation("federation");
  const errorWords = useErrorWords();
  const refusal = account.followRefusal;
  const suspended = refusal === RemoteFollowRefusal.ACCOUNT_SUSPENDED;
  /** That its own server hides it or no longer has it: said on its profile, followed or not. */
  const closedThere = suspended
    ? errorWords.reason("REMOTE_ACCOUNT_SUSPENDED")
    : refusal === RemoteFollowRefusal.ACCOUNT_GONE
      ? t("account.gone")
      : undefined;
  /** Why nobody newly follows it. */
  const refused = isFollowing(account)
    ? undefined
    : refusal === RemoteFollowRefusal.SERVER_LIMITED
      ? errorWords.reason("REMOTE_SERVER_LIMITED")
      : closedThere;
  return { suspended, closedThere, refused };
}

/** The follow button of an account elsewhere, or what stands in its place: unblocking it, or the account it moved to. */
function FollowOrWhy({
  account,
  actions,
}: {
  account: federation.RemoteAccount;
  actions: AccountActions;
}) {
  const { t } = useTranslation("federation");
  const { refused } = useStanding(account);
  const state = account.followState;
  const following = isFollowing(account);
  const busy = isBusy(actions);
  return account.blocked ? (
    <Button variant="secondary" size="sm" disabled={busy} onClick={() => actions.unblock.mutate()}>
      {t("account.unblock")}
    </Button>
  ) : account.moved && !following ? (
    // Nobody follows an account that moved: the way to the new one stands in the button's place.
    account.movedTo && (
      <MovedToLink account={account.movedTo} className={buttonLook({ size: "sm" })}>
        {t("account.seeNew")}
      </MovedToLink>
    )
  ) : (
    <RelationButton
      kind="follow"
      // biome-ignore lint/plugin: an account elsewhere is no person or channel of this server.
      about={account.displayName || shownAccount(account.address)}
      state={
        state === federation.RemoteFollowState.PENDING
          ? "requested"
          : state === federation.RemoteFollowState.FOLLOWING
            ? "active"
            : "none"
      }
      size="sm"
      disabled={busy}
      refused={refused}
      onClick={following ? () => actions.unfollow.mutate() : () => actions.follow.mutate()}
      actions={
        following
          ? [
              {
                label: t("account.unfollow"),
                icon: <UserMinus />,
                danger: true,
                onSelect: () => actions.unfollow.mutate(),
              },
            ]
          : undefined
      }
    />
  );
}

/** The follow button of an account elsewhere by itself, for a page that is about someone else. */
export function RemoteFollowButton({ account }: { account: federation.RemoteAccount }) {
  return <FollowOrWhy account={account} actions={useAccountActions(account)} />;
}

/**
 * An account on another server: its name, address and profile text as
 * plain text, a link to its own page, and the caller's follow and block.
 * `compact`: a row of a list, the name linking to the full profile.
 */
export function RemoteAccountCard({
  account,
  compact,
}: {
  account: federation.RemoteAccount;
  compact?: boolean;
}) {
  const { t } = useTranslation("federation");
  const actions = useAccountActions(account);
  const [confirmBlock, setConfirmBlock] = useState(false);
  const [confirmHide, setConfirmHide] = useState(false);
  const [reporting, setReporting] = useState(false);
  const busy = isBusy(actions);

  const { suspended, closedThere, refused } = useStanding(account);
  const followButton = <FollowOrWhy account={account} actions={actions} />;

  if (compact) {
    return (
      <div className="flex flex-col gap-2 rounded-2xl px-3 py-2" data-testid="remote-account">
        <div className="flex items-center gap-3">
          <RemoteInitial account={account} />
          <RemoteRow account={account} suspended={suspended} bot={account.bot} link>
            {followButton}
          </RemoteRow>
        </div>
        <MovedLine account={account} />
      </div>
    );
  }

  const name = (
    <span className="block font-black wrap-anywhere">
      <RemoteEmojiText
        // biome-ignore lint/plugin: a remote account is no Tokuly person; its name comes with its server's emoji.
        text={account.displayName || shownAccount(account.address)}
        emojis={account.emojis}
      />
      {account.bot && (
        <span className="ml-1.5 inline-flex items-center gap-0.5 align-middle text-xs font-bold text-ink-soft">
          <Bot className="size-3.5" aria-hidden />
          {t("account.bot")}
        </span>
      )}
    </span>
  );

  return (
    <div className="flex flex-col gap-3" data-testid="remote-account">
      {account.header?.url && <RemoteBanner key={account.header.url} url={account.header.url} />}
      <div className="flex items-center gap-3">
        <RemoteInitial account={account} large />
        <div className="min-w-0 flex-1">
          {name}
          {/* Whole, on as many lines as it takes: its end says which server. */}
          <span className="flex gap-1 text-sm text-ink-soft">
            <Globe className="mt-[3px] size-3.5 shrink-0" aria-hidden />
            <span className="min-w-0 wrap-anywhere">{shownAccount(account.address)}</span>
          </span>
        </div>
      </div>
      {account.summary && (
        <p className="text-sm leading-relaxed whitespace-pre-line">
          <RemoteEmojiText text={account.summary} emojis={account.emojis} />
        </p>
      )}
      {account.fields.length > 0 && (
        <Facts data-testid="remote-fields" className="rounded-2xl bg-surface-2 px-3 text-sm">
          {account.fields.map((field, index) => (
            <Fact
              key={`${field.name}-${index}`}
              label={<RemoteEmojiText text={field.name} emojis={account.emojis} />}
            >
              <RemoteEmojiText text={field.value} emojis={account.emojis} />
            </Fact>
          ))}
        </Facts>
      )}
      <MovedLine account={account} />
      {closedThere && (
        <p data-testid="remote-closed" className="text-sm font-bold text-ink-soft">
          {closedThere}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {followButton}
        {!account.blocked && (
          <Button variant="ghost" size="sm" disabled={busy} onClick={() => setConfirmBlock(true)}>
            {t("account.block")}
          </Button>
        )}
        {account.blocked && (
          <span className="text-sm font-bold text-danger">{t("account.blocked")}</span>
        )}
        {account.id && (
          <Button variant="ghost" size="sm" onClick={() => setReporting(true)}>
            {t("account.report")}
          </Button>
        )}
        <span className="flex-1" />
        {account.profileUrl && (
          <a
            href={account.profileUrl}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="inline-flex items-center gap-1 text-sm font-bold text-brand hover:underline"
          >
            {t("account.openOnServer")}
            <ExternalLink className="size-3.5" aria-hidden />
          </a>
        )}
      </div>
      {!account.blocked && !account.moved && !refused && !closedThere && (
        <p className="text-xs text-ink-soft">{t("account.postsHint")}</p>
      )}
      <div className="flex flex-wrap items-center gap-2 border-t-2 border-line pt-3">
        {account.serverHidden && (
          <span className="inline-flex items-center gap-1 text-sm font-bold text-ink-soft">
            <EyeOff className="size-4" aria-hidden />
            {t("servers.hiddenBadge")}
          </span>
        )}
        <Button
          variant="ghost"
          size="sm"
          disabled={busy}
          onClick={() =>
            account.serverHidden ? actions.hideServer.mutate(false) : setConfirmHide(true)
          }
        >
          {account.serverHidden ? t("servers.unhide") : t("servers.hide")}
        </Button>
      </div>
      <ConfirmDialog
        open={confirmHide}
        onOpenChange={setConfirmHide}
        title={t("servers.hideTitle", { host: shownName(hostOfAddress(account.address)) })}
        description={t("servers.hideBody")}
        confirmLabel={t("servers.hide")}
        loading={actions.hideServer.isPending}
        onConfirm={() =>
          actions.hideServer.mutate(true, { onSettled: () => setConfirmHide(false) })
        }
      />
      <ReportDialog
        subject={{ type: common.SubjectType.REMOTE_ACCOUNT, id: account.id }}
        open={reporting}
        onOpenChange={setReporting}
        label={shownAccount(account.address)}
        remote
      />
      <ConfirmDialog
        open={confirmBlock}
        onOpenChange={setConfirmBlock}
        title={t("account.blockTitle", { address: shownAccount(account.address) })}
        description={t("account.blockBody")}
        confirmLabel={t("account.block")}
        danger
        loading={actions.block.isPending}
        onConfirm={() =>
          actions.block.mutate(undefined, { onSettled: () => setConfirmBlock(false) })
        }
      />
    </div>
  );
}
