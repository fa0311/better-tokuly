import { Link, type LinkProps } from "@tanstack/react-router";
import { ChevronRight, Lock, MoreHorizontal } from "lucide-react";
import type { ComponentType, ReactNode } from "react";
import { LoadFailed } from "#/components/ui/load-failed";
import { Menu, type MenuAction } from "#/components/ui/menu";
import { OfflineLine } from "#/components/ui/offline-line";
import { EmptyState, FloatingBack, Skeleton } from "#/components/ui/page";
import { Scroller } from "#/components/ui/scroller";
import { Tabs } from "#/components/ui/tabs";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";

/**
 * The one profile layout (`docs/develop/ui.md`, "Profiles"): a person
 * (`/u/<handle>`), a channel (`/c/<handle>`) and a community (`/g/<handle>`)
 * each keep their own page and fill the same frame:
 *
 *   banner (picture or colour), the way back over it
 *   face · name with its marks · handle · `facts` (chips, pronouns, who runs a bot)
 *   bio · `counts` (`ProfileCounts`)
 *   one `primary` action, at most two `secondary` ones, the `more` menu
 *   `about` (what is going on now, notices), `links` (`ProfileLinks`)
 *   `ownerOnly` (`ProfileOwnerOnly`, only for the owner), `cards`
 *   `tabs`, then the page below them (`children`)
 */
export function ProfileLayout({
  banner,
  face,
  name,
  handle,
  facts,
  bio,
  counts,
  primary,
  secondary,
  more,
  about,
  links,
  ownerOnly,
  cards,
  tabs,
  aside,
  wide,
  children,
  testId,
}: {
  /** A picture, else a colour (or gradient) of the face's. */
  banner: {
    url?: string;
    color?: string;
    /** Lies over it: its owner is told that it is being checked. */
    over?: ReactNode;
  };
  /** The picture, large (`size="xl"`), not a link to this page. */
  face: ReactNode;
  /** `UserName` with its marks (or the community's name), not a link to this page. */
  name: ReactNode;
  /** `@handle`, `+handle`. */
  handle: ReactNode;
  facts?: ReactNode;
  bio?: ReactNode;
  counts?: ReactNode;
  /** The one main action: a `RelationButton`, メッセージ, プロフィールを編集. */
  primary?: ReactNode;
  /** One or two quieter actions beside it. */
  secondary?: ReactNode;
  /** Everything else one can do, in the more menu (remove, block, report, share, mute). */
  more?: ReactNode;
  about?: ReactNode;
  links?: ReactNode;
  ownerOnly?: ReactNode;
  cards?: ReactNode;
  tabs?: ReactNode;
  /** A side column on wide screens (a community's rules). */
  aside?: ReactNode;
  /** A page of grids (a channel's videos, a community's boards): the wide column. */
  wide?: boolean;
  children?: ReactNode;
  testId?: string;
}) {
  return (
    <Scroller className="pb-32 md:pb-10" data-testid={testId}>
      <div className="relative">
        <FloatingBack />
        <div
          className="relative h-32 w-full bg-cover bg-center md:h-48"
          style={
            banner.url
              ? {
                  backgroundImage: `url("${banner.url}")`,
                  backgroundColor: banner.color || undefined,
                }
              : { background: banner.color || "var(--brand)" }
          }
        >
          {banner.over}
        </div>
      </div>
      <div className={cn("mx-auto px-4", wide ? "max-w-6xl" : "max-w-2xl")}>
        <div className={cn(aside && "grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]")}>
          {/* What a feature adds after a read of its own is `<Held>`: the page fills from the top down. */}
          <div className="fills-down min-w-0">
            <header data-testid="profile-header">
              {/* A flex box: neither a line's height nor a ring's negative margin moves the face. */}
              <div className="relative -mt-12 flex gap-3 md:-mt-14">
                {face}
                {/* Beside the face, under the banner: nothing else stands there. */}
                <OfflineLine className="mb-3 self-end" />
              </div>
              <h1 className="mt-3 flex min-w-0 text-2xl font-black leading-tight">{name}</h1>
              <div className="flex flex-wrap items-center gap-x-2 font-bold text-ink-soft">
                {handle}
              </div>
              {facts && <div className="mt-2 flex flex-wrap items-center gap-2">{facts}</div>}
              {bio && (
                <div className="mt-3 leading-relaxed whitespace-pre-wrap break-words">{bio}</div>
              )}
              {counts}
              {(primary || secondary || more) && (
                // On a phone the quieter actions have a row of their own under the main one, which
                // is never cut; the more button stays at its end.
                <div
                  className="mt-4 flex flex-wrap items-center gap-2"
                  data-testid="profile-actions"
                >
                  {primary && (
                    <div className="flex min-w-fit flex-1 md:max-w-72 [&>*]:w-full">{primary}</div>
                  )}
                  {secondary && (
                    <div className="flex gap-2 empty:hidden max-sm:order-last max-sm:basis-full max-sm:[&>*]:flex-1">
                      {secondary}
                    </div>
                  )}
                  {more}
                </div>
              )}
            </header>
            {about}
            {links}
            {ownerOnly}
            {cards}
            {tabs && <div className="mt-6">{tabs}</div>}
            <div className={tabs ? "pt-4" : "pt-2"}>{children}</div>
          </div>
          {aside && <aside className="beside-lg hidden flex-col gap-4 pt-6 lg:flex">{aside}</aside>}
        </div>
      </div>
    </Scroller>
  );
}

