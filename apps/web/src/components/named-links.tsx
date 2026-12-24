import { Link, type LinkProps } from "@tanstack/react-router";
import { type Whereabouts, whereQuery } from "@tokuly/core/map";
import type { ReactNode } from "react";
import { cn } from "#/lib/cn";

/**
 * Names of things that have a page, each opening it (docs/develop/ui.md, "People and other named
 * things"): a place, a community, a hashtag, a sound, a playlist, a mini app, a plan. A person or a
 * channel is `#/components/identity`. Each takes the name to show (or `children`), an optional
 * `icon` before it, and `link={false}` inside a row that is one control; without a page (a place
 * nobody picked from the map) it is plain text, never a chip.
 */

interface NamedProps {
  /** What is written; `children` instead when it is more than text. */
  name?: ReactNode;
  children?: ReactNode;
  icon?: ReactNode;
  /** Inside a row that is one control the row is the target: the name is plain text. */
  link?: boolean;
  className?: string;
  "data-testid"?: string;
}

const LOOK = "font-bold text-ink underline-offset-2 hover:underline";

function Named({
  to,
  name,
  children,
  icon,
  link = true,
  className,
  "data-testid": testId,
}: NamedProps & { to: LinkProps | null }) {
  const content = (
    <>
      {icon}
      {children ?? name}
    </>
  );
  const shape = cn(icon && "inline-flex min-w-0 items-center gap-1", className);
  if (!to || !link)
    return (
      <span className={shape} data-testid={testId}>
        {content}
      </span>
    );
  return (
    <Link {...to} className={cn(LOOK, shape)} data-testid={testId}>
      {content}
    </Link>
  );
}

/**
 * A place: its sheet on the map, or the point's when it was not picked from the map's directory;
 * plain text for a name nobody put on the map.
 */
export function PlaceLink({ placeId, location, ...props }: NamedProps & Whereabouts) {
  const search = whereQuery({ placeId, location });
  return <Named to={search && { to: "/map", search }} {...props} />;
}

export function CommunityLink({ handle, ...props }: NamedProps & { handle: string }) {
  return <Named to={{ to: "/g/$handle", params: { handle } }} {...props} />;
}

/** Where a hashtag leads: the notes' tag page unless it is a tag of shorts, stamps, news or videos. */
export type HashtagScope = "notes" | "shorts" | "stamps" | "news" | "videos" | "live";

function hashtagTarget(tag: string, scope: HashtagScope): LinkProps {
  switch (scope) {
    case "shorts":
      return { to: "/shorts/tags/$tag", params: { tag } };
    case "stamps":
      return { to: "/stamps/browse", search: { tag } };
    case "news":
      return { to: "/news", search: { tag } };
    case "videos":
    case "live":
      return { to: "/search", search: { q: `#${tag}`, kind: scope } };
    default:
      return { to: "/tag/$tag", params: { tag } };
  }
}

/** `#tag`, opening the tag's page in `scope`. */
export function HashtagLink({
  tag,
  scope = "notes",
  className,
  ...props
}: NamedProps & { tag: string; scope?: HashtagScope }) {
  return (
    <Named
      to={hashtagTarget(tag, scope)}
      name={`#${tag}`}
      className={cn("text-brand-strong", className)}
      {...props}
    />
  );
}

export function SoundLink({ soundId, ...props }: NamedProps & { soundId: string }) {
  return <Named to={soundId ? { to: "/sound/$soundId", params: { soundId } } : null} {...props} />;
}

export function PlaylistLink({ playlistId, ...props }: NamedProps & { playlistId: string }) {
  return <Named to={{ to: "/playlist/$playlistId", params: { playlistId } }} {...props} />;
}

export function MiniAppLink({ appId, ...props }: NamedProps & { appId: string }) {
  return <Named to={{ to: "/miniapps/$appId/about", params: { appId } }} {...props} />;
}

export function PlanLink({ planId, ...props }: NamedProps & { planId: string }) {
  return <Named to={{ to: "/plans/$planId", params: { planId } }} {...props} />;
}
