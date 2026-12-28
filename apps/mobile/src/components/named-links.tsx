import { type Whereabouts, wherePath } from "@tokuly/core/map";
import { type Href, router } from "expo-router";
import type { ReactNode } from "react";
import { Text } from "react-native";

/**
 * Names of things that have a page, each opening it, as on the web (`components/named-links.tsx`;
 * docs/develop/ui.md, "People and other named things"): a place, a community, a hashtag, a sound,
 * a playlist, a mini app, a plan. A person or a channel is `#/components/identity`. Each is a
 * `Text`, so it sits inside a sentence too; `link={false}` inside a row that is one control, and
 * without a page (a place nobody put on the map) it is plain text, never a chip.
 */

interface NamedProps {
  name?: ReactNode;
  children?: ReactNode;
  /** Before the name, inside the same text (an emoji, a "📍"). */
  icon?: ReactNode;
  link?: boolean;
  className?: string;
  testID?: string;
  numberOfLines?: number;
}

function Named({
  href,
  name,
  children,
  icon,
  link = true,
  className = "font-bold text-ink",
  testID,
  numberOfLines,
}: NamedProps & { href: Href | null }) {
  const target = link ? href : null;
  return (
    <Text
      testID={testID}
      numberOfLines={numberOfLines}
      className={className}
      accessibilityRole={target ? "link" : undefined}
      onPress={target ? () => router.push(target) : undefined}
      suppressHighlighting={!target}
    >
      {icon}
      {children ?? name}
    </Text>
  );
}

/**
 * A place: its sheet on the map, or the point's when it was not picked from the map's directory;
 * plain text for a name nobody put on the map.
 */
export function PlaceLink({ placeId, location, ...props }: NamedProps & Whereabouts) {
  return <Named href={wherePath({ placeId, location }) as Href | null} {...props} />;
}

export function CommunityLink({ handle, ...props }: NamedProps & { handle: string }) {
  return <Named href={`/g/${handle}`} {...props} />;
}

/** Where a hashtag leads: the notes' tag page unless it is a tag of shorts, news or videos. */
export type HashtagScope = "notes" | "shorts" | "news" | "videos" | "live" | "spaces";

function hashtagHref(tag: string, scope: HashtagScope): Href {
  const encoded = encodeURIComponent(tag);
  switch (scope) {
    case "shorts":
      return `/shorts/tag/${encoded}`;
    case "news":
      return `/news?tag=${encoded}`;
    case "spaces":
      return `/spaces?tag=${encoded}`;
    case "videos":
    case "live":
      return `/search?q=${encodeURIComponent(`#${tag}`)}`;
    default:
      return `/notes/tag/${encoded}`;
  }
}

/** `#tag`, opening the tag's page in `scope`. */
export function HashtagLink({
  tag,
  scope = "notes",
  ...props
}: NamedProps & { tag: string; scope?: HashtagScope }) {
  return (
    <Named
      href={hashtagHref(tag, scope)}
      name={`#${tag}`}
      className="font-bold text-brand-strong"
      {...props}
    />
  );
}

export function SoundLink({ soundId, ...props }: NamedProps & { soundId: string }) {
  return <Named href={soundId ? `/shorts/sound/${soundId}` : null} {...props} />;
}

export function PlaylistLink({ playlistId, ...props }: NamedProps & { playlistId: string }) {
  return <Named href={`/playlist/${playlistId}`} {...props} />;
}

export function MiniAppLink({ appId, ...props }: NamedProps & { appId: string }) {
  return <Named href={`/miniapps/${appId}`} {...props} />;
}

export function PlanLink({ planId, ...props }: NamedProps & { planId: string }) {
  return <Named href={`/plans/${planId}`} {...props} />;
}