/**
 * The layout while the page loads, in `ProfileLayout`'s own frame: the banner with the way back,
 * the face over its edge, the name and the handle, the numbers, the main action and the tabs,
 * each where the profile will put it. What a profile adds beyond those (a bio, facts, cards)
 * comes in under the fold of what is drawn here.
 */
export function ProfileSkeleton({ wide }: { wide?: boolean }) {
  return (
    <Scroller className="pb-32 md:pb-10" aria-busy>
      <div className="relative">
        <FloatingBack />
        <Skeleton className="h-32 w-full rounded-none md:h-48" />
      </div>
      <div className={cn("mx-auto px-4", wide ? "max-w-6xl" : "max-w-2xl")}>
        <div className="relative -mt-12 md:-mt-14">
          <Skeleton className="size-24 rounded-[1.6rem] ring-4 ring-surface" />
        </div>
        <Skeleton className="mt-3 w-40 text-2xl leading-tight font-black">&nbsp;</Skeleton>
        <Skeleton className="mt-1 h-5 w-24" />
        <Skeleton className="mt-3 w-56 text-sm">&nbsp;</Skeleton>
        <Skeleton className="mt-4 h-11 rounded-full md:max-w-72" />
        <Skeleton className="mt-6 h-11 rounded-full" />
      </div>
    </Scroller>
  );
}

/** A profile that is not there, with the way back. */
export function ProfileMissing({
  emoji,
  title,
  body,
  action,
}: {
  emoji: string;
  title: string;
  body?: string;
  action?: ReactNode;
}) {
  return (
    <Scroller className="relative">
      <FloatingBack />
      <div className="grid min-h-full place-items-center">
        <EmptyState emoji={emoji} title={title} body={body} action={action} />
      </div>
    </Scroller>
  );
}

/** A profile whose read failed, with the way back and another try (`LoadFailed`). */
export function ProfileFailed({
  error,
  retry,
  namespace,
}: {
  error: unknown;
  retry(): void;
  namespace?: string;
}) {
  return (
    <Scroller className="relative">
      <FloatingBack />
      <div className="grid min-h-full place-items-center">
        <LoadFailed
          data-testid="profile-failed"
          error={error}
          retry={retry}
          namespace={namespace}
        />
      </div>
    </Scroller>
  );
}

/** The numbers under the bio, each opening its list when it has one. */
export function ProfileCounts({ children }: { children: ReactNode }) {
  return (
    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm" data-testid="profile-counts">
      {children}
    </div>
  );
}

/** One number of `ProfileCounts` (or of `ProfileOwnerOnly`): "12 フォロワー". */
export function ProfileCount({
  value,
  label,
  link,
  testId,
}: {
  value: number | string;
  label: string;
  /** Where the number leads: its list. */
  link?: LinkProps;
  testId?: string;
}) {
  const content = (
    <>
      <span className="font-black text-ink">
        {typeof value === "number" ? value.toLocaleString() : value}
      </span>{" "}
      <span className="font-bold text-ink-soft">{label}</span>
    </>
  );
  if (!link)
    return (
      <span className="inline-flex min-h-11 items-center gap-1" data-testid={testId}>
        {content}
      </span>
    );
  return (
    <Link
      {...link}
      className="inline-flex min-h-11 items-center gap-1 underline-offset-4 hover:underline"
      data-testid={testId}
    >
      {content}
    </Link>
  );
}

/** The more menu of a profile: one round button, everything but the main actions. */
export function ProfileMoreButton({
  about,
  actions,
}: {
  /** Whose profile it is, over the entries on a phone. */
  about: string;
  actions: MenuAction[];
}) {
  const { t } = useTranslation("common");
  if (actions.length === 0) return null;
  return (
    <Menu
      title={about}
      trigger={
        <button
          type="button"
          aria-label={t("profile.more")}
          data-testid="profile-more"
          className="pressable sticker-sm grid size-11 shrink-0 place-items-center rounded-full bg-surface"
        >
          <MoreHorizontal className="size-5" />
        </button>
      }
      actions={actions}
    />
  );
}

/**
 * What only the owner sees of their own page (profile views, invites, how
 * much of the map they explored, a channel's subscribers to come), in one
 * block that says so. Never rendered for a visitor.
 */
export function ProfileOwnerOnly({ children }: { children: ReactNode }) {
  const { t } = useTranslation("common");
  return (
    <section
      className="mt-5 rounded-card border-2 border-dashed border-line p-4"
      aria-labelledby="profile-owner-only"
      data-testid="profile-owner-only"
    >
      <h2
        id="profile-owner-only"
        className="flex items-center gap-1.5 text-xs font-black text-ink-soft"
      >
        <Lock className="size-3.5" aria-hidden />
        {t("profile.ownerOnly")}
      </h2>
      <div className="mt-1 flex flex-wrap gap-x-4 text-sm">{children}</div>
    </section>
  );
}

/**
 * The per-person pages of other areas (質問箱, クエスト, 足あと, 時間割 …),
 * linked from one row of the profile. Each `ProfileLink` is one of them.
 */
export function ProfileLinks({ children }: { children: ReactNode }) {
  const { t } = useTranslation("common");
  return (
    <nav
      aria-label={t("profile.links")}
      className="scrollbar-none -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 empty:hidden"
      data-testid="profile-links"
    >
      {children}
    </nav>
  );
}

/** One page of `ProfileLinks`: an emoji, its name, and a chevron. */
export function ProfileLink({
  emoji,
  label,
  link,
  testId,
}: {
  emoji: string;
  label: string;
  link: LinkProps;
  testId?: string;
}) {
  return (
    <Link
      {...link}
      className="pressable sticker-sm inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-surface ps-3.5 pe-2.5 text-sm font-bold"
      data-testid={testId}
    >
      <span aria-hidden>{emoji}</span>
      {label}
      <ChevronRight className="size-4 text-ink-faint rtl:scale-x-[-1]" aria-hidden />
    </Link>
  );
}

/** The main action as a link (メッセージ, プロフィールを編集), in the primary button's look. */
export function ProfileActionLink({
  link,
  icon,
  children,
  quiet,
  testId,
}: {
  link: LinkProps;
  icon?: ReactNode;
  children: ReactNode;
  /** A secondary action's look. */
  quiet?: boolean;
  testId?: string;
}) {
  return (
    <Link
      {...link}
      data-testid={testId}
      className={cn(
        "pressable sticker inline-flex h-11 min-w-0 items-center justify-center gap-2 rounded-full px-5 font-bold whitespace-nowrap",
        quiet ? "bg-surface text-ink" : "bg-brand text-on-brand",
      )}
    >
      {icon}
      <span className="truncate">{children}</span>
    </Link>
  );
}

/**
 * A tab of a profile, for the one tab mechanism of every profile: a person's
 * tabs come from the features (`#/seams/profile`, slot `tab`), a channel's
 * from `channel-tab.tsx` files. `P` is what the tab's page is handed.
 */
export interface ProfileTab<P> {
  /** In the address (`?tab=<id>`, `/c/<handle>/<id>`): letters, digits and dashes. */
  id: string;
  /** Position on the rail, ascending. Leave gaps (10, 20, …). */
  order: number;
  /** The key of the tab's name, with its namespace: `"shorts:channelTab"`. */
  label: string;
  /** Only the owner of the page sees the tab. */
  ownerOnly?: boolean;
  Component: ComponentType<P>;
}

/** The rail of a profile's tabs (the shared `Tabs`), naming each by its key. */
export function ProfileTabs({
  tabs,
  value,
  onChange,
}: {
  tabs: Pick<ProfileTab<never>, "id" | "label">[];
  value: string;
  onChange(id: string): void;
}) {
  const namespaces = [...new Set(tabs.map((tab) => tab.label.split(":")[0] ?? "common"))];
  const { t } = useTranslation(namespaces);
  return (
    <Tabs
      value={value}
      onChange={onChange}
      items={tabs.map((tab) => ({ value: tab.id, label: t(tab.label) }))}
    />
  );
}
